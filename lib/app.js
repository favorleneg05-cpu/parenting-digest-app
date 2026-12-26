import crypto from 'node:crypto';
import {
  COOKIE_NAME,
  clearSessionCookie,
  hashPassword,
  parseCookies,
  safeReturnTo,
  sessionCookie,
  signSession,
  verifyPassword,
  verifySession,
} from './auth.js';

const DEFAULT_ADMIN_EMAIL = 'favorleneg05@gmail.com';
const PRICE = 250000;

const CSS = `
:root{--forest:#183f30;--deep:#102d22;--green:#2b6a47;--cream:#faf7ed;--paper:#fffdf7;--gold:#b88345;--ink:#20372a;--muted:#5b6d61;--line:#dbe4d7;--shadow:0 18px 55px #183f3020}*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;color:var(--ink);font:16px/1.55 system-ui,-apple-system,Segoe UI,sans-serif;background:#faf8f1}h1,h2,h3,p{margin-top:0}h1,h2,h3{font-family:Georgia,serif;line-height:1.12;font-weight:500;color:var(--forest)}h1{font-size:clamp(42px,5.7vw,78px);letter-spacing:-2.5px;margin-bottom:22px}h2{font-size:clamp(29px,3.3vw,43px);letter-spacing:-.7px;margin-bottom:12px}h3{font-size:24px;margin-bottom:8px}a{color:var(--forest);text-decoration:none}button,input,textarea{font:inherit}button{cursor:pointer}button:focus-visible,a:focus-visible,input:focus-visible{outline:3px solid #c89140;outline-offset:3px}.sitehead{border-bottom:1px solid var(--line);background:#fffdf7;padding:17px 5vw;display:flex;align-items:center;justify-content:space-between;gap:16px}.brand{display:flex;gap:11px;align-items:center}.logo{width:43px;height:43px;border:1.5px solid var(--forest);border-radius:50%;display:grid;place-items:center;font:700 20px Georgia;color:var(--forest);background:#e9eedf}.brand strong{font:700 23px Georgia;display:block;line-height:1.1}.brand small{display:block;color:var(--muted);font-size:12px;margin-top:3px}.headlinks{display:flex;align-items:center;gap:22px}.headlinks a{font-size:14px;font-weight:650}.button{display:inline-flex;align-items:center;justify-content:center;border-radius:8px;background:var(--forest);color:white;font-weight:700;padding:13px 21px;border:1px solid var(--forest);text-align:center;min-height:48px}.button:hover{background:#285c43}.button.outline{background:transparent;color:var(--forest);border-color:#8ca48b}.button.danger{background:#8a3d30;border-color:#8a3d30}.button.small{min-height:auto;padding:8px 12px;font-size:14px}.linkbtn{background:none;border:0;padding:0;color:var(--forest);font-weight:650;text-decoration:underline;cursor:pointer}.container{max-width:1190px;margin:auto;padding:0 30px}.hero{display:grid;grid-template-columns:1.1fr .9fr;align-items:center;gap:70px;min-height:660px;padding-top:62px;padding-bottom:64px}.eyebrow{font-size:13px;color:#55765d;letter-spacing:1.3px;text-transform:uppercase;font-weight:750;margin-bottom:16px}.hero p{font-size:19px;line-height:1.73;max-width:570px;color:#52665a;margin-bottom:25px}.hero-action{display:flex;align-items:center;gap:16px;flex-wrap:wrap}.price{font-size:31px;font-weight:750;color:var(--forest);line-height:1}.price small{font-size:12px;color:#617465;display:block;font-weight:500;margin-top:8px}.cover-stage{position:relative;display:grid;place-items:center;background:#dce7d5;border-radius:230px 230px 28px 28px;padding:45px 40px 35px;align-self:stretch;min-height:500px;overflow:hidden}.cover-stage:before{content:'';position:absolute;inset:auto -10% -23% 8%;height:50%;background:#bbd0b6;border-radius:50%}.cover-img{position:relative;width:min(100%,330px);border-radius:4px;box-shadow:11px 14px 2px #2d4f345c,17px 22px 35px #163f335c;transform:rotate(-4deg)}.cover-stage .cover-label{position:relative;margin:26px 0 0;font-weight:700;color:var(--forest);font-size:14px}.facts{background:var(--forest);color:white}.facts-inner{display:grid;grid-template-columns:repeat(4,1fr);padding:28px 30px;gap:15px}.fact{border-right:1px solid #ffffff35;padding:0 20px}.fact:last-child{border:0}.fact strong{font:400 36px Georgia;display:block;color:#f5e2bd}.fact span{font-size:14px}.section{padding:68px 0}.section p.lead{max-width:700px;color:var(--muted);font-size:18px}.feature-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin-top:30px}.feature{background:white;border:1px solid var(--line);border-radius:13px;padding:24px}.feature b{display:inline-grid;place-items:center;width:39px;height:39px;border-radius:8px;background:#e4eddf;color:var(--forest);margin-bottom:16px;font-size:18px}.feature p{color:var(--muted);margin-bottom:0}.steps{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-top:28px}.step{border-top:2px solid #b9cdb7;padding-top:20px}.step strong{color:#66836b;font-size:13px}.cta{background:#e1eadb;border-radius:20px;padding:36px;display:flex;align-items:center;justify-content:space-between;gap:24px;margin-bottom:60px}.cta h2{margin-bottom:6px}.cta p{margin:0}.footer{border-top:1px solid var(--line);padding:30px 0;color:var(--muted);font-size:13px}.footer .container{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap}.narrow{max-width:850px;margin:auto;padding:40px 22px 64px}.authbox{max-width:480px;margin:auto;padding:48px 20px 72px}.panel{background:#fffdf7;border:1px solid var(--line);border-radius:16px;padding:24px;margin:18px 0;box-shadow:0 6px 20px #21372b08}.panel h2{font-size:29px}.split{display:grid;grid-template-columns:1fr 1fr;gap:18px}.bank{background:#e9f0e5;border-radius:10px;padding:19px;margin:16px 0}.bank dl{margin:0;display:grid;grid-template-columns:120px 1fr;gap:9px}.bank dt{color:var(--muted)}.bank dd{margin:0;font-weight:700;overflow-wrap:anywhere}.bank .number{font-size:23px;letter-spacing:1px}.status{display:inline-block;border-radius:99px;padding:6px 10px;font-size:13px;font-weight:700;background:#f3e8c6;color:#6b5419}.status.approved{background:#dcefdc;color:#225f35}.status.rejected{background:#fae2df;color:#872d22}.info{background:#edf3e9;border-left:4px solid #5e8a62;padding:13px 16px;margin:15px 0}.field{display:flex;flex-direction:column;gap:6px;margin:15px 0;font-weight:650;font-size:14px}.field input,.field textarea{border:1px solid #c7d7c6;border-radius:8px;padding:12px;background:white;color:var(--ink);width:100%;font-weight:400}.msg{min-height:22px;color:#426549;font-size:14px}.msg.err{color:#8a3023}.table-scroll{overflow:auto}.orders{border-collapse:collapse;width:100%;min-width:735px;font-size:14px}.orders th{background:#eaf0e5;text-align:left;padding:12px}.orders td{padding:12px;border-bottom:1px solid var(--line);vertical-align:top}.orders .buttons{display:flex;gap:6px;flex-wrap:wrap}.orders .button{font-size:12px;padding:7px 10px;min-height:32px}.adminwrap{max-width:1150px;margin:auto;padding:34px 24px 60px}.kpis{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.kpis .panel{margin:0}.kpis strong{font:400 34px Georgia;display:block;color:var(--forest)}.tagline{color:var(--muted)}.privacy-note{font-size:13px;color:var(--muted);line-height:1.55}.muted{color:var(--muted)}
@media(max-width:800px){.sitehead{padding:13px 15px;gap:10px}.brand strong{font-size:19px}.brand small{display:none}.logo{height:35px;width:35px;font-size:17px}.headlinks{gap:10px}.headlinks .discover{display:none}.headlinks a{font-size:13px}.headlinks .button{padding:8px 11px;min-height:39px}.container{padding:0 18px}.hero{grid-template-columns:1fr;gap:25px;min-height:0;padding-top:38px;padding-bottom:32px}h1{font-size:43px;letter-spacing:-1.3px}.hero p{font-size:16px;line-height:1.6}.cover-stage{min-height:390px;padding:30px 22px 22px;border-radius:185px 185px 18px 18px}.cover-img{max-width:235px}.facts-inner{grid-template-columns:repeat(2,1fr);padding:20px 18px;gap:12px}.fact{padding:6px 10px}.fact:nth-child(2){border:0}.fact strong{font-size:28px}.fact span{font-size:13px}.section{padding:38px 0}.feature-grid,.steps{grid-template-columns:1fr;gap:12px}.feature{padding:20px}.cta{padding:24px;display:block;margin-bottom:35px}.cta .button{margin-top:15px;width:100%}.split{grid-template-columns:1fr}.narrow{padding:30px 14px 50px}.panel{padding:18px}.bank dl{grid-template-columns:92px 1fr}.adminwrap{padding:24px 12px}.kpis{gap:6px}.kpis .panel{padding:12px}.kpis strong{font-size:25px}}
`;

