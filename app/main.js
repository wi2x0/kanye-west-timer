// Kanye West Timer: a pixel desktop buddy that sits on your screen and runs your study breaks.
const { app, BrowserWindow, ipcMain, screen, Tray, Menu, Notification, nativeImage, powerMonitor, globalShortcut, clipboard } = require('electron');
const path = require('path');
const fs = require('fs');
const { OUT, PEOPLE } = require('./people.js');
const watchFullscreen = require('./fullscreen.js');
const update = require('./update.js');

// ---------- keep everything inside the app's own folder ----------
function pickDataDir() {
  let base = __dirname;
  if (app.isPackaged) {
    base = process.platform === 'darwin'
      ? path.resolve(process.execPath, '../../../..') // folder that holds the .app
      : path.dirname(process.execPath);
  }
  const dir = path.join(base, 'data');
  try {
    fs.mkdirSync(dir, { recursive: true });
    fs.accessSync(dir, fs.constants.W_OK);
    return dir;
  } catch (e) {
    const fallback = path.join(app.getPath('appData'), 'Kanye West Timer');
    fs.mkdirSync(fallback, { recursive: true });
    return fallback;
  }
}
const DATA_DIR = pickDataDir();
app.setPath('userData', path.join(DATA_DIR, 'cache'));
const STATE_FILE = path.join(DATA_DIR, 'state.json');
const BACKUP_FILE = path.join(DATA_DIR, 'state.backup.json'); // last good copy, refreshed at every start

const primary = app.requestSingleInstanceLock();
if (!primary) app.quit();

// ---------- state ----------
const DEFAULT_RULES = [
  { n: 'Water break', e: 30, l: 5, c: '#3aa0ff', k: 'water', o: 'dropout', sub: 'Stand up and drink some water' },
  { n: 'Coffee break', e: 60, l: 15, c: '#b8723f', k: 'coffee', o: 'tux', sub: 'Go make yourself a coffee' },
  { n: 'Reels break', e: 120, l: 30, c: '#ff4fa3', k: 'reels', o: 'grad', sub: 'Scroll guilt-free' },
  { n: 'Meal break', e: 240, l: 60, c: '#3fbf6a', k: 'meal', o: 'donda', sub: 'Go eat a real meal' }
];
const ymd = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const today = () => ymd(new Date());
const dayBefore = (s) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() - 1); return ymd(d); };

let S = {
  date: today(), work: 0, mode: 'focus', left: 0, rule: null,
  paused: false, sound: true, rapFit: 'dropout',
  rules: JSON.parse(JSON.stringify(DEFAULT_RULES)), preset: 'Ye ladder',
  streak: 0, lastStreakDate: null, history: {}, pos: null,
  // added in v2
  seq: 0,                      // id counter for the lists below
  reading: false,              // reading mode: no auto-pause until the next break
  snooze: null,                // { rule, left, at }: a postponed break, back when work reaches `at`
  subjects: [], subject: null, // [{ id, n, c }], name of the chosen one
  subLog: {},                  // { date: { subject name: seconds } }
  exams: [],                   // [{ id, n, d: 'YYYY-MM-DD' }]
  goal: 240, goalHit: null,    // minutes a day (0 = off), date it was last reached
  tasks: [],                   // [{ id, t, done }]
  notes: [],                   // [{ id, t, at, sub }]
  lines: [], onlyMine: false,  // the user's own speech bubble lines
  unlocked: [], bestStreak: 0,
  sizes: {},                   // { display id: scale }
  offScenes: [],               // ids of scenes.js scenes the user switched off
  hideFs: true, keys: true,
  who: 'ye',                   // the avatar on the screen: a key of PEOPLE
  updates: true, ver: null     // ask GitHub for new versions, the version that ran last
};
for (const f of [STATE_FILE, BACKUP_FILE]) {
  if (!fs.existsSync(f)) continue;
  try {
    S = Object.assign(S, JSON.parse(fs.readFileSync(f, 'utf8')));
    if (f === STATE_FILE && primary) fs.copyFileSync(STATE_FILE, BACKUP_FILE);
    break;
  } catch (e) {}
}
S.mode = 'focus'; S.rule = null; S.left = 0; // never resume mid-break after a restart
S.reading = false; S.snooze = null;
{ // except right after an update: then he goes on where he was
  const z = S.resume, gone = z ? (Date.now() - z.at) / 1000 : 0; delete S.resume;
  if (z && gone >= 0 && gone < 600 && S.date === today()) {
    S.reading = z.reading; S.snooze = z.snooze;
    if (z.rule && z.left > gone) { S.mode = 'break'; S.rule = z.rule; S.left = z.left - gone; }
  }
}
S.bestStreak = Math.max(S.bestStreak, S.streak);
delete S.walking; // walking was removed
for (const r of S.rules) if (!Object.hasOwn(OUT, r.o)) r.o = 'dropout'; // an outfit that no longer exists
if (!Object.hasOwn(PEOPLE, S.who)) S.who = 'ye';
const avatar = () => PEOPLE[S.who].name;

