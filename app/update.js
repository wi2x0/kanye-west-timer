// One-click update. Asks GitHub which release is the newest. When the user presses UPDATE, it downloads the small setup
// file of that release, checks it, starts it and closes the app. The setup waits until he is closed, puts the new files
// in place and opens him again (see setup/Setup.cs, /update). Nothing about the user is sent, and nothing installs by itself.
const { app, net, shell } = require('electron');
const { spawn } = require('child_process');
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');

const API = 'https://api.github.com/repos/wi2x0/kanye-west-timer/releases/latest'; // never a draft or a pre-release
const FILES = 'https://github.com/wi2x0/kanye-west-timer/releases/download/';
const PAGE = 'https://github.com/wi2x0/kanye-west-timer/releases/latest';
const FILE = 'KanyeWestTimerSetup.exe', TMP = 'kwt-update-';

// what the panel shows: ver = a newer version, busy = 'check' | 'load', note = 'newest' | 'check' | 'load' (the last two went wrong)
const U = { now: app.getVersion(), ver: null, busy: '', note: '' };
let found = null, tell = () => {};
const set = (o) => { Object.assign(U, o); tell(); };

const nums = (v) => { const m = /^v?(\d+)\.(\d+)\.(\d+)$/.exec(v); return m && m.slice(1).map(Number); };
function newer(a, b) {
  const x = nums(a), y = nums(b); if (!x || !y) return false;
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i];
  return false;
}
// a release counts only if it is newer and has our setup file with a fingerprint
function read(r) {
  if (!r || r.draft || r.prerelease || !newer(r.tag_name, U.now)) return null;
  const a = (r.assets || []).find(x => x.name === FILE);
  if (!a || a.browser_download_url !== FILES + r.tag_name + '/' + FILE || !/^sha256:[0-9a-f]{64}$/.test(a.digest) || !(a.size > 0 && a.size < 30 * 1024 * 1024)) return null;
  return { ver: r.tag_name.replace(/^v/, ''), url: a.browser_download_url, sha: a.digest.slice(7), size: a.size };
}

async function check(byUser) {
  if (U.busy) return;
  set({ busy: 'check', note: '' });
  try {
    const r = await net.fetch(API, { headers: { Accept: 'application/vnd.github+json' }, cache: 'no-store', signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    found = read(await r.json());
    set({ busy: '', ver: found && found.ver, note: found ? '' : 'newest' });
  } catch (e) { set({ busy: '', note: byUser ? 'check' : '' }); } // offline is fine, it asks again later
}

const canInstall = () => process.platform === 'win32' && app.isPackaged && path.basename(process.execPath) === 'Kanye West Timer.exe';
const page = () => shell.openExternal(PAGE);
// beforeQuit runs only when the setup is really open
async function install(beforeQuit) {
  if (!found || U.busy) return;
  if (!canInstall()) { page(); return; } // started from the code
  set({ busy: 'load', note: '' });
  try {
    const r = await net.fetch(found.url, { cache: 'no-store', signal: AbortSignal.timeout(180000) });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const b = Buffer.from(await r.arrayBuffer());
    if (b.length !== found.size || crypto.createHash('sha256').update(b).digest('hex') !== found.sha) throw new Error('not the right file');
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), TMP)), file = path.join(dir, FILE);
    fs.writeFileSync(file, b);
    const p = spawn(file, ['/update', '/dir', path.dirname(process.execPath)], { detached: true, stdio: 'ignore', cwd: dir });
    await new Promise((ok, no) => { p.once('spawn', ok); p.once('error', no); });
    p.unref(); beforeQuit(); app.quit();
  } catch (e) { set({ busy: '', note: 'load' }); }
}

// setup files of earlier updates
function clean() {
  try { for (const n of fs.readdirSync(os.tmpdir())) if (n.startsWith(TMP)) fs.rmSync(path.join(os.tmpdir(), n), { recursive: true, force: true }); } catch (e) {}
}
// wanted() = the user's switch
function watch(wanted, onChange) {
  tell = onChange;
  const ask = () => { if (wanted() && !U.ver) check(false); };
  setTimeout(ask, 15 * 1000); setInterval(ask, 6 * 3600 * 1000); setTimeout(clean, 60 * 1000);
}
module.exports = { U, check, install, page, watch };