const H = {
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'same-origin',
  'X-Frame-Options': 'SAMEORIGIN',
  'Content-Security-Policy':
    "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; connect-src 'self'; form-action 'self'; frame-ancestors 'self'; base-uri 'self'; object-src 'none'",
};
const NOINDEX = { 'X-Robots-Tag': 'noindex, nofollow' };

function response(body, type, status = 200, extra = {}) {
  return new Response(body, { status, headers: { ...H, 'Content-Type': type, ...extra } });
}

const json = (x, s = 200, extra = {}) =>
  response(JSON.stringify(x), 'application/json; charset=utf-8', s, extra);

const esc = (x) =>
  String(x ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );

const loginUrl = (path = '/account') => `/login?return_to=${encodeURIComponent(path)}`;
const redirect = (path, extra = {}) => new Response(null, { status: 303, headers: { ...H, Location: path, ...extra } });
const clean = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

function resolvePath(url) {
  if (url.pathname === '/api/index' && url.searchParams.has('__path')) {
    const raw = url.searchParams.get('__path') || '';
    return '/' + raw.replace(/^\/+/, '');
  }
  return url.pathname;
}

function getSessionSecret(env) {
  return env?.SESSION_SECRET || '';
}

function getAdminEmail(env) {
  return String(env?.ADMIN_EMAIL || DEFAULT_ADMIN_EMAIL).trim().toLowerCase();
}

function getUserFromRequest(req, env) {
  const cookies = parseCookies(req.headers.get('cookie'));
  const token = cookies[COOKIE_NAME];
  const session = verifySession(token, getSessionSecret(env));
  if (!session) return null;
  const email = session.email.trim();
  return {
    id: session.uid,
    email,
    admin: email.toLowerCase() === getAdminEmail(env),
  };
}

function sameOrigin(req, url) {
  const o = req.headers.get('origin');
  const ct = (req.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
  return o === url.origin && ct === 'application/json';
}

async function readJsonBody(req) {
  const len = Number(req.headers.get('content-length') || 0);
  if (len > 4096) throw new Error('Request too large');
  const text = await req.text();
  if (new TextEncoder().encode(text).byteLength > 4096) throw new Error('Request too large');
  const parsed = JSON.parse(text);
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new Error('Invalid body');
  }
  return parsed;
}