let rev = 0; // goes up when a list changes, so the panel knows when to redraw
function rollDay() {
  const t = today();
  if (S.date !== t) {
    S.history[S.date] = Math.round(S.work); S.date = t; S.work = 0; S.mode = 'focus'; S.rule = null;
    S.snooze = null; S.reading = false; S.tasks = S.tasks.filter(x => !x.done); rev++;
  }
  if (S.lastStreakDate && S.lastStreakDate !== t && S.lastStreakDate !== dayBefore(t)) S.streak = 0;
}
rollDay();
let dirty = false;
function save() {
  const txt = JSON.stringify(S, null, 1), tmp = STATE_FILE + '.tmp';
  try { fs.writeFileSync(tmp, txt); fs.renameSync(tmp, STATE_FILE); dirty = false; } // never leaves a half-written file
  catch (e) { try { fs.writeFileSync(STATE_FILE, txt); dirty = false; } catch (e2) {} } // OneDrive can block the rename
}

// ---------- schedule ----------
const SNOOZE = 5 * 60;
const valid = () => S.rules.filter(r => r.e > 0 && r.l > 0);
function nextAt(w) { const v = valid(); if (!v.length) return Infinity; return Math.min(...v.map(r => (Math.floor(w / (r.e * 60) + 1e-9) + 1) * r.e * 60)); }
function ruleAt(t) { return valid().filter(r => Math.abs(t / (r.e * 60) - Math.round(t / (r.e * 60))) < 1e-6).sort((a, b) => b.e - a.e)[0]; }
// the next break to come: a scheduled one, or a snoozed one if it is due first
function upcoming() {
  const at = nextAt(S.work), rule = ruleAt(at) || null, z = S.snooze;
  if (z && (z.at < at || (z.at === at && rule && z.rule.l > rule.l))) return { at: z.at, rule: z.rule, left: z.left, snoozed: true };
  return { at, rule, snoozed: false };
}

function notify(title, body) {
  try { if (Notification.isSupported()) new Notification({ title, body, silent: true }).show(); } catch (e) {}
}
let grumpyUntil = 0, asked = false; // asked = started by the user, so ending it early is fine
const grump = () => { if (!asked) grumpyUntil = Date.now() + 60 * 1000; }; // annoyed for one minute
function startBreak(r, left, byUser) {
  asked = !!byUser; grumpyUntil = 0; // taking a break cheers him up
  S.mode = 'break'; S.rule = JSON.parse(JSON.stringify(r)); S.left = left || r.l * 60; dirty = true;
  S.snooze = null; S.reading = false;
  notify(r.n + ' · ' + Math.ceil(S.left / 60) + ' min', r.sub || 'Take a break, you earned it.');
  send('sfx', 'start'); send('say', r.n.toUpperCase() + '!');
}
function endBreak(early) {
  const skipped = early && !asked && S.rule && S.left > S.rule.l * 30; // more than half of it was left
  S.mode = 'focus'; S.rule = null; S.left = 0; dirty = true;
  if (skipped) grump();
  if (!early) notify('Break is over', 'Back to work. Lock in.');
  send('sfx', 'end'); send('say', skipped ? 'ALREADY? FINE.' : 'BACK TO WORK');
}
function snoozeBreak() {
  if (S.mode !== 'break') { send('say', 'NO BREAK RIGHT NOW'); return; }
  S.snooze = { rule: S.rule, left: S.left, at: S.work + SNOOZE };
  S.mode = 'focus'; S.rule = null; S.left = 0; dirty = true;
  grump(); send('say', 'OK. 5 MORE MINUTES');
}
function togglePause() { S.paused = !S.paused; dirty = true; send('say', S.paused ? 'PAUSED' : 'LOCK IN.'); }
function toggleReading() { S.reading = !S.reading; if (S.reading) S.paused = false; dirty = true; send('say', S.reading ? 'READING MODE' : 'READING MODE OFF'); }
function toggleBreak() {
  if (S.mode === 'break') { endBreak(true); return; }
  const u = upcoming(); if (u.rule) startBreak(u.rule, u.left, true);
}

