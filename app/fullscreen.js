// Tells when something is full screen (video, slideshow, game) on the same monitor as a window.
// Electron can't see other apps' windows, so a small hidden PowerShell helper asks Windows once a second
// and prints 1 or 0 when the answer changes. It only looks at window sizes, never at what is in them.
const { spawn } = require('child_process');

const SCRIPT = `
$ErrorActionPreference = 'Stop'
Add-Type -TypeDefinition @'
using System; using System.Text; using System.Runtime.InteropServices;
public static class FsWatch {
  [StructLayout(LayoutKind.Sequential)] public struct RECT { public int L, T, R, B; }
  [StructLayout(LayoutKind.Sequential)] public struct MI { public int Size; public RECT Mon; public RECT Work; public int Flags; }
  delegate bool Cb(IntPtr h, IntPtr p);
  [DllImport("user32.dll")] static extern bool EnumWindows(Cb cb, IntPtr p);
  [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] static extern bool IsIconic(IntPtr h);
  [DllImport("user32.dll")] static extern bool IsZoomed(IntPtr h);
  [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr h, out RECT r);
  [DllImport("user32.dll")] static extern IntPtr MonitorFromWindow(IntPtr h, int f);
  [DllImport("user32.dll")] static extern bool GetMonitorInfo(IntPtr m, ref MI i);
  [DllImport("user32.dll")] static extern int GetWindowLong(IntPtr h, int i);
  [DllImport("user32.dll")] static extern int GetWindowTextLength(IntPtr h);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetClassName(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
  [DllImport("user32.dll")] static extern IntPtr SetThreadDpiAwarenessContext(IntPtr c);
  [DllImport("dwmapi.dll")] static extern int DwmGetWindowAttribute(IntPtr h, int a, out int v, int s);
  // the top real window on that monitor: does it cover all of it?
  public static bool Check(long win, uint ownPid) {
    try { SetThreadDpiAwarenessContext((IntPtr)(-4)); } catch {}
    IntPtr mon = MonitorFromWindow((IntPtr)win, 2);
    MI mi = new MI(); mi.Size = Marshal.SizeOf(typeof(MI)); GetMonitorInfo(mon, ref mi);
    bool full = false;
    EnumWindows((h, p) => {
      if (!IsWindowVisible(h) || IsIconic(h) || GetWindowTextLength(h) == 0) return true;
      if ((GetWindowLong(h, -20) & 0x080000A0) != 0) return true; // overlays: transparent, tool window, no-activate
      uint pid; GetWindowThreadProcessId(h, out pid); if (pid == ownPid) return true;
      if (MonitorFromWindow(h, 2) != mon) return true;
      int cloaked = 0; DwmGetWindowAttribute(h, 14, out cloaked, 4); if (cloaked != 0) return true;
      StringBuilder c = new StringBuilder(80); GetClassName(h, c, 80); string cls = c.ToString();
      if (cls == "Progman" || cls == "WorkerW" || cls == "Shell_TrayWnd" || cls == "Shell_SecondaryTrayWnd") return true;
      RECT r; GetWindowRect(h, out r);
      if (r.R - r.L < 2 || r.B - r.T < 2) return true;
      // A maximized window also covers the monitor when the taskbar auto-hides, but it keeps its resizable frame.
      bool framed = IsZoomed(h) && (GetWindowLong(h, -16) & 0x00040000) != 0;
      full = !framed && Math.Abs(r.L - mi.Mon.L) < 2 && Math.Abs(r.T - mi.Mon.T) < 2 && Math.Abs(r.R - mi.Mon.R) < 2 && Math.Abs(r.B - mi.Mon.B) < 2;
      return false;
    }, IntPtr.Zero);
    return full;
  }
}
'@
$last = $null
while (Get-Process -Id __PID__ -ErrorAction SilentlyContinue) {
  $now = [FsWatch]::Check(__HWND__, __PID__)
  if ($now -ne $last) { [Console]::Out.WriteLine([int]$now); [Console]::Out.Flush(); $last = $now }
  Start-Sleep -Milliseconds 1000
}
`;

module.exports = function watchFullscreen(win, onChange) {
  if (process.platform !== 'win32') return () => {};
  const buf = win.getNativeWindowHandle();
  const hwnd = buf.length === 8 ? buf.readBigUInt64LE() : BigInt(buf.readUInt32LE());
  const script = SCRIPT.replaceAll('__PID__', String(process.pid)).replaceAll('__HWND__', String(hwnd));
  let child = null, stopped = false;
  const gone = () => { if (!stopped) { stopped = true; onChange(false); } }; // never leave him hidden if the helper dies
  try {
    child = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', script], { windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] });
    child.stdout.on('data', (d) => { const v = String(d).trim().split(/\s+/).pop(); if (!stopped && (v === '0' || v === '1')) onChange(v === '1'); });
    child.on('error', gone); child.on('exit', gone);
  } catch (e) { gone(); }
  return () => { stopped = true; try { child.kill(); } catch (e) {} };
};