function header(u) {
  return (
    '<header class="sitehead"><a href="/" class="brand"><div class="logo">PD</div><div><strong>Parenting Digest</strong><small>Practical guidance. Confident parenting.</small></div></a><div class="headlinks"><a href="/#inside" class="discover">Inside the guide</a>' +
    (u?.admin ? '<a href="/admin">Admin</a>' : '') +
    (u
      ? '<a class="button small outline" href="/account">My account</a>'
      : '<a href="/login" class="button small outline">Sign in</a>') +
    '</div></header>'
  );
}

function page(title, body, u, script = '', status = 200, extra = {}) {
  return response(
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>' +
      esc(title) +
      ' | Parenting Digest</title><style>' +
      CSS +
      '</style></head><body>' +
      header(u) +
      body +
      '<footer class="footer"><div class="container"><span>Parenting Digest · Zedira Emmanuel | Zedtech Pub</span><span>Educational guide, not individual medical advice. Meal plans have not been independently nutritionally analysed or clinically reviewed.</span><a href="/privacy">Privacy</a></div></footer>' +
      (script ? '<script>' + script + '</script>' : '') +
      '</body></html>',
    'text/html; charset=utf-8',
    status,
    extra,
  );
}

function landing(u) {
  return page(
    'Little Bites, Nigerian Roots',
    `<main><div class="container hero"><div><div class="eyebrow">Nigerian baby feeding guide · 6–12 months</div><h1>Less guessing.<br>More confident<br>mealtimes.</h1><p>Plan your baby’s meals with familiar Nigerian ingredients, a practical weekly timetable and a recipe collection you can explore from your phone.</p><div class="hero-action"><a class="button" href="${u ? '/account' : '/signup'}">Get the guide</a><div class="price">₦2,500<small>One-time payment</small></div></div><p style="font-size:13px;margin:14px 0 0">Pay by bank transfer. Read online or download your guide once approved.</p></div><div class="cover-stage"><img class="cover-img" width="330" height="466" src="/cover.webp" alt="Little Bites, Nigerian Roots baby food timetable cover"><div class="cover-label">Interactive digital edition</div></div></div><section class="facts"><div class="container facts-inner"><div class="fact"><strong>24</strong><span>Nigerian recipes</span></div><div class="fact"><strong>70</strong><span>Days of meal ideas</span></div><div class="fact"><strong>10</strong><span>Weekly timetables</span></div><div class="fact"><strong>7</strong><span>Printable tools</span></div></div></section><section class="container section" id="inside"><h2>Everything you need to plan the week</h2><p class="lead">Built around the Little Bites, Nigerian Roots guide, with practical tools for busy parents.</p><div class="feature-grid"><article class="feature"><b>▤</b><h3>Read the flipbook</h3><p>Browse the original 43-page guide, jump to chapters and turn pages on your phone.</p></article><article class="feature"><b>▦</b><h3>Plan your week</h3><p>Start with the sample plan matched to your baby’s age, customise it, then print or export it.</p></article><article class="feature"><b>◎</b><h3>Explore local recipes</h3><p>Find ingredients and step-by-step methods, with texture and allergen information.</p></article><article class="feature"><b>✓</b><h3>Test your knowledge</h3><p>Take a six-question quiz, see your result and revisit the relevant guide pages.</p></article><article class="feature"><b>☰</b><h3>Printable resources</h3><p>Use the original shopping checklist, feeding records and caregiver handover tools.</p></article><article class="feature"><b>⌂</b><h3>Read online or offline</h3><p>Return with your Parenting Digest account anytime, save as PDF or download the offline edition.</p></article></div></section><section class="container section" style="padding-top:0"><h2>How to get access</h2><div class="steps"><div class="step"><strong>STEP 1</strong><h3>Create an account</h3><p class="muted">Sign up with your email and password to create your personal reading area.</p></div><div class="step"><strong>STEP 2</strong><h3>Transfer ₦2,500</h3><p class="muted">Follow the bank instructions and submit your transfer reference for review.</p></div><div class="step"><strong>STEP 3</strong><h3>Read or download</h3><p class="muted">Once your payment is approved, your page unlocks automatically so you can read online or download your copy.</p></div></div></section><div class="container"><div class="cta"><div><h2>Ready for simpler meal planning?</h2><p>Get your digital guide for a one-time payment of ₦2,500.</p></div><a class="button" href="${u ? '/account' : '/signup'}">Get access</a></div></div></main>`,
    u,
  );
}

function loginPage(u, returnTo) {
  if (u) return redirect(returnTo);
  return page(
    'Sign in',
    `<main class="authbox"><div class="panel"><h2>Sign in</h2><p class="muted">Access your Parenting Digest account and approved feeding guide.</p><form id="authform"><input type="hidden" name="return_to" value="${esc(returnTo)}"><label class="field">Email address<input name="email" type="email" required autocomplete="email" maxlength="160" placeholder="you@example.com"></label><label class="field">Password<input name="password" type="password" required autocomplete="current-password" minlength="8" maxlength="128" placeholder="Your password"></label><button class="button" type="submit" style="width:100%">Sign in</button><p id="msg" class="msg" role="status"></p></form><p class="privacy-note">New here? <a href="/signup?return_to=${encodeURIComponent(returnTo)}" style="text-decoration:underline;font-weight:650">Create an account</a></p></div></main>`,
    u,
    `document.getElementById('authform').onsubmit=async e=>{e.preventDefault();let btn=e.target.querySelector('button[type="submit"]'),m=document.getElementById('msg');btn.disabled=true;m.classList.remove('err');m.textContent='Signing in…';try{let r=await fetch('/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(e.target)))}),j={};try{j=await r.json()}catch{}if(!r.ok)throw Error(j.error||'Could not sign in');location.href=j.redirect||'/account'}catch(err){m.textContent=err.message||'Could not sign in';m.classList.add('err');btn.disabled=false}}`,
    200,
    NOINDEX,
  );
}