// ---------- taking minutes off (a call came and the clock kept running): only ever backwards ----------
let undo = null;      // what was taken off in the last minute, so a wrong press can be put back
let offerUntil = 0;   // just back after an auto-pause: his window offers to take the uncounted-for minutes off
const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);
function timeBack(min) {
  const cut = Math.min(S.work, Math.min(1440, +min) * 60);
  offerUntil = 0;
  if (!(cut >= 1)) { if (+min > 0) send('say', 'NOTHING TO TAKE OFF'); return; }
  const u = undo && Date.now() < undo.until && undo.date === S.date ? undo
    : { date: S.date, from: S.work, cut: 0, log: {}, streak: S.streak, last: S.lastStreakDate, goal: S.goalHit, snooze: S.snooze };
  S.work -= cut; u.cut += cut; u.until = Date.now() + 60 * 1000; undo = u;
  // the subjects: first the one he is studying, then the biggest, so together they never pass the day's total
  const log = S.subLog[S.date] || {};
  const take = (n, s) => { const c = Math.min(log[n] || 0, s); if (c > 0) { log[n] -= c; u.log[n] = (u.log[n] || 0) + c; } };
  if (S.subject) take(S.subject, cut);
  for (const n of Object.keys(log).sort((a, b) => log[b] - log[a])) take(n, sum(log) - S.work);
  // things those minutes had earned
  if (S.lastStreakDate === S.date && S.work < 1800) { S.streak = Math.max(0, S.streak - 1); S.lastStreakDate = S.streak ? dayBefore(S.date) : null; }
  if (S.goalHit === S.date && S.work < S.goal * 60) S.goalHit = null;
  if (S.snooze && S.work < S.snooze.at - SNOOZE) S.snooze = null; // that break comes back by itself
  if (S.mode === 'break') asked = true; // a break he is on keeps going, and he may end it early
  dirty = true; send('say', Math.round(cut / 60) ? Math.round(cut / 60) + ' MIN TAKEN OFF' : 'BACK TO ZERO');
}
function timeUndo() {
  const u = undo; undo = null;
  if (!u || Date.now() > u.until || u.date !== S.date) return;
  S.work += u.cut;
  if (S.mode === 'focus') S.work = Math.min(S.work, nextAt(u.from) - 0.01); // never jumps over a break that was still to come
  const log = S.subLog[S.date] = S.subLog[S.date] || {};
  for (const [n, s] of Object.entries(u.log)) log[n] = (log[n] || 0) + s;
  S.streak = u.streak; S.lastStreakDate = u.last; S.goalHit = u.goal;
  if (u.snooze && !S.snooze && S.mode === 'focus' && u.snooze.at > S.work) S.snooze = u.snooze;
  dirty = true; send('say', 'PUT BACK');
}

// ---------- unlocks & mood ----------
const totalWork = () => Object.values(S.history).reduce((a, b) => a + (b || 0), 0) + S.work;
function checkUnlocks() {
  const hours = totalWork() / 3600;
  for (const [k, o] of Object.entries(OUT)) {
    if (!o.u || S.unlocked.includes(k)) continue;
    if ((o.u.t === 'hours' ? hours : S.bestStreak) < o.u.n) continue;
    S.unlocked.push(k); rev++; dirty = true;
    notify('New outfit unlocked: ' + o.name, 'Pick it in the panel: STYLE, under Wardrobe.');
    send('party', 'NEW OUTFIT!');
  }
}
function mood() {
  if (Date.now() < grumpyUntil) return 'annoyed';
  const h = new Date().getHours();
  if (h >= 23 || h < 5) return 'sleepy';
  return S.streak >= 5 ? 'hyped' : 'normal';
}

