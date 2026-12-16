'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { isIP } = require('node:net');
const { OAuth2Client } = require('google-auth-library');
const { createGeminiService } = require('./gemini.cjs');
const { validate: validateWaitlist, createWaitlistStore } = require('./waitlist.cjs');
const { mailConfigFromEnv, createWaitlistMailer } = require('./mailer.cjs');
const { createLogger, LEVELS } = require('./log.cjs');
const { createAnonymizer } = require('./anonymizer.cjs');
const { createPlanImport } = require('./planImport.cjs');
const { createAppStore, dayKeyFor, romeDate } = require('./store.cjs');

const ROOT = path.join(__dirname, '..', 'dist');
const APP = '/app';
// The landing loads Manrope from Google Fonts; nothing else leaves the origin.
const LANDING_CSP = "default-src 'self'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; style-src-attr 'unsafe-inline'; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; manifest-src 'self'; frame-ancestors 'self'; base-uri 'self'; form-action 'self'; object-src 'none'";
const LANDING_TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8', '.ico': 'image/x-icon' };
const APP_ROUTES = new Set(['/login', '/plans', '/chat', '/settings', '/adherence', '/admin']);
const isAppRoute = route => APP_ROUTES.has(route) || /^\/plans\/[a-zA-Z0-9_-]+$/.test(route) ||
  route === '/nutritionist' || /^\/nutritionist\/[a-zA-Z0-9_\/-]*$/.test(route);
const CSP = "default-src 'self'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data: blob:; connect-src 'self'; worker-src 'self' blob:; manifest-src 'self'; frame-ancestors 'self'; base-uri 'self'; form-action 'self'; object-src 'none'";
const random = () => crypto.randomBytes(32).toString('base64url');
const digest = value => crypto.createHash('sha256').update(value).digest('base64url');
const equal = (a, b) => {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && crypto.timingSafeEqual(left, right);
};
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// Ticked items for one day of a plan, keyed like the client: item.id or `${meal}_${item}`.
// A composite dish's parent row (followed by isSubItem rows) is never itself ticked: only its
// sub-items count, so it must not inflate the denominator or numerator either (WF-036).
function complianceFor(data, checked, day) {
  let total = 0, done = 0;
  (data?.days?.[day]?.meals || []).forEach((meal, mi) => (meal.items || []).forEach((item, ii, items) => {
    if (!item.isSubItem && items[ii + 1]?.isSubItem) return;
    total++;
    if (checked?.[item.id || `${mi}_${ii}`]) done++;
  }));
  return { done, total };
}

function configFromEnv(env) {
  const origin = new URL(env.APP_ORIGIN || 'http://localhost:8080');
  if (origin.username || origin.password || origin.pathname !== '/' || origin.search || origin.hash ||
      !['https:', 'http:'].includes(origin.protocol)) throw new Error('APP_ORIGIN must be an absolute origin without path');
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(origin.hostname);
  if (origin.protocol !== 'https:' && !local) throw new Error('APP_ORIGIN requires HTTPS outside localhost');
  const port = Number(env.PORT || 8080);
  const logLevel = env.LOG_LEVEL || 'info';
  if (!LEVELS.includes(logLevel)) throw new Error('Invalid LOG_LEVEL');
  const sessionTtl = Number(env.SESSION_TTL_SECONDS || 7776000) * 1000;
  if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error('Invalid PORT');
  if (!Number.isSafeInteger(sessionTtl) || sessionTtl < 60000 || sessionTtl > 180 * 86400000) throw new Error('Invalid session duration');
  const sessionSecret = env.SESSION_SECRET || '';
  if (sessionSecret && sessionSecret.length < 32) throw new Error('SESSION_SECRET must be at least 32 characters');
  const clientId = (env.GOOGLE_CLIENT_ID || '').trim();
  const clientSecret = (env.GOOGLE_CLIENT_SECRET || '').trim();
  if (Boolean(clientId) !== Boolean(clientSecret)) throw new Error('Configure both GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET');
  if (clientId && !clientId.endsWith('.apps.googleusercontent.com')) throw new Error('Invalid Google OAuth client ID');
  return {
    origin: origin.origin, port, secure: origin.protocol === 'https:', clientId, clientSecret,
    gemini: {
      GEMINI_API_KEY: env.GEMINI_API_KEY || '',
      GEMINI_ENABLED: env.GEMINI_ENABLED || 'false',
      GEMINI_ACCESS_MODE: env.GEMINI_ACCESS_MODE || '',
      GEMINI_MODEL: env.GEMINI_MODEL || 'gemini-3.5-flash-lite'
    },
    ready: Boolean(clientId && clientSecret), sessionTtl, sessionSecret, flowTtl: 10 * 60000,
    // Explicit back-office admins (WF-050). Empty never grants anything; while ADMIN_EMAILS is unset the
    // previous rule (a non-empty ALLOWED_EMAILS list) keeps working so existing deployments are not locked out.
    adminEmails: (env.ADMIN_EMAILS || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean),
    allowedEmails: (env.ALLOWED_EMAILS || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean),
    deploySha: /^[a-f0-9]{40}$/.test(env.NUTRIPRO_SHA || '') ? env.NUTRIPRO_SHA : 'unknown',
    trustProxy: env.TRUST_PROXY === 'true',
    logLevel: logLevel,
    piiUrl: env.PII_URL || '',
    mail: mailConfigFromEnv(env),
    landingDir: env.LANDING_DIR || [path.join(__dirname, '..', 'landing'), path.join(__dirname, '..', 'landing_page_nutripro', 'dist')].find(dir => fs.existsSync(path.join(dir, 'index.html'))) || '',
    waitlistDb: env.WAITLIST_DB_PATH || path.join(__dirname, '..', 'data', 'waitlist.sqlite'),
    // Default next to the waitlist DB: the Orchestrator image only sets WAITLIST_DB_PATH (the writable /data volume).
    appDb: env.APP_DB_PATH || path.join(path.dirname(env.WAITLIST_DB_PATH || path.join(__dirname, '..', 'data', 'x')), 'nutra.sqlite')
  };
}

