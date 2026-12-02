# 🍓 AI 비서 팝업 — 크롬 앱 창(주소창 없는 작은 창)으로 열고, 언제나 화면 맨 위에 붙여 둬요 (v1.0, 2026-12-02)
#   popup.ps1            팝업 열기 (이미 떠 있으면 앞으로 불러오기)
#   popup.ps1 -Install   바탕화면·시작프로그램 바로가기 만들기 (설치 폴더: %LOCALAPPDATA%\AI비서팝업)
#   popup.ps1 -Uninstall 바로가기 지우고 끄기
#   F8 = 맨 위 고정 켜기/끄기 (팝업 창을 누른 상태에서)
param([switch]$Install, [switch]$Uninstall)
$ErrorActionPreference = 'Stop'
$URL = 'https://berryst41.github.io/toy-store/AI-%EB%B9%84%EC%84%9C/'
$TITLE = 'AI berryst'                       # index.html <title>과 같아야 해요
$HOME_DIR = Join-Path $env:LOCALAPPDATA 'AI비서팝업'
$CFG_PATH = Join-Path $HOME_DIR 'config.json'
$LOG = Join-Path $HOME_DIR '기록.txt'
function Log($m) { try { New-Item -ItemType Directory -Force $HOME_DIR | Out-Null; Add-Content -Path $LOG -Value ("{0:yyyy-MM-dd HH:mm:ss} {1}" -f (Get-Date), $m) -Encoding UTF8 } catch {} }

Add-Type @"
using System; using System.Text; using System.Runtime.InteropServices;
public static class AiPop {
  public delegate bool EnumProc(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] static extern bool EnumWindows(EnumProc f, IntPtr l);
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] static extern int GetClassName(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] static extern bool IsWindow(IntPtr h);
  [DllImport("user32.dll")] static extern bool SetWindowPos(IntPtr h, IntPtr a, int x, int y, int cx, int cy, uint f);
  [DllImport("user32.dll")] static extern int GetWindowLong(IntPtr h, int i);
  [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr h);
  [DllImport("user32.dll")] static extern bool ShowWindow(IntPtr h, int c);
  [DllImport("user32.dll")] static extern bool IsIconic(IntPtr h);
  [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] static extern short GetAsyncKeyState(int k);
  static EnumProc keep;
  public static IntPtr Find(string title) {
    IntPtr found = IntPtr.Zero;
    keep = (h, l) => {
      if (!IsWindowVisible(h)) return true;
      var c = new StringBuilder(256); GetClassName(h, c, 256); if (c.ToString() != "Chrome_WidgetWin_1") return true;
      var t = new StringBuilder(512); GetWindowText(h, t, 512); if (t.ToString() == title) { found = h; return false; }
      return true; };
    EnumWindows(keep, IntPtr.Zero); return found;
  }
  public static bool Alive(IntPtr h) { return h != IntPtr.Zero && IsWindow(h); }
  public static bool IsTop(IntPtr h) { return (GetWindowLong(h, -20) & 0x8) != 0; }
  public static void Top(IntPtr h, bool on) { SetWindowPos(h, new IntPtr(on ? -1 : -2), 0, 0, 0, 0, 0x0013); }
  public static void Front(IntPtr h) { if (IsIconic(h)) ShowWindow(h, 9); SetForegroundWindow(h); }
  [DllImport("user32.dll")] static extern bool MoveWindow(IntPtr h, int x, int y, int w, int hh, bool r);
  public static void Move(IntPtr h, int x, int y, int w, int hh) { if (IsIconic(h)) ShowWindow(h, 9); ShowWindow(h, 1); MoveWindow(h, x, y, w, hh, true); }
  public struct RECT { public int L, T, R, B; }
  [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr h, out RECT r);
  public static int[] Rect(IntPtr h) { RECT r; GetWindowRect(h, out r); return new int[] { r.L, r.T, r.R - r.L, r.B - r.T }; }
  public static bool IsMin(IntPtr h) { return IsIconic(h); }
  public static bool IsFront(IntPtr h) { return GetForegroundWindow() == h; }
  public static bool F8Down() { return (GetAsyncKeyState(0x77) & 0x8000) != 0; }
}
"@