const IDLE_LIMIT = 15 * 60; // seconds without mouse/keyboard before auto-pause (long enough to read or write notes)
let idleNow = false;
function tick(real) { // real = seconds since the last tick, a lot more than one if the laptop was asleep
  const dt = Math.max(0, Math.min(2, real)); // sleep never counts as studying
  rollDay();
  if (S.mode === 'focus') {
    const away = !S.reading && powerMonitor.getSystemIdleTime() >= IDLE_LIMIT;
    if (idleNow && !away && !S.paused && !S.reading) offerUntil = Date.now() + 60 * 1000; // back again: those minutes were counted before the auto-pause
    idleNow = away;
    if (S.paused || idleNow) return;
    const nx = upcoming();
    S.work += dt;
    if (S.subject) { const d = S.subLog[S.date] = S.subLog[S.date] || {}; d[S.subject] = (d[S.subject] || 0) + dt; }
    if (S.work >= 1800 && S.lastStreakDate !== S.date) {
      S.streak = S.lastStreakDate === dayBefore(S.date) ? S.streak + 1 : 1;
      S.bestStreak = Math.max(S.bestStreak, S.streak);
      S.lastStreakDate = S.date; send('say', 'STREAK DAY ' + S.streak);
    }
    if (S.goal > 0 && S.work >= S.goal * 60 && S.goalHit !== S.date) {
      S.goalHit = S.date; notify('Daily goal reached', 'That is your goal for today. Anything more is extra.');
      send('party', 'GOAL REACHED!');
    }
    if (S.work >= nx.at) { S.work = nx.at; if (nx.rule) startBreak(nx.rule, nx.left); }
  } else {
    S.left -= Math.max(0, real); // a break goes on while the laptop is asleep
    if (S.left <= 0) endBreak(false);
  }
  dirty = true;
}

// ---------- windows ----------
const BW = 220, BH = 230; // his window at size 1
let scale = 1;
const W = () => Math.round(BW * scale), H = () => Math.round(BH * scale);
let widget = null, panel = null, noteWin = null, tray = null;
const alive = (w) => w && !w.isDestroyed();
function send(ch, data) {
  for (const w of [widget, panel]) if (alive(w)) w.webContents.send(ch, data);
}
const KEYS = [
  { id: 'pause', key: 'Ctrl+Alt+P', label: 'Pause / resume', run: togglePause },
  { id: 'break', key: 'Ctrl+Alt+B', label: 'Take / end a break', run: toggleBreak },
  { id: 'snooze', key: 'Ctrl+Alt+S', label: 'Snooze the break', run: snoozeBreak },
  { id: 'reading', key: 'Ctrl+Alt+R', label: 'Reading mode', run: toggleReading },
  { id: 'note', key: 'Ctrl+Alt+N', label: 'Quick note', run: () => openNote() },
  { id: 'hide', key: 'Ctrl+Alt+H', label: 'Hide / show the avatar', run: () => toggleHidden() }
];
function bindKeys() {
  globalShortcut.unregisterAll();
  for (const k of KEYS) {
    k.ok = false;
    if (S.keys) try { k.ok = globalShortcut.register(k.key, () => { k.run(); changed(); }); } catch (e) {}
  }
}
let loginOn = false;
function snapshot() {
  const u = upcoming();
  return {
    v: 5, who: S.who, date: S.date, work: S.work, mode: S.mode, left: S.left, rule: S.rule, paused: S.paused, idle: idleNow,
    reading: S.reading, sound: S.sound, rapFit: S.rapFit, rules: S.rules, preset: S.preset,
    streak: (S.lastStreakDate === S.date || S.lastStreakDate === dayBefore(S.date)) ? S.streak : 0,
    next: u.at, nextRule: u.rule, snoozed: u.snoozed, snoozeLen: SNOOZE,
    subject: S.subject, subjects: S.subjects, exams: S.exams, goal: S.goal, goalHit: S.goalHit === S.date,
    lines: S.lines, onlyMine: S.onlyMine, mood: mood(), scale, offScenes: S.offScenes,
    offer: S.mode === 'focus' && Date.now() < offerUntil ? Math.min(Math.round(IDLE_LIMIT / 60), Math.floor(S.work / 60)) : 0,
    undo: undo && undo.date === S.date && Date.now() < undo.until ? undo.cut : 0
  };
}
function details() { // only the panel needs these
  return {
    rev, login: loginOn, dataDir: DATA_DIR, history: S.history, subLog: S.subLog, tasks: S.tasks, notes: S.notes,
    unlocked: S.unlocked, bestStreak: S.bestStreak, totalHours: totalWork() / 3600,
    updates: S.updates, up: update.U,
    hideFs: S.hideFs, hidden: userHidden, keys: S.keys, keyList: KEYS.map(k => ({ key: k.key, label: k.label, ok: !!k.ok }))
  };
}
function pushState() {
  const s = snapshot();
  if (alive(widget)) widget.webContents.send('state', s);
  if (alive(panel)) panel.webContents.send('state', { ...s, ...details() });
}
function changed() { dirty = true; buildTray(); pushState(); }

