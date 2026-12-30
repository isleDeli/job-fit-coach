// The sign-in card. Only the Netlify version loads this file; the Python server has no sign-in.
import {
  acceptInvite, getSettings, handleAuthCallback, login, logout, oauthLogin, requestPasswordRecovery, signup, updateUser,
} from '@netlify/identity';

const $ = id => document.getElementById(id);
const card = $('signin'), form = $('signinForm'), message = $('siMessage'), account = $('account');
const PROVIDERS = {google: 'Google', github: 'GitHub', gitlab: 'GitLab', bitbucket: 'Bitbucket'};
const MODES = {
  in: {title: 'SIGN IN', go: 'sign in →', email: true, password: 'current-password'},
  up: {title: 'CREATE ACCOUNT', go: 'create account →', email: true, password: 'new-password'},
  forgot: {title: 'RESET', go: 'email me a link →', email: true},
  invite: {title: 'WELCOME', go: 'set password →', password: 'new-password'},
  recovery: {title: 'NEW PASSWORD', go: 'save password →', password: 'new-password'},
};
let mode = 'up', settings = null, inviteToken = null;

function say(text, bad = false) {
  message.textContent = text;
  message.classList.toggle('err', bad);
}

function show(next, text = '') {
  mode = next;
  const m = MODES[mode], linked = mode === 'invite' || mode === 'recovery';
  $('siTitle').textContent = m.title;
  $('siGo').textContent = m.go;
  $('siEmail').hidden = !m.email;
  form.email.required = !!m.email;
  $('siPassword').hidden = !m.password;
  form.password.required = !!m.password;
  form.password.minLength = m.password === 'new-password' ? 8 : 0;
  form.password.autocomplete = m.password || 'off';
  form.password.placeholder = m.password === 'new-password' ? 'at least 8 characters' : '';
  form.password.value = '';
  $('siSwap').hidden = linked || (mode === 'in' && (!settings || settings.disableSignup));
  $('siSwap').textContent = mode === 'in' ? 'new here? create an account' : 'have an account? sign in';
  $('siForgot').hidden = mode !== 'in';
  $('siProviders').hidden = linked || mode === 'forgot';
  say(text);
  if (!card.open) card.showModal();
}

// Reads the session from the server, which is what decides who may run an analysis.
async function refresh() {
  const r = await fetch('/api/session', {cache: 'no-store'});
  if (!r.ok) throw new Error('could not check your sign-in, reload the page');
  const s = await r.json();
  account.hidden = !s.signedIn || (!s.email && s.left === null);
  $('acEmail').textContent = s.email || '';
  $('acLeft').textContent = s.left == null ? '' : `${s.left} ${s.left === 1 ? 'search' : 'searches'} left today`;
  $('acOut').hidden = !s.email;
  $('pvAccount').hidden = !s.email;
  if (s.signedIn) { card.close(); localStorage.setItem('member', '1'); }
  return s.signedIn;
}

function explain(err) {
  if (err.status === 429) return 'too many tries, wait 15 minutes and check your inbox';
  if (mode === 'in' && (err.status === 400 || err.status === 401 || /invalid_grant|not confirmed/i.test(err.message))) return 'that email and password don’t match, or the email isn’t confirmed yet';
  return err.message || 'something went wrong, try again';
}

form.addEventListener('submit', async e => {
  e.preventDefault();
  const email = form.email.value.trim(), password = form.password.value;
  if (MODES[mode].password === 'new-password' && password.length < 8) return say('use at least 8 characters', true);
  $('siGo').disabled = true;
  say('one moment…');
  try {
    if (mode === 'forgot') {
      await requestPasswordRecovery(email);
      return show('in', 'if that email has an account, a reset link is on its way');
    }
    if (mode === 'up') {
      await signup(email, password);
      if (!settings.autoconfirm) return show('in', 'check your email and open the link to finish');
    } else if (mode === 'invite') await acceptInvite(inviteToken, password);
    else if (mode === 'recovery') await updateUser({password});
    else await login(email, password);
    if (!await refresh()) show('in', 'sign in to continue');
  } catch (err) {
    say(explain(err), true);
  } finally {
    $('siGo').disabled = false;
  }
});

$('siSwap').addEventListener('click', () => show(mode === 'in' ? 'up' : 'in'));
$('siForgot').addEventListener('click', () => show('forgot'));
$('acOut').addEventListener('click', async () => {
  await logout().catch(() => {});
  if (!await refresh()) show('in');
});

// The privacy note, and deleting an account from it. Deleting takes a second click.
const privacy = $('privacy'), del = $('pvDelete');
let armed = false;
function arm(on, text = '') {
  armed = on;
  del.textContent = on ? 'yes, delete my account' : 'delete my account';
  $('pvMessage').textContent = text;
}
document.querySelectorAll('[data-privacy]').forEach(b => b.addEventListener('click', () => { arm(false); privacy.showModal(); privacy.scrollTop = 0; }));
$('pvClose').addEventListener('click', () => privacy.close());
del.addEventListener('click', async () => {
  if (!armed) return arm(true, 'This can’t be undone. Click again to delete it.');
  del.disabled = true;
  try {
    const r = await fetch('/api/delete-account', {method: 'POST', headers: {'x-confirm': 'delete'}});
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'something went wrong, try again');
    await logout().catch(() => {});
    localStorage.removeItem('member');
    privacy.close();
    account.hidden = $('pvAccount').hidden = true;
    show('up', 'your account is deleted');
  } catch (err) {
    arm(false, err.message);
  } finally {
    del.disabled = false;
  }
});
privacy.addEventListener('keydown', e => e.stopPropagation());

card.addEventListener('cancel', e => e.preventDefault());                          // Escape doesn't skip sign-in
['keydown', 'wheel'].forEach(t => card.addEventListener(t, e => e.stopPropagation())); // the page behind stays still

addEventListener('usagechange', async () => {
  if (!await refresh().catch(() => true)) show('in', 'sign in to continue');
});

async function start() {
  let callback = null, problem = '';
  try { callback = await handleAuthCallback(); }
  catch { problem = 'that link has expired or was already used'; }
  if (callback?.type === 'invite') { inviteToken = callback.token; return show('invite', 'choose a password to finish'); }
  if (callback?.type === 'recovery') return show('recovery', 'choose a new password');
  const [signedIn, found] = await Promise.all([refresh(), getSettings().catch(() => null)]);
  if (signedIn && !found) return;                              // local development has no sign-in
  if (!found) { show('up'); $('siGo').disabled = $('siSwap').hidden = true; return say('sign-in isn’t switched on for this site yet', true); }
  settings = found;
  for (const [id, name] of Object.entries(PROVIDERS)) {
    if (!settings.providers?.[id]) continue;
    const b = Object.assign(document.createElement('button'), {type: 'button', className: 'linkbtn', textContent: `continue with ${name}`});
    b.addEventListener('click', () => oauthLogin(id));
    $('siProviders').append(b);
  }
  // New people create an account first. Invite-only sites, returning people and used links start at sign-in.
  if (!signedIn) show(settings.disableSignup || problem || localStorage.getItem('member') ? 'in' : 'up', problem);
}
start().catch(err => { show('in'); say(err.message, true); });