function Find-Chrome {
  foreach ($p in @("$env:ProgramFiles\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe", "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe")) { if (Test-Path $p) { return @{ exe = $p; data = "$env:LOCALAPPDATA\Google\Chrome\User Data" } } }
  return @{ exe = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"; data = "$env:LOCALAPPDATA\Microsoft\Edge\User Data" }
}
# 비서에 로그인해 둔 크롬 프로필(사람) 찾기 — Local Storage에 berryst41.github.io가 있는 프로필
function Find-Profile($data) {
  $best = $null; $bestT = [datetime]::MinValue
  foreach ($d in Get-ChildItem $data -Directory -ErrorAction SilentlyContinue | Where-Object { $_.Name -eq 'Default' -or $_.Name -like 'Profile *' }) {
    $ldb = Join-Path $d.FullName 'Local Storage\leveldb'; if (-not (Test-Path $ldb)) { continue }
    foreach ($f in Get-ChildItem $ldb -File | Where-Object { $_.Extension -in '.ldb', '.log' }) {
      try {
        $fs = [IO.File]::Open($f.FullName, 'Open', 'Read', 'ReadWrite'); $buf = New-Object byte[] $fs.Length; [void]$fs.Read($buf, 0, $buf.Length); $fs.Close()
        if ([Text.Encoding]::ASCII.GetString($buf).Contains('berryst41.github.io')) { if ($f.LastWriteTime -gt $bestT) { $best = $d.Name; $bestT = $f.LastWriteTime }; break }
      } catch {}
    }
  }
  if ($best) { $best } else { 'Default' }
}
function Get-Cfg {
  if (Test-Path $CFG_PATH) { try { return Get-Content $CFG_PATH -Raw -Encoding UTF8 | ConvertFrom-Json } catch {} }
  $c = Find-Chrome; $o = [pscustomobject]@{ exe = $c.exe; profile = (Find-Profile $c.data) }
  New-Item -ItemType Directory -Force $HOME_DIR | Out-Null; [IO.File]::WriteAllText($CFG_PATH, ($o | ConvertTo-Json)); return $o
}

$self = Join-Path $HOME_DIR 'popup.ps1'
$lnkName = 'AI 비서 팝업.lnk'
$desk = [Environment]::GetFolderPath('Desktop'); $startup = [Environment]::GetFolderPath('Startup')
if ($Uninstall) {
  Remove-Item (Join-Path $desk $lnkName), (Join-Path $startup $lnkName) -ErrorAction SilentlyContinue
  Get-CimInstance Win32_Process -Filter "name='powershell.exe'" | Where-Object { $_.CommandLine -like '*AI비서팝업*popup.ps1*' -and $_.ProcessId -ne $PID } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
  Write-Host '바로가기를 지웠어요. (열려 있는 팝업 창은 그냥 닫으면 돼요)'; return
}
if ($Install) {
  New-Item -ItemType Directory -Force $HOME_DIR | Out-Null
  $src = $MyInvocation.MyCommand.Path
  if ($src -ne $self) { Copy-Item $src $self -Force }
  $png = Join-Path (Split-Path $src) '..\icon-192.png'; $ico = Join-Path $HOME_DIR 'icon.ico'
  if (Test-Path $png) { # PNG를 그대로 품은 .ico 만들기
    $b = [IO.File]::ReadAllBytes((Resolve-Path $png)); $ms = New-Object IO.MemoryStream; $w = New-Object IO.BinaryWriter $ms
    $w.Write([uint16]0); $w.Write([uint16]1); $w.Write([uint16]1); $w.Write([byte]0); $w.Write([byte]0); $w.Write([byte]0); $w.Write([byte]0)
    $w.Write([uint16]1); $w.Write([uint16]32); $w.Write([uint32]$b.Length); $w.Write([uint32]22); $w.Write($b); $w.Flush(); [IO.File]::WriteAllBytes($ico, $ms.ToArray())
  }
  Remove-Item $CFG_PATH -ErrorAction SilentlyContinue; $c = Get-Cfg
  $sh = New-Object -ComObject WScript.Shell
  foreach ($dir in $desk, $startup) {
    $l = $sh.CreateShortcut((Join-Path $dir $lnkName))
    $l.TargetPath = "$env:SystemRoot\System32\conhost.exe"
    $l.Arguments = "--headless powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$self`""
    $l.WorkingDirectory = $HOME_DIR; $l.Description = 'AI 비서를 언제나 맨 위에 뜨는 작은 창으로 열어요'
    if (Test-Path $ico) { $l.IconLocation = $ico }
    $l.Save()
  }
  Write-Host "설치했어요. 크롬 프로필: $($c.profile)  /  바탕화면·시작프로그램에 'AI 비서 팝업' 바로가기"; return
}

# ---- 팝업 열기 ----
$mx = New-Object Threading.Mutex($false, 'Local\AiSecretaryPopup')
$h = [AiPop]::Find($TITLE)
if (-not $mx.WaitOne(0)) { if ([AiPop]::Alive($h)) { [AiPop]::Front($h) }; return }   # 이미 지키는 중 → 앞으로만
$cfg = Get-Cfg
if (-not [AiPop]::Alive($h)) {
  Start-Process -FilePath $cfg.exe -ArgumentList @("--profile-directory=`"$($cfg.profile)`"", "--app=$URL")
  for ($i = 0; $i -lt 60 -and -not [AiPop]::Alive($h); $i++) { Start-Sleep -Milliseconds 500; $h = [AiPop]::Find($TITLE) }
  if (-not [AiPop]::Alive($h)) { Log "창을 못 찾았어요 (크롬: $($cfg.exe), 프로필: $($cfg.profile))"; return }
}
[AiPop]::Top($h, $true); [AiPop]::Front($h)
for ($i = 0; $i -lt 10; $i++) { Start-Sleep -Milliseconds 500; if ([AiPop]::IsMin($h)) { [AiPop]::Front($h) } } # 작게 접힌 채로 뜨면 펴기
# 자리·크기: 지난번 자리(config.json rect), 처음이면 오른쪽 위 — 쿨메신저 비서 창이 있으면 그 왼쪽 (크롬은 앱 창 자리를 기억 못 해서 여기서 기억해요)
Add-Type -AssemblyName System.Windows.Forms; $vs = [Windows.Forms.SystemInformation]::VirtualScreen
$rc = @($cfg.rect)
if ($rc.Count -ne 4 -or $rc[0] -lt $vs.Left - 50 -or $rc[0] + 100 -gt $vs.Right -or $rc[1] -lt $vs.Top - 20 -or $rc[1] + 60 -gt $vs.Bottom) {
  $wa = [Windows.Forms.Screen]::PrimaryScreen.WorkingArea; $x = $wa.Right - 450
  try { $ui = Get-Content "$env:LOCALAPPDATA\CoolAI\ui.json" -Raw | ConvertFrom-Json; if ($ui.x -gt $wa.Left + 500 -and $ui.x -le $wa.Right) { $x = [Math]::Min($x, $ui.x - 440) } } catch {}
  $rc = @($x, ($wa.Top + 20), 430, [Math]::Min(860, $wa.Height - 40))
}
[AiPop]::Front($h); [AiPop]::Move($h, $rc[0], $rc[1], $rc[2], $rc[3])
function Save-Rect($r) { $cfg | Add-Member -NotePropertyName rect -NotePropertyValue $r -Force; [IO.File]::WriteAllText($CFG_PATH, ($cfg | ConvertTo-Json)) }
Log '팝업 열고 맨 위로 고정'
# 창이 있는 동안 맨 위 고정을 지켜요 (F8 = 고정 켜기/끄기). 창을 닫으면 이 프로그램도 끝나요
$pin = $true; $gone = 0; $was = $false; $last = ($rc -join ','); $tick = 0
while ($true) {
  Start-Sleep -Milliseconds 150
  if (-not [AiPop]::Alive($h)) { $h = [AiPop]::Find($TITLE); if (-not [AiPop]::Alive($h)) { if (++$gone -ge 20) { break }; continue } }
  $gone = 0
  if ((++$tick % 10) -eq 0 -and -not [AiPop]::IsMin($h)) { $r = [AiPop]::Rect($h); $k = $r -join ','; if ($k -ne $last -and $r[2] -gt 150 -and $r[3] -gt 150) { $last = $k; Save-Rect $r } } # 옮기거나 크기를 바꾸면 기억
  $down = [AiPop]::F8Down(); $hit = $down -and -not $was; $was = $down
  if ($hit -and [AiPop]::IsFront($h)) { $pin = -not $pin; [AiPop]::Top($h, $pin); Log "F8 맨 위 고정: $pin" }
  elseif ($pin -and -not [AiPop]::IsTop($h)) { [AiPop]::Top($h, $true) }
}
Log '팝업을 닫아서 끝'
