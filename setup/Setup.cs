// Kanye West Timer setup: one small file that installs the timer or updates an older copy.
// The app's own files are inside this exe. The engine it runs on (Electron, about 120 MB) is only downloaded for a new
// install, from this project's own 1.0 release, and is checked against a fixed SHA-256 before anything is unpacked.
// An update never touches the "data" folder, where the study time is.
// Build it with setup\build.ps1 (uses the C# compiler that is part of Windows).
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.IO;
using System.IO.Compression;
using System.Net;
using System.Reflection;
using System.Security.Cryptography;
using System.Threading;
using System.Windows.Forms;
using Microsoft.Win32;

[assembly: AssemblyTitle("Kanye West Timer Setup")]
[assembly: AssemblyProduct("Kanye West Timer")]
[assembly: AssemblyDescription("Installs or updates the Kanye West Timer. Unofficial fan project.")]

class Problem : Exception { public Problem(string m) : base(m) { } } // something the person can read and fix

static class Core {
  public const string Name = "Kanye West Timer", Exe = "Kanye West Timer.exe", Runtime = "38.2.0";
  const string Url = "https://github.com/wi2x0/kanye-west-timer/releases/download/v1.0.0/Kanye.West.Timer.-.for.friends.zip";
#if TESTBAD
  const string Sha = "00a72f18c9d3870cd768b9a7f86c0bba68b689340f3997e7e102902d6fe93cb8";
#else
  const string Sha = "34a72f18c9d3870cd768b9a7f86c0bba68b689340f3997e7e102902d6fe93cb8";
#endif
  const long Size = 125967498;

  public static bool Has(string dir) { return File.Exists(Path.Combine(dir, Exe)) && Directory.Exists(Path.Combine(dir, @"resources\app\app")); }
  static bool SameRuntime(string dir) { try { return File.ReadAllText(Path.Combine(dir, "version")).Trim() == Runtime; } catch { return false; } }
  public static bool OnlyUpdate(string dir) { return Has(dir) && SameRuntime(dir); }

  static string RunningIn() {
    foreach (var p in Process.GetProcessesByName(Name)) try { return Path.GetDirectoryName(p.MainModule.FileName); } catch { } finally { p.Dispose(); }
    return null;
  }
  // after an update from inside the app: he closes by himself, this only waits for it
  public static void WaitUntilClosed(string dir, Func<bool> stop) { for (int i = 0; i < 150 && Running(dir) && !stop(); i++) Thread.Sleep(200); }
  static bool Running(string dir) {
    foreach (var p in Process.GetProcessesByName(Name)) try { if (Same(Path.GetDirectoryName(p.MainModule.FileName), dir)) return true; } catch { } finally { p.Dispose(); }
    return false;
  }
  static bool Same(string a, string b) { return string.Equals(Path.GetFullPath(a).TrimEnd('\\'), Path.GetFullPath(b).TrimEnd('\\'), StringComparison.OrdinalIgnoreCase); }

  // the copy that is open now, else the one that starts with Windows, else the usual place
  public static string Find() {
    var r = RunningIn(); if (r != null && Has(r)) return r;
    try {
      using (var k = Registry.CurrentUser.OpenSubKey(@"Software\Microsoft\Windows\CurrentVersion\Run"))
        if (k != null) foreach (var n in k.GetValueNames()) {
          var v = Convert.ToString(k.GetValue(n)); int i = v.IndexOf(Exe, StringComparison.OrdinalIgnoreCase);
          if (i > 0) { var d = v.Substring(0, i).Trim().Trim('"').TrimEnd('\\'); if (Has(d)) return d; }
        }
    } catch { }
    return Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Programs", Name);
  }
  // a folder with other things in it gets a folder of ours inside
  public static string Resolve(string dir) {
    dir = Path.GetFullPath(dir);
    if (Has(dir)) return dir;
    var sub = Path.Combine(dir, Name);
    if (Has(sub)) return sub;
    return Path.GetFileName(dir.TrimEnd('\\')).Equals(Name, StringComparison.OrdinalIgnoreCase) ? dir : sub;
  }

  public static void Install(string dir, Action<string, int> say, Func<bool> stop) {
    dir = Path.GetFullPath(dir);
    if (Running(dir)) throw new Problem("He is open right now. Click him, then SETUP > QUIT, and press the button again.");
    if (!OnlyUpdate(dir)) Engine(dir, say, stop);
    say("Putting the new files in place...", 100);
    AppFiles(dir);
    if (!Has(dir)) throw new Problem("Something is missing after the install. Please try again.");
  }