function cookies(req) {
  const result = {};
  for (const part of (req.headers.cookie || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0) result[part.slice(0, i).trim()] = part.slice(i + 1).trim();
  }
  return result;
}

function readChatBody(req, { limit = 131072, parser = text => JSON.parse(text) } = {}) {
  return new Promise((resolve, reject) => {
    let size = 0, done = false;
    const chunks = [];
    const fail = (status, code) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      reject(Object.assign(new Error(code), { status, code }));
    };
    const timer = setTimeout(() => fail(408, 'request_timeout'), 10000);
    req.on('data', chunk => {
      if (done) return;
      size += chunk.length;
      if (size > limit) { chunks.length = 0; fail(413, 'payload_too_large'); }
      else chunks.push(chunk);
    });
    req.on('end', () => {
      if (done) return;
      try {
        const input = parser(Buffer.concat(chunks).toString('utf8'));
        done = true; clearTimeout(timer); resolve(input);
      } catch { fail(400, 'invalid_json'); }
    });
    req.on('aborted', () => fail(400, 'request_aborted'));
    req.on('error', () => fail(400, 'request_error'));
  });
}

// The OAuth client and clock can be injected by tests only. Production always uses Google's verifier.
function createAuthServer(config, { oauthClient, now = Date.now, geminiService, logger, planImport, appStore, mailTransport } = {}) {
  const log = logger || createLogger({ level: config.logLevel });
  const store = appStore || createAppStore(config.appDb, now);
  const isAdmin = email => { const list = config.adminEmails.length ? config.adminEmails : config.allowedEmails; return list.includes(String(email || '').toLowerCase()); };
  const chat = geminiService || createGeminiService({ env: config.gemini || {}, origin: config.origin, now });
  const importer = planImport || createPlanImport({ anonymizer: createAnonymizer({ url: config.piiUrl }), gemini: chat, log });
  const client = oauthClient || new OAuth2Client({ clientId: config.clientId, clientSecret: config.clientSecret,
    redirectUri: `${config.origin}/auth/google/callback`,
    transporterOptions: { timeout: 10000, retryConfig: { retry: 0 } } });
  // Sessions are signed cookies, so they survive restarts when SESSION_SECRET is configured.
  // Without it a per-process key keeps the previous behaviour: a restart signs everyone out.
  if (!config.sessionSecret && config.secure) log.warn('session_secret_missing', { effect: 'sessions end at every restart' });
  const sessionKey = config.sessionSecret || random();
  const revoked = new Map();
  const flows = new Map();
  const limiterMaps = [];
  let activeCallbacks = 0;
  const sessionName = config.secure ? '__Host-nutra_session' : 'nutra_session';
  const flowName = config.secure ? '__Host-nutra_oauth' : 'nutra_oauth';
  const joinName = config.secure ? '__Host-nutra_join' : 'nutra_join';
  const shell = fs.readFileSync(path.join(ROOT, 'index.html'));
  const files = new Map([
    ...['icon-512.png', 'icon-192.png', 'icon-maskable-512.png', 'apple-touch-icon.png'].map(name => [`${APP}/${name}`, { file: path.join(ROOT, name), type: 'image/png' }]),
    [`${APP}/manifest.webmanifest`, { file: path.join(ROOT, 'manifest.webmanifest'), type: 'application/manifest+json' }],
  ]);
  for (const name of fs.readdirSync(path.join(ROOT, 'assets'))) {
    if (!/^[a-zA-Z0-9_-]+(?:\.[a-zA-Z0-9_-]+)*\.(js|mjs|css|woff2|png|svg)$/.test(name)) continue;
    const type = { '.js': 'application/javascript; charset=utf-8', '.mjs': 'application/javascript; charset=utf-8',
      '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.png': 'image/png', '.svg': 'image/svg+xml' }[path.extname(name)];
    files.set(`${APP}/assets/${name}`, { file: path.join(ROOT, 'assets', name), type });
  }
  // Public landing: files of its own build, listed once at startup (allowlist, no path from the request is joined).
  const landing = new Map();
  function addLanding(dir, base) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.startsWith('.')) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) { addLanding(full, `${base}/${entry.name}`); continue; }
      const type = LANDING_TYPES[path.extname(entry.name)];
      if (!entry.isFile() || !type) continue;
      const item = { file: full, type, immutable: base === '/assets' };
      landing.set(`${base}/${entry.name}`, item);
      if (entry.name === 'index.html') landing.set(`${base}/`, item);
    }
  }
  if (config.landingDir) addLanding(config.landingDir, '');
  const waitlist = createWaitlistStore(config.waitlistDb, now);
  const waitlistMailer = createWaitlistMailer(config.mail, { transport: mailTransport, log });
  const cookie = (name, value, ttl) => `${name}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${Math.floor(ttl / 1000)}${config.secure ? '; Secure' : ''}`;
  function prune() {
    for (const collection of [revoked, flows, ...limiterMaps]) {
      for (const [key, item] of collection) if (item.expires <= now()) collection.delete(key);
    }
  }
  const sweep = setInterval(prune, 60000);
  sweep.unref();
  const sign = data => crypto.createHmac('sha256', sessionKey).update(data).digest('base64url');
  function issueSession(identity) {
    const session = { ...identity, issued: now(), expires: now() + config.sessionTtl };
    const data = Buffer.from(JSON.stringify(session)).toString('base64url');
    return { session, value: `${data}.${sign(data)}` };
  }
  function readSession(value) {
    if (!value || value.length > 2048 || !/^[\w-]+\.[\w-]{43}$/.test(value)) return null;
    const [data, signature] = value.split('.');
    if (!equal(signature, sign(data)) || revoked.has(digest(value))) return null;
    let session;
    try { session = JSON.parse(Buffer.from(data, 'base64url').toString('utf8')); } catch { return null; }
    if (!session || typeof session.sub !== 'string' || typeof session.email !== 'string' || typeof session.csrf !== 'string' ||
        !Number.isFinite(session.expires) || session.expires <= now()) return null;
    // Accounts with a role in the store (nutritionists, invited patients) pass even when ALLOWED_EMAILS is set.
    if (config.allowedEmails.length && !config.allowedEmails.includes(session.email.toLowerCase()) && !store.roleOf(session.sub) && !isAdmin(session.email)) return null;
    return session;
  }
  function revoke(value) {
    const session = readSession(value);
    if (session) revoked.set(digest(value), { expires: session.expires });
  }
  // Sliding expiry: renewed at most once a day so the cookie is not rewritten on every request.
  function sessionFor(req, res) {
    const session = readSession(cookies(req)[sessionName]);
    if (!session || now() - session.issued < 86400000) return session;
    const { sub, email, name, csrf } = session;
    const renewed = issueSession({ sub, email, name, csrf });
    res.setHeader('Set-Cookie', cookie(sessionName, renewed.value, config.sessionTtl));
    return renewed.session;
  }
  function json(res, status, body) {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(body));
  }
  function redirect(res, location) { res.writeHead(303, { Location: location }); res.end(); }
  const badCsrf = (req, session) => req.headers.origin !== config.origin || !equal(session.csrf, req.headers['x-csrf-token']);
  const isJson = req => /^application\/json(?:;|$)/i.test(req.headers['content-type'] || '');
  function loginError(res, error) { log.warn('login_failed', { reason: error }); redirect(res, `${APP}/login?error=${error}`); }
  // Per-IP and global fixed-window limiter. IP comes from X-Real-IP only behind a proxy which overwrites it.
  function makeLimiter(perIp, perWindow) {
    const buckets = new Map();
    let total = { count: 0, expires: 0 };
    limiterMaps.push(buckets);
    return req => {
      const forwarded = req.headers['x-real-ip'];
      const ip = config.trustProxy && typeof forwarded === 'string' && isIP(forwarded) ? forwarded : req.socket.remoteAddress;
      if (total.expires <= now()) total = { count: 0, expires: now() + 60000 };
      let bucket = buckets.get(ip);
      if (!bucket || bucket.expires <= now()) {
        if (buckets.size >= 2048) prune();
        if (buckets.size >= 2048) return false;
        bucket = { count: 0, expires: now() + 60000 };
        buckets.set(ip, bucket);
      }
      if (bucket.count >= perIp || total.count >= perWindow) return false;
      bucket.count++;
      total.count++;
      return true;
    };
  }
  const allowLogin = makeLimiter(20, 120);
  const allowWaitlist = makeLimiter(5, 60);
  async function handleWaitlist(req, res) {
    const form = !/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '');
    const reply = (status, error, errors) => {
      if (form) return redirect(res, `/?waitlist=${status === 200 ? 'ok' : 'errore'}#tester`);
      return json(res, status, status === 200 ? { ok: true } : { ok: false, error, errors });
    };
    if (req.headers.origin && req.headers.origin !== config.origin) return reply(403, 'origin');
    if (!allowWaitlist(req)) { res.setHeader('Retry-After', '60'); return reply(429, 'rate_limited'); }
    let data;
    try {
      data = await readChatBody(req, { limit: 8192, parser: text => form ? Object.fromEntries(new URLSearchParams(text)) : JSON.parse(text) });
    } catch (error) { return reply(Number.isInteger(error.status) ? error.status : 400, 'formato'); }
    // Honeypot filled: pretend success without saving.
    if (data && data.website) return reply(200);
    const result = validateWaitlist(data);
    if (!result.ok) return reply(422, 'validazione', result.errors);
    let added;
    try { added = waitlist.add(result.value); } catch (error) { log.error('waitlist_db_error', { code: error.code || error.name }); return reply(500, 'db'); }
    log.info('waitlist_saved');
    // Fire and forget: a mail failure never changes the reply. Duplicates do not send a second mail.
    if (added) waitlistMailer.notify({ ...result.value, at: new Date(now()).toISOString() });
    return reply(200);
  }
  const server = http.createServer({ maxHeaderSize: 16384, requestTimeout: 15000, headersTimeout: 10000 }, async (req, res) => {
    const started = Date.now();
    // Path only: the query string of the OAuth callback carries one-use credentials.
    const loggedPath = String(req.url || '').split('?')[0].slice(0, 200);
    res.on('finish', () => log.info('request', { method: req.method, path: loggedPath, status: res.statusCode, ms: Date.now() - started }));
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Security-Policy', CSP);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    try {
      const url = new URL(req.url, config.origin);
      // No redirects or callback URLs are ever derived from Host / forwarded headers.
      const route = url.pathname;
      if (route === '/healthz' && req.method === 'GET') return json(res, 200, { status: 'ok', loginConfigured: config.ready });
      if (route === '/deploy-version.txt' && ['GET', 'HEAD'].includes(req.method)) {
        res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
        return res.end(req.method === 'HEAD' ? undefined : `${config.deploySha}\n`);
      }
      if (route === '/auth/status' && req.method === 'GET') return json(res, 200, { configured: config.ready });
      if (route === '/auth/google' && req.method === 'GET') {
        if (!config.ready) return loginError(res, 'not_configured');
        if (!allowLogin(req)) {
          res.setHeader('Retry-After', '60');
          return loginError(res, 'too_many_attempts');
        }
        prune();
        if (flows.size >= 1000) return json(res, 503, { error: 'busy' });
        const previous = cookies(req)[flowName];
        if (previous) flows.delete(digest(previous));
        const browserId = random();
        const state = random();
        const nonce = random();
        const verifier = random();
        flows.set(digest(browserId), { state, nonce, verifier, expires: now() + config.flowTtl });
        res.setHeader('Set-Cookie', cookie(flowName, browserId, config.flowTtl));
        return redirect(res, client.generateAuthUrl({
          access_type: 'online', scope: ['openid', 'email', 'profile'], prompt: 'select_account',
          state, nonce, code_challenge: digest(verifier), code_challenge_method: 'S256'
        }));
      }
      if (route === '/auth/google/callback' && req.method === 'GET') {
        if (!config.ready) return loginError(res, 'not_configured');
        const browserId = cookies(req)[flowName];
        const flowKey = browserId ? digest(browserId) : '';
        const flow = flows.get(flowKey);
        flows.delete(flowKey); // Each attempt is single-use, including errors.
        res.setHeader('Set-Cookie', cookie(flowName, '', 0));
        if (!flow || flow.expires <= now() || !equal(flow.state, url.searchParams.get('state')) ||
            url.searchParams.getAll('state').length !== 1) return loginError(res, 'invalid_login');
        if (url.searchParams.has('error')) return loginError(res, 'cancelled');
        const code = url.searchParams.get('code');
        if (!code || code.length > 4096 || url.searchParams.getAll('code').length !== 1) return loginError(res, 'invalid_login');
        if (activeCallbacks >= 16) return loginError(res, 'too_many_attempts');
        activeCallbacks++;
        let stage = 'token_exchange';
        try {
          const { tokens } = await client.getToken({ code, codeVerifier: flow.verifier,
            redirect_uri: `${config.origin}/auth/google/callback` });
          if (!tokens.id_token) throw new Error('Missing ID token');
          stage = 'verify_id_token';
          const ticket = await client.verifyIdToken({ idToken: tokens.id_token, audience: config.clientId });
          const identity = ticket.getPayload();
          stage = 'identity_check';
          // Signature, expiry, audience and issuer are checked by the Google library.
          // Explicit checks also bind this result to this exact login attempt.
          if (!identity || !equal(identity.nonce, flow.nonce) || identity.email_verified !== true ||
              typeof identity.sub !== 'string' || !/^[a-zA-Z0-9_-]{1,255}$/.test(identity.sub) ||
              typeof identity.email !== 'string' || identity.aud !== config.clientId ||
              !['accounts.google.com', 'https://accounts.google.com'].includes(identity.iss) ||
              !Number.isFinite(identity.exp) || identity.exp * 1000 <= now()) throw new Error('Invalid identity');
          const email = identity.email.toLowerCase();
          stage = 'store';
          let role = store.roleOf(identity.sub);
          if (!role) {
            // Invite link first, then a pending patient row with the same email, then an admin grant.
            const invited = store.patientByToken(cookies(req)[joinName]);
            const pending = invited && !invited.googleSub && invited.email === email ? invited : store.unlinkedPatientByEmail(email);
            if (pending) { store.linkPatient(pending.id, identity.sub); role = 'patient'; }
            else {
              const granted = store.takeGrant(email);
              if (granted) { store.assignRole(identity.sub, granted); role = granted; }
            }
          }
          if (role === 'patient') store.touchPatient(identity.sub);
          store.recordLogin(identity.sub, email, identity.name);
          if (config.allowedEmails.length && !config.allowedEmails.includes(email) && !role && !isAdmin(email)) return loginError(res, 'not_allowed');
          revoke(cookies(req)[sessionName]);
          const { value } = issueSession({ sub: identity.sub, email: identity.email,
            name: typeof identity.name === 'string' ? identity.name.slice(0, 200) : identity.email, csrf: random() });
          res.setHeader('Set-Cookie', [cookie(flowName, '', 0), cookie(joinName, '', 0), cookie(sessionName, value, config.sessionTtl)]);
          log.info('login_ok', { role: role || 'none' });
          return redirect(res, role === 'nutritionist' ? `${APP}/nutritionist/` : `${APP}/`);
        } catch (err) {
          // Log only the stage and a short error kind: never provider responses, codes, tokens or personal data.
          const raw = err && err.response && err.response.data && err.response.data.error;
          const kind = String(typeof raw === 'string' ? raw : (err && (err.code || err.name)) || 'unknown')
            .replace(/[^\w.-]/g, '').slice(0, 40);
          log.warn('login_error', { stage, kind });
          return loginError(res, 'invalid_login');
        } finally {
          activeCallbacks--;
        }
      }
      if (route === '/api/waitlist') {
        if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return json(res, 405, { error: 'method_not_allowed' }); }
        return await handleWaitlist(req, res);
      }
      const session = sessionFor(req, res);
      // Patient invite: redeem directly when already signed in with the invited email,
      // otherwise remember the token in a short-lived cookie and go through Google login.
      if (route === `${APP}/join` && req.method === 'GET') {
        const token = url.searchParams.get('token') || '';
        const invited = store.patientByToken(token);
        if (session && invited && !invited.googleSub && invited.email === session.email.toLowerCase() && !store.roleOf(session.sub)) {
          store.linkPatient(invited.id, session.sub);
          return redirect(res, `${APP}/`);
        }
        if (session) return redirect(res, `${APP}/`);
        if (/^[\w-]{20,100}$/.test(token)) res.appendHeader('Set-Cookie', cookie(joinName, token, config.flowTtl));
        return redirect(res, '/auth/google');
      }
      if (route.startsWith('/api/nutritionist/')) {
        if (!session) return json(res, 401, { error: 'unauthenticated' });
        if (store.roleOf(session.sub) !== 'nutritionist') return json(res, 403, { error: 'forbidden' });
        const inviteUrl = token => `${config.origin}${APP}/join?token=${token}`;
        if (route === '/api/nutritionist/patients') {
          if (req.method === 'GET') {
            const today = dayKeyFor(now()), todayDate = romeDate(now());
            return json(res, 200, { day: today, patients: store.listPatients(session.sub).map(p => {
              const plan = store.planForPatient(p.id);
              const checked = plan && p.googleSub ? store.trackingFor(p.googleSub, plan.id, todayDate)[todayDate]?.checked?.value : null;
              return { id: p.id, name: p.name, email: p.email, status: p.googleSub ? 'active' : 'pending',
                inviteUrl: p.googleSub ? null : inviteUrl(p.inviteToken), lastSeenAt: p.lastSeenAt, createdAt: p.createdAt,
                planName: plan?.name || null, compliance: plan && p.googleSub ? complianceFor(plan.data, checked, today) : null };
            }) });
          }
          if (req.method !== 'POST') { res.setHeader('Allow', 'GET, POST'); return json(res, 405, { error: 'method_not_allowed' }); }
          if (badCsrf(req, session)) return json(res, 403, { error: 'forbidden' });
          if (!isJson(req)) return json(res, 415, { error: 'unsupported_media_type' });
          const input = await readChatBody(req, { limit: 8192 });
          const name = String(input?.name ?? '').trim().slice(0, 100);
          const patientEmail = String(input?.email ?? '').trim().toLowerCase().slice(0, 200);
          if (!name || !EMAIL_RE.test(patientEmail)) return json(res, 422, { error: 'validation' });
          try {
            const patient = store.addPatient(session.sub, { name, email: patientEmail });
            return json(res, 200, { id: patient.id, name: patient.name, email: patient.email, status: 'pending', inviteUrl: inviteUrl(patient.inviteToken) });
          } catch { return json(res, 409, { error: 'duplicate_patient' }); }
        }
        const match = route.match(/^\/api\/nutritionist\/patients\/(\d{1,10})(\/plan|\/compliance)?$/);
        if (!match) return json(res, 404, { error: 'not_found' });
        const patient = store.patientOf(session.sub, Number(match[1]));
        if (!patient) return json(res, 404, { error: 'not_found' });
        if (match[2] === '/plan') {
          if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return json(res, 405, { error: 'method_not_allowed' }); }
          if (badCsrf(req, session)) return json(res, 403, { error: 'forbidden' });
          if (!isJson(req)) return json(res, 415, { error: 'unsupported_media_type' });
          const input = await readChatBody(req, { limit: 524288 });
          try { return json(res, 200, { planId: store.assignPlan(patient.id, { name: input?.name, data: input?.data }) }); }
          catch (error) { return json(res, error.status || 500, { error: error.code || 'plan_error' }); }
        }
        if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return json(res, 405, { error: 'method_not_allowed' }); }
        const plan = store.planForPatient(patient.id);
        return json(res, 200, { day: dayKeyFor(now()), date: romeDate(now()),
          patient: { id: patient.id, name: patient.name, email: patient.email, status: patient.googleSub ? 'active' : 'pending',
            inviteUrl: patient.googleSub ? null : inviteUrl(patient.inviteToken), lastSeenAt: patient.lastSeenAt, createdAt: patient.createdAt },
          plan, tracking: plan && patient.googleSub ? store.trackingFor(patient.googleSub, plan.id) : {} });
      }
      // The plan assigned by the nutritionist; the server is the source of truth for these patients.
      if (route === '/api/plan' && req.method === 'GET') {
        if (!session) return json(res, 401, { error: 'unauthenticated' });
        const patient = store.patientBySub(session.sub);
        const plan = patient ? store.planForPatient(patient.id) : null;
        if (patient) store.touchPatient(session.sub);
        return json(res, 200, { plan, tracking: plan ? store.trackingFor(session.sub, plan.id) : {} });
      }
      if (route === '/api/tracking' && req.method === 'POST') {
        if (!session) return json(res, 401, { error: 'unauthenticated' });
        if (badCsrf(req, session)) return json(res, 403, { error: 'forbidden' });
        if (!isJson(req)) return json(res, 415, { error: 'unsupported_media_type' });
        const input = await readChatBody(req);
        const patient = store.patientBySub(session.sub);
        const plan = patient ? store.planForPatient(patient.id) : null;
        if (!plan || plan.id !== input?.planId) return json(res, 409, { error: 'no_server_plan' });
        try { store.saveTracking(session.sub, plan.id, input.day, input.field, input.value, input.date); }
        catch (error) { return json(res, error.status || 422, { error: error.code || 'invalid_tracking' }); }
        store.touchPatient(session.sub);
        return json(res, 200, { ok: true });
      }
      // Admin only: accounts and their status. Never plans or tracking (PO, 2026-12-02).
      if (route === '/api/admin/users' && req.method === 'GET') {
        if (!session) return json(res, 401, { error: 'unauthenticated' });
        if (!isAdmin(session.email)) return json(res, 403, { error: 'forbidden' });
        const query = String(url.searchParams.get('query') || '').slice(0, 100), role = url.searchParams.get('role') || '';
        if (!['', 'nutritionist', 'patient', 'none'].includes(role)) return json(res, 422, { error: 'validation' });
        return json(res, 200, { users: store.listAccounts({ query, role }), grants: store.listGrants(), counts: store.accountCounts() });
      }
      // Admin only (ADMIN_EMAILS): assign the nutritionist role by sub, or by email for the next sign-in.
      if (route === '/api/admin/roles' && req.method === 'POST') {
        if (!session) return json(res, 401, { error: 'unauthenticated' });
        if (!isAdmin(session.email)) return json(res, 403, { error: 'forbidden' });
        if (badCsrf(req, session)) return json(res, 403, { error: 'forbidden' });
        if (!isJson(req)) return json(res, 415, { error: 'unsupported_media_type' });
        const input = await readChatBody(req, { limit: 8192 });
        const role = input?.role;
        // role 'none' removes a role (by sub) or cancels a pending grant (by email).
        if (role === 'none') {
          if (typeof input.sub === 'string' && /^[a-zA-Z0-9_-]{1,255}$/.test(input.sub)) { store.revokeRole(input.sub); log.info('admin_role_revoked', {}); return json(res, 200, { ok: true }); }
          if (typeof input.email === 'string' && EMAIL_RE.test(input.email.trim().toLowerCase())) { store.revokeGrant(input.email.trim()); return json(res, 200, { ok: true }); }
          return json(res, 422, { error: 'validation' });
        }
        if (!['nutritionist', 'patient'].includes(role)) return json(res, 422, { error: 'validation' });
        if (typeof input.sub === 'string' && /^[a-zA-Z0-9_-]{1,255}$/.test(input.sub)) store.assignRole(input.sub, role);
        else if (typeof input.email === 'string' && EMAIL_RE.test(input.email.trim().toLowerCase())) store.grantRole(input.email.trim(), role);
        else return json(res, 422, { error: 'validation' });
        return json(res, 200, { ok: true });
      }
      if (route === '/api/chat/status' && req.method === 'GET') {
        if (!session) return json(res, 401, { error: 'unauthenticated' });
        return json(res, 200, chat.status());
      }
      if (route === '/api/chat' && req.method === 'POST') {
        if (!session) return json(res, 401, { error: 'unauthenticated' });
        if (req.headers.origin !== config.origin || !equal(session.csrf, req.headers['x-csrf-token'])) return json(res, 403, { error: 'forbidden' });
        if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '')) return json(res, 415, { error: 'unsupported_media_type' });
        try {
          const input = await readChatBody(req);
          return json(res, 200, await chat.generate(session.sub, input));
        } catch (error) {
          const status = Number.isInteger(error.status) ? error.status : 500;
          log.warn('chat_error', { status, code: error.code });
          if (status === 429) res.setHeader('Retry-After', '60');
          return json(res, status, { error: error.code || 'chat_error', message: error.safeMessage || 'Messaggio non inviato. Riprova piu tardi.' });
        }
      }
      if (route === '/api/plan/status' && req.method === 'GET') {
        if (!session) return json(res, 401, { error: 'unauthenticated' });
        return json(res, 200, importer.status());
      }
      if (route === '/api/plan/import' && req.method === 'POST') {
        if (!session) return json(res, 401, { error: 'unauthenticated' });
        if (req.headers.origin !== config.origin || !equal(session.csrf, req.headers['x-csrf-token'])) return json(res, 403, { error: 'forbidden' });
        if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '')) return json(res, 415, { error: 'unsupported_media_type' });
        try {
          const input = await readChatBody(req, { limit: 262144 });
          return json(res, 200, await importer.run(session.sub, input));
        } catch (error) {
          const status = Number.isInteger(error.status) ? error.status : 500;
          log.warn('plan_import_error', { status, code: error.code });
          if (status === 429) res.setHeader('Retry-After', '60');
          return json(res, status, { error: error.code || 'import_error', message: error.safeMessage || 'Lettura non riuscita. Riprova più tardi.' });
        }
      }
      if (route === '/api/session' && req.method === 'GET') {
        if (!session) return json(res, 401, { error: 'unauthenticated' });
        return json(res, 200, { sub: session.sub, name: session.name, email: session.email,
          csrf: session.csrf, expiresAt: session.expires, role: store.roleOf(session.sub),
          admin: !config.allowedEmails.length || config.allowedEmails.includes(session.email.toLowerCase()),
          backoffice: isAdmin(session.email) });
      }
      if (route === '/auth/logout' && req.method === 'POST') {
        if (!session) return json(res, 401, { error: 'unauthenticated' });
        if (req.headers.origin !== config.origin || !equal(session.csrf, req.headers['x-csrf-token'])) return json(res, 403, { error: 'forbidden' });
        revoke(cookies(req)[sessionName]);
        res.setHeader('Set-Cookie', cookie(sessionName, '', 0));
        res.setHeader('Clear-Site-Data', '"cache"');
        return json(res, 200, { ok: true });
      }
      if (!['GET', 'HEAD'].includes(req.method)) return json(res, 405, { error: 'method_not_allowed' });
      if (route === APP) return redirect(res, `${APP}/`);
      if (route === `${APP}/` || route === `${APP}/index.html` || (route.startsWith(`${APP}/`) && isAppRoute(route.slice(APP.length)))) {
        const inner = route.slice(APP.length) || '/';
        if (inner !== '/login' && !session) return redirect(res, `${APP}/login`);
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        return res.end(req.method === 'HEAD' ? undefined : shell);
      }
      // Bookmarks and links from before the app moved under /app.
      if (route === '/index.html' || isAppRoute(route)) return redirect(res, `${APP}${route === '/index.html' ? '/' : route}`);
      if (route === '/privacy') return redirect(res, '/privacy/');
      const file = files.get(route);
      if (file) {
        res.writeHead(200, { 'Content-Type': file.type });
        return res.end(req.method === 'HEAD' ? undefined : fs.readFileSync(file.file));
      }
      const page = landing.get(route);
      if (!page) return json(res, 404, { error: 'not_found' });
      res.setHeader('Content-Security-Policy', LANDING_CSP);
      if (page.immutable) res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      else if (page.type !== LANDING_TYPES['.html']) res.setHeader('Cache-Control', 'public, max-age=3600');
      res.writeHead(200, { 'Content-Type': page.type });
      return res.end(req.method === 'HEAD' ? undefined : fs.readFileSync(page.file));
    } catch (error) {
      // Name and the first stack frame only: messages can carry request data.
      log.error('server_error', { name: error?.name, where: String(error?.stack).split("\n").find(line => line.includes(' at '))?.trim().slice(0, 160) });
      return json(res, 500, { error: 'server_error' });
    }
  });
  server.on('close', () => { clearInterval(sweep); waitlist.close(); store.close(); });
  return server;
}

module.exports = { createAuthServer, configFromEnv, CSP };
