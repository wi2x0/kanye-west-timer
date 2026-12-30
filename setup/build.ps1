# Builds KanyeWestTimerSetup.exe from app\, package.json and setup\Setup.cs with the C# compiler that is part of Windows.
#   powershell -ExecutionPolicy Bypass -File setup\build.ps1 [-Out file] [-Define NAME]
param([string]$Out, [string]$Define)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot; if (-not $Out) { $Out = Join-Path $root 'KanyeWestTimerSetup.exe' }
$ver = (Get-Content "$root\package.json" -Raw | ConvertFrom-Json).version
$tmp = Join-Path ([IO.Path]::GetTempPath()) ('kwt-setup-' + [guid]::NewGuid().ToString('N')); New-Item -ItemType Directory $tmp | Out-Null
try {
  Set-Content "$tmp\Info.cs" "[assembly: System.Reflection.AssemblyVersion(`"$ver.0`")] static class Info { public const string Version = `"$ver`"; }" -Encoding utf8
  # asInvoker: never asks for administrator rights
  Set-Content "$tmp\app.manifest" '<?xml version="1.0" encoding="utf-8"?><assembly manifestVersion="1.0" xmlns="urn:schemas-microsoft-com:asm.v1"><assemblyIdentity version="1.0.0.0" name="KanyeWestTimerSetup"/><trustInfo xmlns="urn:schemas-microsoft-com:asm.v2"><security><requestedPrivileges xmlns="urn:schemas-microsoft-com:asm.v3"><requestedExecutionLevel level="asInvoker" uiAccess="false"/></requestedPrivileges></security></trustInfo><compatibility xmlns="urn:schemas-microsoft-com:compatibility.v1"><application><supportedOS Id="{8e0f7a12-bfb3-4fe8-b9a5-48fd50a15a9a}"/></application></compatibility><application xmlns="urn:schemas-microsoft-com:asm.v3"><windowsSettings><dpiAware xmlns="http://schemas.microsoft.com/SMI/2005/WindowsSettings">true</dpiAware></windowsSettings></application></assembly>' -Encoding utf8
  # the icon, from app\icon.png
  Add-Type -AssemblyName System.Drawing
  $src = [Drawing.Image]::FromFile("$root\app\icon.png"); $pics = @()
  foreach ($s in 16, 32, 48, 256) {
    $b = New-Object Drawing.Bitmap $s, $s; $g = [Drawing.Graphics]::FromImage($b); $g.InterpolationMode = 'HighQualityBicubic'; $g.PixelOffsetMode = 'HighQuality'; $g.DrawImage($src, 0, 0, $s, $s); $g.Dispose()
    $m = New-Object IO.MemoryStream; $b.Save($m, [Drawing.Imaging.ImageFormat]::Png); $pics += , @($s, $m.ToArray()); $b.Dispose()
  }
  $src.Dispose(); $o = New-Object IO.MemoryStream; $w = New-Object IO.BinaryWriter $o; $w.Write([uint16]0); $w.Write([uint16]1); $w.Write([uint16]$pics.Count); $at = 6 + 16 * $pics.Count
  foreach ($p in $pics) { $w.Write([byte]($p[0] % 256)); $w.Write([byte]($p[0] % 256)); $w.Write([uint16]0); $w.Write([uint16]1); $w.Write([uint16]32); $w.Write([uint32]$p[1].Length); $w.Write([uint32]$at); $at += $p[1].Length }
  foreach ($p in $pics) { $w.Write([byte[]]$p[1]) }; [IO.File]::WriteAllBytes("$tmp\app.ico", $o.ToArray())
  # the app's files, each one inside the exe under its own path
  $res = @(Get-ChildItem "$root\app" -Recurse -File | ForEach-Object { '/resource:"' + $_.FullName + '","files/resources/app/app/' + $_.FullName.Substring("$root\app\".Length).Replace('\', '/') + '"' })
  $res += '/resource:"' + "$root\package.json" + '","files/resources/app/package.json"'; $res += '/resource:"' + "$PSScriptRoot\READ ME FIRST.txt" + '","files/READ ME FIRST.txt"'
  $rsp = @('/nologo', '/target:winexe', '/optimize+', '/platform:anycpu', "/out:`"$Out`"", "/win32icon:`"$tmp\app.ico`"", "/win32manifest:`"$tmp\app.manifest`"",
    '/r:System.dll', '/r:System.Core.dll', '/r:System.Drawing.dll', '/r:System.Windows.Forms.dll', '/r:System.IO.Compression.dll', '/r:System.IO.Compression.FileSystem.dll')
  if ($Define) { $rsp += "/define:$Define" }
  Set-Content "$tmp\build.rsp" ($rsp + $res + "`"$PSScriptRoot\Setup.cs`"" + "`"$tmp\Info.cs`"") -Encoding utf8
  & "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe" '/noconfig' "@$tmp\build.rsp"; if ($LASTEXITCODE) { throw 'the compiler reported an error' }
  "built $Out, version $ver, $([math]::Round((Get-Item $Out).Length / 1KB)) KB, $($res.Count) files inside"
} finally { Remove-Item $tmp -Recurse -Force -Confirm:$false }