function signupPage(u, returnTo) {
  if (u) return redirect(returnTo);
  return page(
    'Create account',
    `<main class="authbox"><div class="panel"><h2>Create your account</h2><p class="muted">Create a Parenting Digest account to submit your bank transfer and unlock the interactive guide.</p><form id="authform"><input type="hidden" name="return_to" value="${esc(returnTo)}"><label class="field">Your name (optional)<input name="name" type="text" autocomplete="name" maxlength="100" placeholder="e.g. Ada Okafor"></label><label class="field">Email address<input name="email" type="email" required autocomplete="email" maxlength="160" placeholder="you@example.com"></label><label class="field">Password (at least 8 characters)<input name="password" type="password" required autocomplete="new-password" minlength="8" maxlength="128" placeholder="Choose a strong password"></label><button class="button" type="submit" style="width:100%">Create account</button><p id="msg" class="msg" role="status"></p></form><p class="privacy-note">Already have an account? <a href="/login?return_to=${encodeURIComponent(returnTo)}" style="text-decoration:underline;font-weight:650">Sign in</a></p></div></main>`,
    u,
    `document.getElementById('authform').onsubmit=async e=>{e.preventDefault();let btn=e.target.querySelector('button[type="submit"]'),m=document.getElementById('msg');btn.disabled=true;m.classList.remove('err');m.textContent='Creating account…';try{let r=await fetch('/api/auth/signup',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(e.target)))}),j={};try{j=await r.json()}catch{}if(!r.ok)throw Error(j.error||'Could not create account');location.href=j.redirect||'/account'}catch(err){m.textContent=err.message||'Could not create account';m.classList.add('err');btn.disabled=false}}`,
    200,
    NOINDEX,
  );
}

const LOGOUT_JS = `const lo=document.getElementById('logoutBtn');if(lo)lo.onclick=async()=>{lo.disabled=true;try{await fetch('/api/auth/logout',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'})}finally{location.href='/'}};`;

async function accountPage(store, u, unlocked = false) {
  if (!u) {
    return page(
      'Customer access',
      '<main class="narrow"><div class="panel"><h1 style="font-size:43px">Your guide awaits</h1><p>Sign in or create an account to pay by bank transfer and read or download the guide once your payment is approved.</p><div style="display:flex;gap:12px;flex-wrap:wrap"><a class="button" href="/signup">Create account</a><a class="button outline" href="/login">Sign in</a></div></div></main>',
      u,
      '',
      200,
      NOINDEX,
    );
  }
  const a = await store.getLatestOrderForUser(u.id);
  const b = await store.getBank();
  const hello =
    '<h2>Welcome to your reading area</h2><p class="tagline">' +
    esc(u.email) +
    ' · <button type="button" id="logoutBtn" class="linkbtn">Sign out</button></p>';

  if (u.admin || a?.status === 'approved') {
    const banner = unlocked
      ? '<div class="info"><strong>Payment approved!</strong> Your guide is now unlocked — choose whether to read online or download your copy below.</div>'
      : '';
    return page(
      'My guide',
      '<main class="narrow">' +
        hello +
        banner +
        '<section class="panel split"><img style="width:100%;max-width:220px;border-radius:5px;box-shadow:var(--shadow)" src="/cover.webp" alt="Guide cover"><div><span class="status approved">' +
        (u.admin ? 'Administrator access' : 'Payment approved') +
        '</span><h2 style="margin-top:14px">Little Bites, Nigerian Roots</h2><p>Choose how you want to use your guide: browse the interactive edition online, save all 43 pages as a PDF, or download an offline copy to your device.</p><div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px"><a class="button" href="/reader">Read online</a><a class="button outline" href="/download">Download / Save PDF</a></div>' +
        (u.admin ? '<p style="margin-top:18px"><a href="/admin">Manage customer orders</a></p>' : '') +
        '</div></section></main>',
      u,
      LOGOUT_JS,
      200,
      NOINDEX,
    );
  }

  if (a?.status === 'pending') {
    return page(
      'Payment under review',
      '<main class="narrow">' +
        hello +
        '<section class="panel"><span class="status">Payment under review</span><h2 style="margin-top:14px">Thank you for submitting your payment</h2><p>We will confirm your bank transfer and unlock your guide shortly. Keep this page open — as soon as your payment is approved, you will be redirected automatically to <strong>read online</strong> or <strong>download</strong> your copy.</p><div class="bank"><dl><dt>Order ID</dt><dd>' +
        esc(a.id) +
        '</dd><dt>Submitted reference</dt><dd>' +
        esc(a.transfer_ref) +
        '</dd><dt>Amount</dt><dd>₦2,500</dd></dl></div><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><a class="button" href="/account">Check status now</a><span id="pollmsg" class="muted" style="font-size:13px" role="status">Checking automatically every 10 seconds…</span></div><p class="privacy-note" style="margin-top:14px">You can also sign back in later with the same email address to access your approved guide.</p></section></main>',
      u,
      LOGOUT_JS +
        `(function(){const msg=document.getElementById('pollmsg');let busy=false;async function check(){if(busy||document.hidden)return;busy=true;try{const r=await fetch('/api/account/status',{cache:'no-store'});if(!r.ok)return;const d=await r.json();if(d.approved){if(msg)msg.textContent='Approved! Opening your guide options…';location.replace('/account?unlocked=1');return}if(d.status&&d.status!=='pending'){location.reload()}}catch{}finally{busy=false}}setInterval(check,10000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()})})();`,
      200,
      NOINDEX,
    );
  }

  return page(
    'Bank transfer checkout',
    '<main class="narrow">' +
      hello +
      '<section class="panel"><h2>Complete your purchase</h2><p>Pay ₦2,500 using a bank transfer. Use the exact amount and submit your transaction reference below.</p>' +
      (a?.status === 'rejected'
        ? '<div class="info"><span class="status rejected">Previous order rejected</span><p>' +
          esc(a.decision_note || 'The transfer could not be confirmed.') +
          '</p>Please contact the seller before paying again if you believe this is an error.</div>'
        : '') +
      '<div class="bank"><dl><dt>Bank</dt><dd>' +
      esc(b.bank) +
      '</dd><dt>Account name</dt><dd>' +
      esc(b.name) +
      '</dd><dt>Account number</dt><dd class="number">' +
      esc(b.account) +
      '</dd><dt>Amount</dt><dd>₦2,500</dd></dl><button type="button" class="button small outline" id="copy" data-number="' +
      esc(b.account) +
      '" style="margin-top:15px">Copy account number</button></div><form id="payment"><label class="field">Name on sending account<input name="sender" required maxlength="100" autocomplete="name" placeholder="e.g. Ada Okafor"></label><label class="field">Transaction reference / session ID<input name="reference" required minlength="5" maxlength="100" placeholder="Copy from your bank transfer receipt"></label><label style="display:flex;gap:10px;align-items:flex-start;margin:14px 0"><input type="checkbox" required> I have transferred exactly ₦2,500 to the account shown.</label><button class="button" type="submit">Submit payment for approval</button><p id="msg" class="msg" role="status"></p></form><p class="privacy-note">We only ask for your sending account name and transfer reference. Never share your banking PIN, password, card details or OTP.</p></section></main>',
    u,
    LOGOUT_JS +
      `document.getElementById('copy').onclick=async e=>{try{await navigator.clipboard.writeText(e.currentTarget.dataset.number);e.currentTarget.textContent='Copied'}catch{e.currentTarget.textContent='Select and copy the account number'}};document.getElementById('payment').onsubmit=async e=>{e.preventDefault();let btn=e.target.querySelector('button[type="submit"]'),m=document.getElementById('msg');btn.disabled=true;m.classList.remove('err');m.textContent='Submitting…';try{let r=await fetch('/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(e.target)))}),j={};try{j=await r.json()}catch{}if(!r.ok)throw Error(j.error||'Could not submit payment');location.href='/account'}catch(err){m.textContent=err.message||'Could not submit payment';m.classList.add('err');btn.disabled=false}}`,
    200,
    NOINDEX,
  );
}