function createWidget() {
  const saved = onSomeScreen(S.pos) ? S.pos : null;
  scale = sizeFor(saved ? screen.getDisplayNearestPoint({ x: Math.round(saved.x + BW / 2), y: Math.round(saved.y + BH / 2) }) : screen.getPrimaryDisplay());
  const p = saved || homeSpot();
  pos = { x: Math.round(p.x), y: Math.round(p.y) };
  widget = new BrowserWindow({
    width: W(), height: H(), x: pos.x, y: pos.y,
    transparent: true, frame: false, resizable: false, hasShadow: false, skipTaskbar: true,
    alwaysOnTop: true, fullscreenable: false, maximizable: false, minimizable: false,
    backgroundColor: '#00000000', show: false, title: 'Kanye West Timer buddy',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), autoplayPolicy: 'no-user-gesture-required' }
  });
  widget.setAlwaysOnTop(true, 'floating');
  if (process.platform === 'darwin') widget.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  widget.setIgnoreMouseEvents(true, { forward: true });
  widget.loadFile(path.join(__dirname, 'widget.html'));
  widget.once('ready-to-show', () => { ready = true; applyVisible(); });
}

function openPanel() {
  if (alive(panel)) { panel.show(); panel.focus(); return; }
  const b = widget.getBounds();
  const d = screen.getDisplayMatching(b).workArea;
  const PW = 440, PH = Math.min(780, d.height - 20);
  let x = b.x + b.width + 8; if (x + PW > d.x + d.width) x = b.x - PW - 8;
  x = Math.max(d.x + 10, Math.min(x, d.x + d.width - PW - 10));
  const y = Math.max(d.y + 10, Math.min(b.y - 200, d.y + d.height - PH - 10));
  panel = new BrowserWindow({
    width: PW, height: PH, x, y, frame: false, resizable: true, minWidth: 380, minHeight: 420,
    backgroundColor: '#0f1418', title: 'Kanye West Timer', show: false, icon: path.join(__dirname, 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js') }
  });
  panel.loadFile(path.join(__dirname, 'panel.html'));
  panel.once('ready-to-show', () => panel.show());
}

function openNote() {
  if (alive(noteWin)) { noteWin.show(); noteWin.focus(); return; }
  const d = screen.getDisplayNearestPoint(screen.getCursorScreenPoint()).workArea;
  const NW = 420, NH = 190;
  noteWin = new BrowserWindow({
    width: NW, height: NH, x: Math.round(d.x + (d.width - NW) / 2), y: Math.round(d.y + d.height * 0.28),
    frame: false, resizable: false, maximizable: false, minimizable: false, skipTaskbar: true, alwaysOnTop: true,
    backgroundColor: '#f6ecc4', title: 'Quick note', show: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js') }
  });
  noteWin.loadFile(path.join(__dirname, 'note.html'));
  noteWin.once('ready-to-show', () => { noteWin.show(); noteWin.focus(); });
}

// ---------- hiding: by the user, or while something is full screen on his monitor ----------
let ready = false, userHidden = false, fsHidden = false, stopWatch = null;
function applyVisible() {
  if (!alive(widget) || !ready) return;
  const show = !userHidden && !(fsHidden && S.hideFs);
  if (show === widget.isVisible()) return;
  if (show) { widget.showInactive(); widget.setAlwaysOnTop(true, 'floating'); } else { stopDrag(); widget.hide(); }
}
function toggleHidden() { userHidden = !userHidden; applyVisible(); }
function watchFs() {
  if (stopWatch) { stopWatch(); stopWatch = null; }
  fsHidden = false;
  if (S.hideFs && alive(widget)) stopWatch = watchFullscreen(widget, (v) => { fsHidden = v; applyVisible(); });
  applyVisible();
}

// ---------- position, size & dragging ----------
// No walking. He stays where you drop him. Dragging is tracked here in main with the real cursor
// position (DIP, consistent across monitors with different scaling), and he can go anywhere:
// under the taskbar, half off-screen, across to another monitor.
let pos = null, drag = null, dragTimer = null;
function place(x, y) {
  if (!alive(widget)) return;
  pos = { x: Math.round(x), y: Math.round(y) };
  // setBounds with a fixed size so Windows doesn't grow/shrink him when crossing a monitor with another DPI
  const box = { x: pos.x, y: pos.y, width: W(), height: H() };
  widget.setBounds(box);
  const b = widget.getBounds();
  if (b.width !== box.width || b.height !== box.height) widget.setBounds(box);
}
const sizeFor = (d) => { const s = +S.sizes[String(d.id)]; return s >= 0.5 && s <= 2 ? s : 1; };
const hisDisplay = () => screen.getDisplayMatching({ x: pos.x, y: pos.y, width: W(), height: H() });
// each monitor remembers its own size; his feet stay in place when the size changes
function fitSize() {
  if (!alive(widget) || !pos) return;
  const s = sizeFor(hisDisplay()); if (s === scale) return;
  const cx = pos.x + W() / 2, by = pos.y + H();
  scale = s; place(cx - W() / 2, by - H());
  S.pos = { ...pos }; dirty = true; pushState();
}
function homeSpot() {
  const wa = screen.getPrimaryDisplay().workArea;
  return { x: wa.x + wa.width - W() - 60, y: wa.y + wa.height - H() - 40 };
}
// keep at least a bit of him on some screen (e.g. after unplugging the HDMI)
function onSomeScreen(p) {
  if (!p) return false;
  return screen.getAllDisplays().some(d => {
    const a = d.bounds;
    return p.x + W() - 40 > a.x && p.x + 40 < a.x + a.width && p.y + H() - 40 > a.y && p.y + 40 < a.y + a.height;
  });
}
function rescue() {
  if (!alive(widget)) return;
  const b = widget.getBounds();
  if (!onSomeScreen({ x: b.x, y: b.y })) {
    const h = homeSpot(); place(h.x, h.y);
    S.pos = { ...pos }; dirty = true;
  }
  fitSize();
}
function stopDrag() {
  if (dragTimer) { clearInterval(dragTimer); dragTimer = null; }
  if (!drag) return;
  drag = null;
  if (alive(widget)) { const b = widget.getBounds(); pos = { x: b.x, y: b.y }; }
  S.pos = { ...pos }; dirty = true;
  fitSize();
}

// ---------- ipc ----------
ipcMain.on('solid', (e, v) => { if (alive(widget) && !drag) widget.setIgnoreMouseEvents(!v, { forward: true }); });
ipcMain.on('drag-start', () => {
  if (!alive(widget)) return;
  const c = screen.getCursorScreenPoint(), b = widget.getBounds();
  drag = { ox: c.x - b.x, oy: c.y - b.y, lx: c.x, ly: c.y };
  widget.setIgnoreMouseEvents(false);
  if (dragTimer) clearInterval(dragTimer);
  dragTimer = setInterval(() => {
    if (!drag) return;
    const c = screen.getCursorScreenPoint();
    if (c.x === drag.lx && c.y === drag.ly) return;
    drag.lx = c.x; drag.ly = c.y;
    place(c.x - drag.ox, c.y - drag.oy);
  }, 16);
});
ipcMain.on('drag-end', () => stopDrag());
ipcMain.on('open-panel', () => openPanel());
ipcMain.on('close-panel', () => { if (alive(panel)) panel.close(); });
ipcMain.on('close-note', () => { if (alive(noteWin)) noteWin.close(); });
ipcMain.handle('get', () => ({ ...snapshot(), ...details() }));

const clip = (t, n) => String(t == null ? '' : t).trim().slice(0, n);
const drop = (list, id) => list.filter(x => x.id !== id);
const COLORS = ['#3aa0ff', '#ff8a3d', '#ff4fa3', '#3fbf6a', '#b58cff', '#ffcf3a', '#35c9c0', '#ff6b6b'];
const ACTS = {
  take: (a) => { const r = S.rules[a.i]; if (r) startBreak(r, 0, true); },
  'end-break': () => { if (S.mode === 'break') endBreak(true); },
  snooze: snoozeBreak,
  pause: togglePause,
  reading: toggleReading,
  sound: () => { S.sound = !S.sound; },
  rules: (a) => { S.rules = a.rules; S.preset = a.preset; },
  'time-back': (a) => timeBack(a.m),
  'time-undo': timeUndo,
  'reset-today': () => { undo = null; S.work = 0; S.mode = 'focus'; S.rule = null; S.snooze = null; S.goalHit = null; delete S.subLog[S.date]; },
  login: (a) => { app.setLoginItemSettings({ openAtLogin: !!a.on }); loginOn = app.getLoginItemSettings().openAtLogin; },
  quit: () => app.quit(),
  // subjects
  subject: (a) => { S.subject = S.subject === a.n ? null : (S.subjects.some(s => s.n === a.n) ? a.n : null); if (S.subject) send('say', S.subject.toUpperCase() + '. GO.'); },
  'subject-add': (a) => {
    const n = clip(a.n, 24); if (!n) return;
    const same = S.subjects.find(s => s.n.toLowerCase() === n.toLowerCase());
    if (!same) { const id = ++S.seq; S.subjects.push({ id, n, c: COLORS[id % COLORS.length] }); }
    S.subject = same ? same.n : n;
  },
  'subject-del': (a) => { const s = S.subjects.find(x => x.id === a.id); if (s && S.subject === s.n) S.subject = null; S.subjects = drop(S.subjects, a.id); },
  // exams, goal, tasks
  'exam-add': (a) => { const n = clip(a.n, 24); if (n && /^\d{4}-\d\d-\d\d$/.test(a.d)) S.exams.push({ id: ++S.seq, n, d: a.d }); S.exams.sort((x, y) => x.d < y.d ? -1 : 1); },
  'exam-del': (a) => { S.exams = drop(S.exams, a.id); },
  goal: (a) => { S.goal = Math.max(0, Math.min(1440, Math.round(+a.m || 0))); if (S.work < S.goal * 60) S.goalHit = null; },
  'task-add': (a) => { const t = clip(a.t, 120); if (t) S.tasks.push({ id: ++S.seq, t, done: false }); },
  'task-tick': (a) => {
    const t = S.tasks.find(x => x.id === a.id); if (!t) return;
    t.done = !t.done; if (!t.done) return;
    if (S.tasks.every(x => x.done) && S.tasks.length > 1) send('party', 'ALL DONE!');
    else send('say', ['ONE DOWN.', 'NEXT ONE.', 'EASY WORK.', 'KEEP GOING.'][Math.floor(Math.random() * 4)]);
  },
  'task-del': (a) => { S.tasks = drop(S.tasks, a.id); },
  // notes
  note: () => openNote(),
  'note-add': (a) => { const t = clip(a.t, 2000); if (t) { S.notes.unshift({ id: ++S.seq, t, at: Date.now(), sub: S.subject }); send('say', 'NOTED.'); } },
  'note-del': (a) => { S.notes = drop(S.notes, a.id); },
  'note-copy': (a) => { clipboard.writeText(S.notes.filter(n => a.id == null || n.id === a.id).map(n => n.t).join('\n\n')); },
  // style
  who: (a) => { if (!Object.hasOwn(PEOPLE, a.k) || a.k === S.who) return; S.who = a.k; if (userHidden) toggleHidden(); pushState(); send('say', PEOPLE[a.k].hi); },
  'line-add': (a) => { const t = clip(a.t, 60); if (t) { S.lines.push({ id: ++S.seq, t }); send('say', t); } },
  'line-del': (a) => { S.lines = drop(S.lines, a.id); if (!S.lines.length) S.onlyMine = false; },
  'only-mine': () => { S.onlyMine = !S.onlyMine && S.lines.length > 0; },
  size: (a) => { S.sizes[String(hisDisplay().id)] = Math.max(0.5, Math.min(2, +a.s || 1)); fitSize(); },
  dance: () => send('party', 'LETS GO!'),
  'try-fit': (a) => { if (Object.hasOwn(OUT, a.o)) send('fit', a.o); }, // he shows a picked outfit for a few seconds
  'scenes-off': (a) => { if (Array.isArray(a.list)) S.offScenes = a.list.filter(k => typeof k === 'string').slice(0, 100); },
  'scene-play': (a) => { if (userHidden) toggleHidden(); send('scene', String(a.k)); },
  // setup
  hidefs: () => { S.hideFs = !S.hideFs; watchFs(); },
  hide: toggleHidden,
  keys: () => { S.keys = !S.keys; bindKeys(); },
  'up-check': () => update.check(true),
  'up-auto': () => { S.updates = !S.updates; if (S.updates) update.check(false); },
  'up-page': update.page,
  'up-go': () => update.install(() => { S.resume = { at: Date.now(), rule: S.mode === 'break' ? S.rule : null, left: S.left, reading: S.reading, snooze: S.snooze }; })
};
let toldUp = null; // he says it once, the panel keeps showing it
function onUpdate() {
  if (update.U.ver && toldUp !== update.U.ver) { toldUp = update.U.ver; send('say', 'NEW VERSION IS HERE. CLICK ME'); }
  buildTray(); pushState();
}
ipcMain.on('act', (e, a) => {
  if (!a || !Object.hasOwn(ACTS, a.type)) return;
  ACTS[a.type](a); if (a.type !== 'note-copy') rev++; changed();
});

function buildTray() {
  if (!tray) return;
  const run = (fn) => () => { fn(); rev++; changed(); };
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Open timer', click: openPanel },
    { label: S.paused ? 'Resume' : 'Pause', click: run(togglePause) },
    { label: 'Reading mode', type: 'checkbox', checked: S.reading, click: run(toggleReading) },
    { label: 'Subject', enabled: S.subjects.length > 0, submenu: S.subjects.map(s => ({ label: s.n, type: 'checkbox', checked: s.n === S.subject, click: run(() => ACTS.subject(s)) })) },
    { label: 'Quick note', click: openNote },
    { label: 'Take minutes off', submenu: [5, 10, 15, 30, 60].map(m => ({ label: m + ' min', click: run(() => timeBack(m)) })) },
    { label: 'Avatar', submenu: Object.entries(PEOPLE).map(([k, p]) => ({ label: p.name, type: 'checkbox', checked: k === S.who, click: run(() => ACTS.who({ k })) })) },
    { type: 'separator' },
    { label: (userHidden ? 'Show ' : 'Hide ') + avatar(), click: run(toggleHidden) },
    { label: 'Bring ' + avatar() + ' here', click: run(() => { const c = screen.getCursorScreenPoint(); place(c.x - W() / 2, c.y - H() / 2); S.pos = { ...pos }; userHidden = false; applyVisible(); fitSize(); }) },
    ...(update.U.ver ? [{ label: 'Update to ' + update.U.ver, enabled: !update.U.busy, click: run(ACTS['up-go']) }] : []),
    { type: 'separator' },
    { label: 'Quit', click: () => app.quit() }
  ]));
}