  static void Engine(string dir, Action<string, int> say, Func<bool> stop) {
    var tmp = dir.TrimEnd('\\') + ".download"; // next to it, so the last step is only a rename
    try {
      if (Directory.Exists(tmp)) Directory.Delete(tmp, true);
      Directory.CreateDirectory(tmp);
      if (new DriveInfo(Path.GetPathRoot(dir)).AvailableFreeSpace < 700L * 1024 * 1024) throw new Problem("There is not enough free space. He needs about 700 MB while installing.");
      var zip = Path.Combine(tmp, "engine.zip");
      Download(zip, say, stop);
      say("Unpacking...", 0);
      var full = Path.Combine(tmp, "app"); Directory.CreateDirectory(full);
      Unpack(zip, full, say, stop);
      File.Delete(zip);
      if (!Directory.Exists(dir)) { Directory.CreateDirectory(Path.GetDirectoryName(dir)); Directory.Move(full, dir); }
      else foreach (var f in Directory.GetFiles(full, "*", SearchOption.AllDirectories)) { // over what is there; "data" is never in the download
        var to = Path.Combine(dir, f.Substring(full.Length + 1)); Directory.CreateDirectory(Path.GetDirectoryName(to)); File.Copy(f, to, true);
      }
    } finally { try { if (Directory.Exists(tmp)) Directory.Delete(tmp, true); } catch { } }
  }

  static void Download(string file, Action<string, int> say, Func<bool> stop) {
    ServicePointManager.SecurityProtocol |= (SecurityProtocolType)3072; // TLS 1.2
    var q = (HttpWebRequest)WebRequest.Create(Url); q.UserAgent = "KanyeWestTimerSetup"; q.Timeout = 30000; q.ReadWriteTimeout = 30000;
    string got; long n = 0;
    using (var sha = SHA256.Create()) {
      using (var r = q.GetResponse()) using (var i = r.GetResponseStream()) using (var o = File.Create(file)) {
        var b = new byte[81920]; int k, last = -1;
        while ((k = i.Read(b, 0, b.Length)) > 0) {
          if (stop()) throw new Problem("Stopped.");
          o.Write(b, 0, k); sha.TransformBlock(b, 0, k, null, 0); n += k;
          if (n > Size) break;
          int p = (int)(n * 100 / Size); if (p != last) { last = p; say("Downloading: " + (n >> 20) + " of " + (Size >> 20) + " MB", p); }
        }
      }
      sha.TransformFinalBlock(new byte[0], 0, 0); got = BitConverter.ToString(sha.Hash).Replace("-", "").ToLowerInvariant();
    }
    if (n != Size || got != Sha) throw new Problem("The download is not complete or not the right file, so nothing was installed. Please try again.");
  }

  static void Unpack(string zip, string to, Action<string, int> say, Func<bool> stop) {
    var root = to.TrimEnd('\\') + "\\";
    using (var z = ZipFile.OpenRead(zip)) {
      int i = 0;
      foreach (var e in z.Entries) {
        if (stop()) throw new Problem("Stopped.");
        say("Unpacking...", ++i * 100 / z.Entries.Count);
        var n = e.FullName.Replace('/', '\\'); int s = n.IndexOf('\\'); if (s < 0) continue;
        n = n.Substring(s + 1); // without the top folder
        if (n.Length == 0 || n.EndsWith("\\") || n.StartsWith("data\\", StringComparison.OrdinalIgnoreCase)) continue;
        var f = Path.GetFullPath(Path.Combine(to, n)); if (!f.StartsWith(root, StringComparison.OrdinalIgnoreCase)) throw new Problem("The download is not right, so nothing was installed.");
        Directory.CreateDirectory(Path.GetDirectoryName(f)); e.ExtractToFile(f, true);
      }
    }
  }

  // the files inside this exe are named "files/relative path"
  static void AppFiles(string dir) {
    var a = Assembly.GetExecutingAssembly(); var ready = new List<string>();
    try {
      foreach (var r in a.GetManifestResourceNames()) {
        if (!r.StartsWith("files/")) continue;
        var f = Path.Combine(dir, r.Substring(6).Replace('/', '\\')); Directory.CreateDirectory(Path.GetDirectoryName(f));
        ready.Add(f); using (var i = a.GetManifestResourceStream(r)) using (var o = File.Create(f + ".new")) i.CopyTo(o);
      }
      foreach (var f in ready) if (File.Exists(f)) File.Copy(f, f + ".old", true);
      try { foreach (var f in ready) Replace(f + ".new", f); } // only when every one of them was written
      catch { foreach (var f in ready) try { if (File.Exists(f + ".old")) File.Copy(f + ".old", f, true); } catch { } throw; } // never half of each version
    } finally { foreach (var f in ready) foreach (var x in new[] { ".new", ".old" }) try { File.Delete(f + x); } catch { } }
  }