async function adminPage(store, u) {
  if (!u?.admin) {
    return page(
      'Administrator access',
      '<main class="narrow"><div class="panel"><h2>Administrator sign-in required</h2><p>This page is restricted to the configured administrator.</p><a class="button" href="' +
        loginUrl('/admin') +
        '">Sign in</a><p style="margin-top:14px"><a href="/account">Return to my account</a></p></div></main>',
      u,
      '',
      u ? 403 : 401,
      NOINDEX,
    );
  }

  const rows = await store.listOrders(300);
  const co = await store.getOrderCounts();
  const b = await store.getBank();
  const tr = rows
    .map(
      (r) =>
        '<tr><td><strong>' +
        esc(r.email) +
        '</strong><div>' +
        esc(r.sender) +
        '</div><small>' +
        esc(r.created_at) +
        ' UTC</small></td><td>' +
        esc(r.transfer_ref) +
        '<div class="muted">' +
        esc(r.id) +
        '</div></td><td>₦2,500</td><td><span class="status ' +
        esc(r.status) +
        '">' +
        esc(r.status) +
        '</span>' +
        (r.decided_at ? '<div><small>' + esc(r.decided_at) + '</small></div>' : '') +
        '</td><td>' +
        (r.status === 'pending'
          ? '<div class="buttons"><button type="button" class="button small" data-id="' +
            esc(r.id) +
            '" data-action="approved">Approve</button><button type="button" class="button small danger" data-id="' +
            esc(r.id) +
            '" data-action="rejected">Reject</button></div>'
          : esc(r.decision_note || '—')) +
        '</td></tr>',
    )
    .join('');

  return page(
    'Order administration',
    `<main class="adminwrap"><h2>Payment administration</h2><p>Review transfers before granting permanent guide access. Match the exact amount and transaction reference against your bank statement.</p><div class="kpis"><div class="panel"><strong>${co.pending || 0}</strong>Pending</div><div class="panel"><strong>${co.approved || 0}</strong>Approved</div><div class="panel"><strong>₦${((co.approved || 0) * 2500).toLocaleString('en-NG')}</strong>Approved sales</div></div><section class="panel"><h2>Customer orders</h2><p id="adminmsg" class="msg" role="status"></p><div class="table-scroll"><table class="orders"><thead><tr><th>Customer</th><th>Payment reference</th><th>Amount</th><th>Status</th><th>Decision</th></tr></thead><tbody>${tr || '<tr><td colspan="5">No orders yet. Submitted transfer references will appear here.</td></tr>'}</tbody></table></div><p class="privacy-note">Showing the latest 300 orders, pending first. Confirm funds in ${esc(b.bank)} before approval.</p></section><section class="panel"><h2>Bank transfer settings</h2><form id="bankform"><div class="split"><label class="field">Bank name<input name="bank" required maxlength="60" value="${esc(b.bank)}"></label><label class="field">Account number<input name="account" required inputmode="numeric" maxlength="10" pattern="[0-9]{10}" value="${esc(b.account)}"></label></div><label class="field">Account name<input name="name" required maxlength="100" value="${esc(b.name)}"></label><button class="button" type="submit">Save bank details</button><p id="bankmsg" class="msg" role="status"></p></form></section><div style="display:flex;gap:10px;flex-wrap:wrap"><a class="button outline" href="/reader">Preview full guide</a><a class="button outline" href="/download">Preview download view</a></div></main>`,
    u,
    `async function post(path,data){let r=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}),j={};try{j=await r.json()}catch{}if(!r.ok)throw Error(j.error||'Request failed');return j}document.querySelectorAll('[data-action]').forEach(b=>b.onclick=async()=>{let action=b.dataset.action,note='',m=document.getElementById('adminmsg');if(action==='approved'){if(!confirm('Confirm that ₦2,500 was received and this reference matches your bank statement. Approve guide access?'))return}else{note=prompt('Reason for rejection (visible to customer):');if(note===null)return;if(!note.trim()){alert('Enter a reason.');return}}m.classList.remove('err');m.textContent='';b.disabled=true;try{await post('/api/admin/decision',{id:b.dataset.id,status:action,note});location.reload()}catch(e){m.textContent=e.message;m.classList.add('err');b.disabled=false}});document.getElementById('bankform').onsubmit=async e=>{e.preventDefault();let btn=e.target.querySelector('button[type="submit"]'),m=document.getElementById('bankmsg');btn.disabled=true;m.classList.remove('err');m.textContent='Saving…';try{await post('/api/admin/bank',Object.fromEntries(new FormData(e.target)));m.textContent='Bank details saved.'}catch(err){m.textContent=err.message||'Could not save bank details';m.classList.add('err')}finally{btn.disabled=false}}`,
    200,
    NOINDEX,
  );
}