if (primary) {
  app.on('second-instance', () => { userHidden = false; applyVisible(); openPanel(); });
  app.whenReady().then(() => {
    if (process.platform === 'darwin' && app.dock) app.dock.hide();
    loginOn = app.getLoginItemSettings().openAtLogin;
    createWidget();
    bindKeys();
    try {
      const img = nativeImage.createFromPath(path.join(__dirname, 'tray.png'));
      tray = new Tray(img);
      tray.setToolTip('Kanye West Timer');
      tray.on('click', openPanel);
      buildTray();
    } catch (e) {}
    watchFs();
    if (S.ver && S.ver !== app.getVersion()) setTimeout(() => send('say', 'UPDATED TO ' + app.getVersion()), 5000);
    S.ver = app.getVersion(); dirty = true;
    update.watch(() => S.updates, onUpdate);
    let last = Date.now();
    setInterval(() => {
      const now = Date.now(); const dt = (now - last) / 1000; last = now;
      const was = S.mode + S.reading + rev;
      tick(dt); pushState();
      if (was !== S.mode + S.reading + rev) buildTray();
    }, 250);
    setInterval(checkUnlocks, 5000);
    setInterval(() => { if (dirty) { S.pos = pos ? { ...pos } : S.pos; save(); } }, 5000);
    screen.on('display-removed', () => setTimeout(rescue, 500));
    screen.on('display-metrics-changed', () => { if (!drag) setTimeout(rescue, 500); });
  });
  app.on('before-quit', () => { if (pos) S.pos = { ...pos }; save(); });
  app.on('will-quit', () => { globalShortcut.unregisterAll(); if (stopWatch) stopWatch(); });
  app.on('window-all-closed', () => { /* keep running in the tray */ });
}