  static void Replace(string from, string to) { // a virus scanner or OneDrive can hold a file for a moment
    for (int i = 0; ; i++) try { File.Copy(from, to, true); return; } catch (IOException) { if (i == 20) throw; Thread.Sleep(150); }
  }

  public static void Shortcut(string dir) {
    var t = Type.GetTypeFromProgID("WScript.Shell"); if (t == null) return;
    var sh = Activator.CreateInstance(t); const BindingFlags call = BindingFlags.InvokeMethod, set = BindingFlags.SetProperty;
    var l = t.InvokeMember("CreateShortcut", call, null, sh, new object[] { Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory), Name + ".lnk") });
    var lt = l.GetType(); lt.InvokeMember("TargetPath", set, null, l, new object[] { Path.Combine(dir, Exe) });
    lt.InvokeMember("WorkingDirectory", set, null, l, new object[] { dir }); lt.InvokeMember("Save", call, null, l, null);
  }
  public static void Open(string dir) { Process.Start(new ProcessStartInfo(Path.Combine(dir, Exe)) { WorkingDirectory = dir, UseShellExecute = true }); }
  public static string Explain(Exception e) {
    if (e is Problem) return e.Message;
    if (e is WebException) return "The download did not work. Check the internet connection and try again.";
    if (e is UnauthorizedAccessException) return "Windows does not allow writing in this folder. Choose another one, like Documents.";
    return "It did not work: " + e.Message;
  }
}

class Window : Form {
  static readonly Color Dark = Color.FromArgb(16, 21, 24), Cream = Color.FromArgb(246, 236, 196), Ink = Color.FromArgb(17, 17, 17), Teal = Color.FromArgb(58, 134, 145), Mute = Color.FromArgb(159, 176, 185);
  readonly Label path = new Label(), status = new Label(); readonly Button go = new Button(), change = new Button(); readonly CheckBox link = new CheckBox(); readonly Panel bar = new Panel(), fill = new Panel();
  string dir; bool busy, done; readonly bool auto; volatile bool cancel;