function readerHtml(book, userId) {
  return book
    .replaceAll('__USER_HASH__', hashId(userId))
    .replace(
      '<a href="/account" class="accountlink">My account</a>',
      '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><a href="/download" class="accountlink">Download / PDF</a><a href="/account" class="accountlink">My account</a></div>',
    );
}

function offlineShellHtml(book, userId) {
  return book
    .replaceAll('__USER_HASH__', hashId(userId))
    .replace(
      '<a href="/account" class="accountlink">My account</a>',
      '<button type="button" class="accountlink" onclick="window.print()" style="background:transparent">Print / Save PDF</button>',
    )
    .replace("'/api/guide/page/'+page", "(window.__OFFLINE_PAGES__?.[page-1]||'')")
    .replace(
      "showPage(Number(location.hash.replace('#p',''))||1,false);",
      "/*__OFFLINE_PAGES_SCRIPT__*/showPage(Number(location.hash.replace('#p',''))||1,false);",
    );
}

function downloadPage(u, totalPages) {
  const sheets = Array.from({ length: totalPages }, (_, i) => {
    const n = i + 1;
    return `<figure class="print-page"><img src="/api/guide/page/${n}" alt="Little Bites, Nigerian Roots — Page ${n} of ${totalPages}" loading="eager" decoding="async"><figcaption class="no-print">Page ${n} of ${totalPages}</figcaption></figure>`;
  }).join('');

  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Download Guide | Parenting Digest</title><style>${CSS}
.dl-bar{position:sticky;top:0;z-index:10;background:#fffdf7;border-bottom:1px solid var(--line);padding:16px 5vw;box-shadow:0 4px 18px #183f3012}
.dl-inner{max-width:960px;margin:auto;display:flex;flex-direction:column;gap:12px}
.dl-row{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap}
.dl-actions{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.dl-status{font-size:14px;color:var(--muted);min-height:20px}
.dl-status.err{color:#8a3023}
.print-stack{max-width:860px;margin:26px auto 64px;padding:0 16px;display:flex;flex-direction:column;gap:22px}
.print-page{margin:0;background:white;border:1px solid var(--line);border-radius:10px;overflow:hidden;box-shadow:0 8px 24px #183f3012;text-align:center}
.print-page img{display:block;width:100%;height:auto}
.print-page figcaption{padding:8px 12px;font-size:12px;color:var(--muted);background:#faf8f1;border-top:1px solid var(--line)}
@page{size:A4 portrait;margin:0}
@media print{
  body{background:white}
  .sitehead,.footer,.no-print{display:none!important}
  .print-stack{max-width:none;margin:0;padding:0;gap:0}
  .print-page{border:0;border-radius:0;box-shadow:none;page-break-after:always;break-after:page;width:100%;height:100vh;display:flex;align-items:center;justify-content:center}
  .print-page:last-child{page-break-after:auto;break-after:auto}
  .print-page img{max-width:100%;max-height:100vh;width:auto;height:auto;object-fit:contain}
}
</style></head><body>${header(u)}<section class="dl-bar no-print"><div class="dl-inner"><div class="dl-row"><div><h2 style="font-size:26px;margin-bottom:4px">Download or Save as PDF</h2><p class="muted" style="margin:0;font-size:14px">Save all ${totalPages} pages as a PDF, or download the self-contained offline interactive guide.</p></div><div class="dl-actions"><button type="button" class="button" id="pdfBtn">Save / Print as PDF</button><button type="button" class="button outline" id="offlineBtn">Download Offline Guide (.html)</button><a class="button small outline" href="/reader">Read online</a></div></div><div id="dlStatus" class="dl-status" role="status">Loading pages for PDF preview (0 / ${totalPages})…</div></div></section><main class="print-stack">${sheets}</main><footer class="footer"><div class="container"><span>Parenting Digest · Zedira Emmanuel | Zedtech Pub</span><a href="/account">Back to my account</a></div></footer><script>(function(){
const TOTAL=${totalPages};
const pdfBtn=document.getElementById('pdfBtn');
const offlineBtn=document.getElementById('offlineBtn');
const statusEl=document.getElementById('dlStatus');
const imgs=Array.from(document.querySelectorAll('.print-page img'));
let loaded=0;
let pendingPrint=false;

function updateLoaded(){
  loaded=imgs.filter(i=>i.complete&&i.naturalWidth>0).length;
  if(loaded>=TOTAL){
    statusEl.classList.remove('err');
    statusEl.textContent='All '+TOTAL+' pages ready. Click "Save / Print as PDF" and choose "Save as PDF" in your print dialog.';
    if(pendingPrint){pendingPrint=false;window.print()}
  }else{
    statusEl.textContent='Loading pages for PDF preview ('+loaded+' / '+TOTAL+')…';
  }
}
imgs.forEach(img=>{
  img.addEventListener('load',updateLoaded);
  img.addEventListener('error',updateLoaded);
});
updateLoaded();

pdfBtn.onclick=()=>{
  if(loaded>=TOTAL){window.print();return}
  pendingPrint=true;
  statusEl.textContent='Finishing loading all '+TOTAL+' pages ('+loaded+' / '+TOTAL+') before opening print dialog…';
};

function blobToDataUrl(blob){
  return new Promise((resolve,reject)=>{
    const r=new FileReader();
    r.onload=()=>resolve(r.result);
    r.onerror=()=>reject(new Error('Could not read page image'));
    r.readAsDataURL(blob);
  });
}

offlineBtn.onclick=async()=>{
  offlineBtn.disabled=true;
  statusEl.classList.remove('err');
  try{
    statusEl.textContent='Downloading offline guide template…';
    const shellRes=await fetch('/api/guide/offline-shell',{cache:'no-store'});
    if(!shellRes.ok)throw new Error('Could not fetch offline guide template');
    const shell=await shellRes.text();
    const pages=new Array(TOTAL);
    let done=0,next=0;
    async function worker(){
      while(next<TOTAL){
        const idx=next++;
        const r=await fetch('/api/guide/page/'+(idx+1),{cache:'no-store'});
        if(!r.ok)throw new Error('Could not fetch page '+(idx+1));
        pages[idx]=await blobToDataUrl(await r.blob());
        done++;
        statusEl.textContent='Packaging offline guide ('+done+' / '+TOTAL+' pages)…';
      }
    }
    await Promise.all([worker(),worker(),worker(),worker()]);
    const marker='/*__OFFLINE_PAGES_SCRIPT__*/';
    const injected='window.__OFFLINE_PAGES__='+JSON.stringify(pages)+';';
    const finalHtml=shell.replace(marker,()=>injected);
    const blob=new Blob([finalHtml],{type:'text/html;charset=utf-8'});
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');
    a.href=url;
    a.download='Little_Bites_Nigerian_Roots_Offline_Guide.html';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),4000);
    statusEl.textContent='Offline guide downloaded! Open Little_Bites_Nigerian_Roots_Offline_Guide.html anytime without internet.';
  }catch(err){
    statusEl.classList.add('err');
    statusEl.textContent=(err&&err.message)||'Download failed. Please try again.';
  }finally{
    offlineBtn.disabled=false;
  }
};
})();</script></body></html>`;

  return response(html, 'text/html; charset=utf-8', 200, NOINDEX);
}

function imageResponse(pages, n, extra = {}) {
  const buf = Buffer.from(pages[n - 1], 'base64');
  return response(buf, 'image/webp', 200, extra);
}

function hashId(id) {
  return crypto.createHash('sha256').update(String(id)).digest('hex').slice(0, 20);
}

async function isAllowed(store, u) {
  if (!u) return false;
  if (u.admin) return true;
  return await store.hasApprovedOrder(u.id);
}

function isUniqueConstraintError(err) {
  return (
    err?.code === '23505' ||
    /UNIQUE|CONSTRAINT|duplicate key/i.test(String(err?.message || err))
  );
}

export async function handleRequest(req, { store, env = process.env, book, pages }) {
  const url = new URL(req.url);
  const p = resolvePath(url);
  const isSecure = url.protocol === 'https:';
  const u = getUserFromRequest(req, env);

  try {
    if (req.method === 'GET' || req.method === 'HEAD') {
      let res;
      if (p === '/') {
        res = landing(u);
      } else if (p === '/cover.webp') {
        res = imageResponse(pages, 1, { 'Cache-Control': 'public, max-age=86400' });
      } else if (p === '/login') {
        res = loginPage(u, safeReturnTo(url.searchParams.get('return_to'), '/account'));
      } else if (p === '/signup') {
        res = signupPage(u, safeReturnTo(url.searchParams.get('return_to'), '/account'));
      } else if (p === '/account') {
        res = await accountPage(store, u, url.searchParams.get('unlocked') === '1');
      } else if (p === '/admin') {
        res = await adminPage(store, u);
      } else if (p === '/privacy') {
        res = page(
          'Privacy',
          '<main class="narrow"><h2>Privacy and customer data</h2><div class="panel"><p>Parenting Digest uses your account email and securely hashed password to associate your purchase with your account. We collect the sender name, bank transaction reference, order status and review notes to verify payment and grant access.</p><p>Do not submit banking passwords, PINs, OTPs or card details. Your custom meal planner is saved in your browser on this device, rather than in the order database. Access to customer orders is restricted to the configured administrator.</p><p>For purchase or data-related enquiries, contact Parenting Digest via WhatsApp or Facebook.</p></div></main>',
          u,
        );
      } else if (p === '/reader') {
        if (!u) res = redirect(loginUrl('/reader'));
        else if (!(await isAllowed(store, u))) res = redirect('/account');
        else res = response(readerHtml(book, u.id), 'text/html; charset=utf-8', 200, NOINDEX);
      } else if (p === '/download') {
        if (!u) res = redirect(loginUrl('/download'));
        else if (!(await isAllowed(store, u))) res = redirect('/account');
        else res = downloadPage(u, pages.length);
      } else if (p === '/api/account/status') {
        if (!u) res = json({ error: 'Sign in required' }, 401, NOINDEX);
        else if (u.admin) res = json({ approved: true, status: 'approved', admin: true }, 200, NOINDEX);
        else {
          const latest = await store.getLatestOrderForUser(u.id);
          res = json(
            { approved: latest?.status === 'approved', status: latest?.status || 'none' },
            200,
            NOINDEX,
          );
        }
      } else if (p === '/api/guide/offline-shell') {
        if (!u) res = json({ error: 'Sign in required' }, 401, NOINDEX);
        else if (!(await isAllowed(store, u))) res = json({ error: 'Payment approval required' }, 403, NOINDEX);
        else
          res = response(offlineShellHtml(book, u.id), 'text/html; charset=utf-8', 200, {
            ...NOINDEX,
            'Cache-Control': 'private, no-store',
          });
      } else {
        const m = p.match(/^\/api\/guide\/page\/(\d+)$/);
        if (m) {
          if (!u) res = json({ error: 'Sign in required' }, 401);
          else if (!(await isAllowed(store, u))) res = json({ error: 'Payment approval required' }, 403);
          else {
            const n = Number(m[1]);
            res =
              n >= 1 && n <= pages.length
                ? imageResponse(pages, n, { 'Cache-Control': 'private, no-store' })
                : json({ error: 'Page not found' }, 404);
          }
        } else {
          res = page(
            'Not found',
            '<main class="narrow"><h2>Page not found</h2><a class="button" href="/">Return home</a></main>',
            u,
            '',
            404,
          );
        }
      }
      return req.method === 'HEAD' ? new Response(null, { status: res.status, headers: res.headers }) : res;
    }

    if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
    if (!sameOrigin(req, url)) return json({ error: 'Invalid request origin' }, 403);

    let v;
    try {
      v = await readJsonBody(req);
    } catch {
      return json({ error: 'Invalid request' }, 400);
    }

    // Auth endpoints (public POST with same-origin JSON)
    if (p === '/api/auth/signup') {
      const email = clean(v.email, 160).toLowerCase();
      const name = clean(v.name, 100);
      const password = typeof v.password === 'string' ? v.password : '';
      const returnTo = safeReturnTo(v.return_to, '/account');

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return json({ error: 'Enter a valid email address' }, 400);
      }
      if (password.length < 8 || password.length > 128) {
        return json({ error: 'Password must be at least 8 characters' }, 400);
      }
      const existing = await store.findUserByEmail(email);
      if (existing) {
        return json({ error: 'An account with this email already exists. Please sign in.' }, 409);
      }

      const id = 'usr_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
      const passwordHash = await hashPassword(password);
      try {
        await store.createUser({ id, email, name, passwordHash });
      } catch (err) {
        if (isUniqueConstraintError(err)) {
          return json({ error: 'An account with this email already exists. Please sign in.' }, 409);
        }
        throw err;
      }

      const token = signSession({ uid: id, email }, getSessionSecret(env));
      return json(
        { ok: true, redirect: returnTo },
        201,
        { 'Set-Cookie': sessionCookie(token, isSecure) },
      );
    }

    if (p === '/api/auth/login') {
      const email = clean(v.email, 160).toLowerCase();
      const password = typeof v.password === 'string' ? v.password : '';
      const returnTo = safeReturnTo(v.return_to, '/account');

      if (!email || !password) {
        return json({ error: 'Enter your email and password' }, 400);
      }
      const existing = await store.findUserByEmail(email);
      const valid = existing ? await verifyPassword(password, existing.password_hash) : false;
      if (!existing || !valid) {
        return json({ error: 'Invalid email or password' }, 401);
      }

      const token = signSession({ uid: existing.id, email: existing.email }, getSessionSecret(env));
      return json(
        { ok: true, redirect: returnTo },
        200,
        { 'Set-Cookie': sessionCookie(token, isSecure) },
      );
    }

    if (p === '/api/auth/logout') {
      return json({ ok: true }, 200, { 'Set-Cookie': clearSessionCookie(isSecure) });
    }

    // Authenticated API endpoints
    if (!u) return json({ error: 'Sign in required' }, 401);

    if (p === '/api/orders') {
      if (await isAllowed(store, u)) {
        return json({ error: 'Your guide is already unlocked' }, 409);
      }
      const sender = clean(v.sender, 100);
      const ref = clean(v.reference, 100).replace(/\s+/g, '').toUpperCase();
      if (sender.length < 2 || ref.length < 5 || !/^[A-Z0-9_./:-]+$/.test(ref)) {
        return json({ error: 'Enter a valid sender name and transfer reference' }, 400);
      }
      if (await store.hasActiveOrder(u.id)) {
        return json({ error: 'You already have a pending or approved order' }, 409);
      }
      const id = 'PD-' + crypto.randomUUID().slice(0, 12).toUpperCase();
      try {
        await store.createOrder({
          id,
          userId: u.id,
          email: u.email,
          sender,
          transferRef: ref,
          amount: PRICE,
        });
      } catch (err) {
        if (isUniqueConstraintError(err)) {
          return json(
            { error: 'This reference was already submitted or you have an active order. Check your account.' },
            409,
          );
        }
        throw err;
      }
      return json({ ok: true, id }, 201);
    }

    if (!u.admin) return json({ error: 'Administrator access required' }, 403);

    if (p === '/api/admin/decision') {
      const id = clean(v.id, 100);
      const status = v.status;
      const note = clean(v.note, 500);
      if (!['approved', 'rejected'].includes(status) || !id || (status === 'rejected' && !note)) {
        return json({ error: 'Invalid decision' }, 400);
      }
      const updated = await store.decideOrder({ id, status, decidedBy: u.id, note });
      if (!updated) return json({ error: 'Order no longer pending' }, 409);
      return json({ ok: true });
    }

    if (p === '/api/admin/bank') {
      const bank = clean(v.bank, 60);
      const name = clean(v.name, 100);
      const account = clean(v.account, 30).replace(/\s+/g, '');
      if (!bank || !name || !/^\d{10}$/.test(account)) {
        return json({ error: 'Enter valid bank settings' }, 400);
      }
      await store.setBank({ bank, name, account });
      return json({ ok: true });
    }

    return json({ error: 'Not found' }, 404);
  } catch (err) {
    console.error('Request failed', p, String(err?.message || err).slice(0, 150));
    return p.startsWith('/api/')
      ? json({ error: 'Service temporarily unavailable. Please try again.' }, 503)
      : page(
          'Temporarily unavailable',
          '<main class="narrow"><div class="panel"><h2>Something went wrong</h2><p>Please try again shortly.</p><a class="button" href="/">Return home</a></div></main>',
          u,
          '',
          503,
        );
  }
}