  // auto: started by the UPDATE button in the app, so it does everything by itself and opens him again
  public Window(string d, bool a) {
    dir = d; auto = a; Text = "Kanye West Timer Setup"; Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
    AutoScaleDimensions = new SizeF(96, 96); AutoScaleMode = AutoScaleMode.Dpi; ClientSize = new Size(460, 372); BackColor = Dark; ForeColor = Color.White; Font = new Font("Segoe UI", 10);
    FormBorderStyle = FormBorderStyle.FixedSingle; MaximizeBox = false; StartPosition = FormStartPosition.CenterScreen;
    var card = new Panel { Bounds = new Rectangle(20, 20, 420, 116), BackColor = Cream }; Controls.Add(card);
    Image pic; using (var s = Assembly.GetExecutingAssembly().GetManifestResourceStream("files/resources/app/app/icon.png")) pic = new Bitmap(Image.FromStream(s));
    card.Controls.Add(new PictureBox { Bounds = new Rectangle(12, 12, 92, 92), Image = pic, SizeMode = PictureBoxSizeMode.Zoom, BackColor = Cream });
    card.Controls.Add(new Label { Bounds = new Rectangle(116, 20, 296, 36), Text = "Kanye West Timer", Font = new Font("Segoe UI", 17, FontStyle.Bold), ForeColor = Ink, UseMnemonic = false });
    card.Controls.Add(new Label { Bounds = new Rectangle(118, 60, 296, 24), Text = "Version " + Info.Version, ForeColor = Ink });
    Controls.Add(new Label { Bounds = new Rectangle(18, 152, 300, 22), Text = "Folder", ForeColor = Mute });
    path.Bounds = new Rectangle(18, 174, 320, 24); path.AutoEllipsis = true; path.UseMnemonic = false; Controls.Add(path);
    Look(change, "CHANGE", Color.FromArgb(51, 69, 79), Color.White); change.Bounds = new Rectangle(350, 164, 90, 32); change.Click += (s, e) => Pick(); Controls.Add(change);
    link.Bounds = new Rectangle(21, 206, 400, 26); link.Text = "Shortcut on the desktop"; link.Checked = true; Controls.Add(link);
    bar.Bounds = new Rectangle(20, 242, 420, 10); bar.BackColor = Color.FromArgb(51, 69, 79); fill.Bounds = new Rectangle(0, 0, 0, 10); fill.BackColor = Color.FromArgb(63, 191, 106); bar.Controls.Add(fill); bar.Visible = false; Controls.Add(bar);
    status.Bounds = new Rectangle(18, 258, 424, 44); status.ForeColor = Mute; status.UseMnemonic = false; Controls.Add(status);
    Look(go, "", Teal, Color.White); go.Font = new Font("Segoe UI", 12, FontStyle.Bold); go.Bounds = new Rectangle(20, 310, 420, 44); go.Click += (s, e) => { if (done) { try { Core.Open(dir); } catch { } Close(); } else Start(); }; Controls.Add(go); AcceptButton = go;
    FormClosing += (s, e) => { if (busy) { cancel = true; e.Cancel = true; status.Text = "Stopping..."; } };
    Refresh2();
#if TESTHIDE
    Opacity = 0; ShowInTaskbar = false;
#endif
    if (auto) { link.Checked = link.Visible = false; Shown += (s, e) => Start(); FormClosed += (s, e) => { if (!done && Core.Has(dir)) try { Core.Open(dir); } catch { } }; }
  }
  static void Look(Button b, string t, Color back, Color fore) { b.Text = t; b.BackColor = back; b.ForeColor = fore; b.FlatStyle = FlatStyle.Flat; b.FlatAppearance.BorderSize = 0; b.Cursor = Cursors.Hand; }
  void Refresh2() {
    bool up = Core.OnlyUpdate(dir); path.Text = dir; go.Text = up ? "UPDATE" : "INSTALL"; link.Checked = !up;
    status.Text = up ? "Found him here. The update takes a second, and your study time and settings stay." : "New install: downloads about 120 MB once. Already have him somewhere else? Press CHANGE and choose his folder.";
  }
  void Pick() {
    using (var f = new FolderBrowserDialog { Description = "Choose the folder. If you already have the timer, choose its folder.", ShowNewFolderButton = true })
      if (f.ShowDialog(this) == DialogResult.OK) { dir = Core.Resolve(f.SelectedPath); Refresh2(); }
  }
  void Show2(string t, int p) { try { BeginInvoke((Action)(() => { if (cancel) return; status.Text = t; fill.Width = bar.Width * p / 100; })); } catch (InvalidOperationException) { } }
  void Start() {
    busy = true; cancel = false; go.Enabled = change.Enabled = link.Enabled = false; bar.Visible = true; fill.Width = 0; status.ForeColor = Color.White; bool wantLink = link.Checked;
    new Thread(() => {
      Exception err = null; try { if (auto) { Show2("Waiting for him to close...", 0); Core.WaitUntilClosed(dir, () => cancel); } Core.Install(dir, Show2, () => cancel); if (wantLink) try { Core.Shortcut(dir); } catch { } } catch (Exception e) { err = e; }
      BeginInvoke((Action)(() => {
        busy = false; go.Enabled = true;
        if (cancel && err != null) { cancel = false; Close(); return; }
        if (err != null) { change.Enabled = link.Enabled = true; bar.Visible = false; status.ForeColor = Color.FromArgb(255, 160, 140); status.Text = Core.Explain(err); return; }
        if (auto) { done = true; try { Core.Open(dir); } catch { } Close(); return; }
        done = true; fill.Width = bar.Width; status.Text = "Done. Version " + Info.Version + " is ready."; go.Text = "OPEN HIM";
      }));
    }) { IsBackground = true }.Start();
  }
}

static class Program {
  // KanyeWestTimerSetup.exe            the window
  // KanyeWestTimerSetup.exe /update /dir "folder"   from the UPDATE button in the app
  // KanyeWestTimerSetup.exe /quiet [/dir "folder"] [/log "file"]   no window, no shortcut; exit code 0 = installed
  [STAThread] static int Main(string[] a) {
    string dir = null, log = null; bool quiet = false, auto = false;
    for (int i = 0; i < a.Length; i++) { if (a[i] == "/quiet") quiet = true; else if (a[i] == "/update") auto = true; else if (a[i] == "/dir" && i + 1 < a.Length) dir = a[++i]; else if (a[i] == "/log" && i + 1 < a.Length) log = a[++i]; }
    dir = dir == null ? Core.Find() : Core.Resolve(dir);
    if (quiet) {
      string r = "OK " + dir; int code = 0;
      try { Core.Install(dir, (t, p) => { }, () => false); } catch (Exception e) { r = "FAILED " + Core.Explain(e); code = 1; }
      if (log != null) File.WriteAllText(log, r); return code;
    }
    Application.EnableVisualStyles(); Application.SetCompatibleTextRenderingDefault(false); Application.Run(new Window(dir, auto)); return 0;
  }
}
