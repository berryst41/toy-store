# 🍓 AI 딸기 팝업 — 크롬 앱 창(주소창 없는 작은 창)으로 열고, 모드 3가지로 써요 (v1.3.0, 2026-12-17)
#   v1.3.0: 여는 앱을 AI 비서 → AI 딸기로 바꿈(합치기 H7). 설치 폴더·창 자리·모드 기억은 그대로 써요.
#   모드: 🖥️ 전체화면(창 최대화, 맨 위 고정 끔) · 💬 팝업(작은 창, 언제나 맨 위) · 🍓 플로팅(작은 딸기 동그라미만 맨 위)
#   모드 바꾸기: 창 위쪽 단추 그대로 — [□ 최대화]=전체화면, [❐ 이전 크기]=팝업, [_ 최소화]=플로팅
#               딸기 동그라미 누르기=팝업, 딸기 오른쪽 클릭=메뉴(팝업·전체화면·끝내기), 끌면 옮기기
#   popup.ps1            팝업 열기 (이미 켜져 있으면 팝업으로 불러오기)
#   popup.ps1 -Install   바탕화면·시작프로그램 바로가기 만들기 (설치 폴더: %LOCALAPPDATA%\AI비서팝업)
#   popup.ps1 -Uninstall 바로가기 지우고 끄기
#   F8 = 맨 위 고정 켜기/끄기 (팝업 모드에서 팝업 창을 누른 상태로)
param([switch]$Install, [switch]$Uninstall)
$ErrorActionPreference = 'Stop'
$URL = 'https://berryst41.github.io/toy-store/AI%EB%94%B8%EA%B8%B0/'
$TITLE = 'AI 딸기'                          # AI딸기/index.html <title>과 같아야 해요
$HOME_DIR = Join-Path $env:LOCALAPPDATA 'AI비서팝업'
$CFG_PATH = Join-Path $HOME_DIR 'config.json'
$LOG = Join-Path $HOME_DIR '기록.txt'
$BUB_SIZE = 52                                 # 플로팅 딸기 동그라미 크기(픽셀)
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
  [DllImport("user32.dll")] static extern bool IsZoomed(IntPtr h);
  [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] static extern short GetAsyncKeyState(int k);
  [DllImport("user32.dll")] static extern bool PostMessage(IntPtr h, uint m, IntPtr w, IntPtr l);
  static EnumProc keep;
  // 크롬 앱 창 찾기: 이름표(클래스) Chrome_WidgetWin_1 + 제목이 정확히 title. hidden=true면 숨긴 창(플로팅 중)도 찾아요
  public static IntPtr Find(string title, bool hidden) {
    IntPtr found = IntPtr.Zero;
    keep = (h, l) => {
      if (!hidden && !IsWindowVisible(h)) return true;
      var c = new StringBuilder(256); GetClassName(h, c, 256); if (c.ToString() != "Chrome_WidgetWin_1") return true;
      var t = new StringBuilder(512); GetWindowText(h, t, 512); if (t.ToString() == title) { found = h; return false; }
      return true; };
    EnumWindows(keep, IntPtr.Zero); return found;
  }
  public static bool Alive(IntPtr h) { return h != IntPtr.Zero && IsWindow(h); }
  public static bool Visible(IntPtr h) { return IsWindowVisible(h); }
  public static bool IsTop(IntPtr h) { return (GetWindowLong(h, -20) & 0x8) != 0; }
  public static void Top(IntPtr h, bool on) { SetWindowPos(h, new IntPtr(on ? -1 : -2), 0, 0, 0, 0, 0x0013); }
  public static void Front(IntPtr h) { if (IsIconic(h)) ShowWindow(h, 9); SetForegroundWindow(h); }
  public static void Show(IntPtr h, int c) { ShowWindow(h, c); }      // 0=숨기기, 3=최대화, 9=원래 크기로
  public static void Close(IntPtr h) { PostMessage(h, 0x10, IntPtr.Zero, IntPtr.Zero); }  // WM_CLOSE
  [DllImport("user32.dll")] static extern bool MoveWindow(IntPtr h, int x, int y, int w, int hh, bool r);
  public static void Move(IntPtr h, int x, int y, int w, int hh) { if (IsIconic(h)) ShowWindow(h, 9); ShowWindow(h, 1); MoveWindow(h, x, y, w, hh, true); }
  public struct RECT { public int L, T, R, B; }
  [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr h, out RECT r);
  public static int[] Rect(IntPtr h) { RECT r; GetWindowRect(h, out r); return new int[] { r.L, r.T, r.R - r.L, r.B - r.T }; }
  public static bool IsMin(IntPtr h) { return IsIconic(h); }
  public static bool IsMax(IntPtr h) { return IsZoomed(h); }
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
# 켜져 있는 팝업 지킴이에게 "끝내요" 신호를 보내고(숨긴 크롬 창을 다시 보이게 하고 끝남), 그래도 남아 있으면 끄기
function Stop-Running {
  try { $q = New-Object Threading.EventWaitHandle($false, [Threading.EventResetMode]::AutoReset, 'Local\AiSecretaryPopupQuit'); [void]$q.Set(); Start-Sleep -Milliseconds 1200 } catch {}
  Get-CimInstance Win32_Process -Filter "name='powershell.exe'" | Where-Object { $_.CommandLine -like '*AI비서팝업*popup.ps1*' -and $_.ProcessId -ne $PID } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
}

$self = Join-Path $HOME_DIR 'popup.ps1'
$lnkName = 'AI 딸기 팝업.lnk'
$oldLnk = 'AI 비서 팝업.lnk'                 # v1.2.x 바로가기 — 설치·지우기 때 같이 지워요
$desk = [Environment]::GetFolderPath('Desktop'); $startup = [Environment]::GetFolderPath('Startup')
$runArgs = "--headless powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$self`""
if ($Uninstall) {
  Remove-Item (Join-Path $desk $lnkName), (Join-Path $startup $lnkName), (Join-Path $desk $oldLnk), (Join-Path $startup $oldLnk) -ErrorAction SilentlyContinue
  Stop-Running
  Write-Host '바로가기를 지웠어요. (열려 있는 팝업 창은 그냥 닫으면 돼요)'; return
}
if ($Install) {
  Stop-Running   # 예전 버전이 켜져 있으면 끄고 새 버전으로 바꿔요
  Remove-Item (Join-Path $desk $oldLnk), (Join-Path $startup $oldLnk) -ErrorAction SilentlyContinue   # 옛 'AI 비서 팝업' 바로가기 치우기
  New-Item -ItemType Directory -Force $HOME_DIR | Out-Null
  $src = $MyInvocation.MyCommand.Path
  if ($src -ne $self) { Copy-Item $src $self -Force }
  $png = Join-Path (Split-Path $src) '..\..\AI딸기\icon-192.png'                         # 딸기 아이콘 (toy-store 폴더 그대로 받았을 때)
  if (-not (Test-Path $png)) { $png = Join-Path (Split-Path $src) '..\icon-192.png' }   # 없으면 AI 비서 아이콘
  $ico = Join-Path $HOME_DIR 'icon.ico'
  if (Test-Path $png) {
    Copy-Item $png (Join-Path $HOME_DIR 'icon.png') -Force   # 플로팅 딸기 동그라미 그림
    # PNG를 그대로 품은 .ico 만들기
    $b = [IO.File]::ReadAllBytes((Resolve-Path $png)); $ms = New-Object IO.MemoryStream; $w = New-Object IO.BinaryWriter $ms
    $w.Write([uint16]0); $w.Write([uint16]1); $w.Write([uint16]1); $w.Write([byte]0); $w.Write([byte]0); $w.Write([byte]0); $w.Write([byte]0)
    $w.Write([uint16]1); $w.Write([uint16]32); $w.Write([uint32]$b.Length); $w.Write([uint32]22); $w.Write($b); $w.Flush(); [IO.File]::WriteAllBytes($ico, $ms.ToArray())
  }
  # 크롬 위치·프로필은 새로 찾되, 창 자리·모드·딸기 자리는 그대로 두기
  $old = $null; if (Test-Path $CFG_PATH) { try { $old = Get-Content $CFG_PATH -Raw -Encoding UTF8 | ConvertFrom-Json } catch {} }
  Remove-Item $CFG_PATH -ErrorAction SilentlyContinue; $c = Get-Cfg
  if ($old) { foreach ($k in 'rect', 'mode', 'bubble') { if ($null -ne $old.$k) { $c | Add-Member -NotePropertyName $k -NotePropertyValue $old.$k -Force } }; [IO.File]::WriteAllText($CFG_PATH, ($c | ConvertTo-Json)) }
  $sh = New-Object -ComObject WScript.Shell
  foreach ($dir in $desk, $startup) {
    $l = $sh.CreateShortcut((Join-Path $dir $lnkName))
    $l.TargetPath = "$env:SystemRoot\System32\conhost.exe"
    $l.Arguments = $runArgs
    $l.WorkingDirectory = $HOME_DIR; $l.Description = 'AI 딸기를 전체화면·팝업·플로팅 창으로 열어요'
    if (Test-Path $ico) { $l.IconLocation = $ico }
    $l.Save()
  }
  Start-Process -FilePath "$env:SystemRoot\System32\conhost.exe" -ArgumentList $runArgs -WorkingDirectory $HOME_DIR   # 바로 켜 보기
  Write-Host "설치했어요 (v1.3.0). 크롬 프로필: $($c.profile)  /  바탕화면·시작프로그램에 'AI 딸기 팝업' 바로가기"; return
}

# ---- 팝업 열기 ----
$mx = New-Object Threading.Mutex($false, 'Local\AiSecretaryPopup')
$evShow = New-Object Threading.EventWaitHandle($false, [Threading.EventResetMode]::AutoReset, 'Local\AiSecretaryPopupShow')
$evQuit = New-Object Threading.EventWaitHandle($false, [Threading.EventResetMode]::AutoReset, 'Local\AiSecretaryPopupQuit')
if (-not $mx.WaitOne(0)) { [void]$evShow.Set(); return }   # 이미 켜져 있음 → 켜진 쪽에 "팝업으로 보여 줘" 신호만
$cfg = Get-Cfg
$h = [AiPop]::Find($TITLE, $true)                           # 숨긴 창(지난번 플로팅 중에 꺼졌을 때)도 찾기
if ([AiPop]::Alive($h) -and -not [AiPop]::Visible($h)) { [AiPop]::Show($h, 9) }
if (-not [AiPop]::Alive($h)) {
  Start-Process -FilePath $cfg.exe -ArgumentList @("--profile-directory=`"$($cfg.profile)`"", "--app=$URL")
  for ($i = 0; $i -lt 60 -and -not [AiPop]::Alive($h); $i++) { Start-Sleep -Milliseconds 500; $h = [AiPop]::Find($TITLE, $false) }
  if (-not [AiPop]::Alive($h)) { Log "창을 못 찾았어요 (크롬: $($cfg.exe), 프로필: $($cfg.profile))"; return }
}
[AiPop]::Front($h)
for ($i = 0; $i -lt 10; $i++) { Start-Sleep -Milliseconds 500; if ([AiPop]::IsMin($h)) { [AiPop]::Front($h) } } # 작게 접힌 채로 뜨면 펴기

# 팝업 자리·크기: 지난번 자리(config.json rect), 처음이면 오른쪽 위 — 쿨메신저 비서 창이 있으면 그 왼쪽 (크롬은 앱 창 자리를 기억 못 해서 여기서 기억해요)
Add-Type -AssemblyName System.Windows.Forms, System.Drawing
$vs = [Windows.Forms.SystemInformation]::VirtualScreen; $wa = [Windows.Forms.Screen]::PrimaryScreen.WorkingArea
function OnScreen($x, $y) { $x -ge $vs.Left - 50 -and $x + 60 -le $vs.Right -and $y -ge $vs.Top - 20 -and $y + 40 -le $vs.Bottom }
$rc = @($cfg.rect)
if ($rc.Count -ne 4 -or -not (OnScreen $rc[0] $rc[1])) {
  $x = $wa.Right - 420
  try { $ui = Get-Content "$env:LOCALAPPDATA\CoolAI\ui.json" -Raw | ConvertFrom-Json; if ($ui.x -gt $wa.Left + 500 -and $ui.x -le $wa.Right) { $x = [Math]::Min($x, $ui.x - 440) } } catch {}
  $rc = @($x, ($wa.Top + 20), 400, [Math]::Min(780, $wa.Height - 40))   # 휴대폰 화면 너비, 높이는 사용자 요청으로 조금 줄임
}
if ($rc[1] + $rc[3] -gt $wa.Bottom) { $rc[1] = [Math]::Max($wa.Top, $wa.Bottom - $rc[3]) }   # 아래가 화면 밖으로 나가면 올리기
# 플로팅 딸기 자리: 지난번 자리, 처음이면 오른쪽 아래쪽
$bp = @($cfg.bubble)
if ($bp.Count -ne 2 -or -not (OnScreen $bp[0] $bp[1])) { $bp = @(($wa.Right - $BUB_SIZE - 16), ($wa.Bottom - $BUB_SIZE - 120)) }
function Save-Cfg($k, $v) { $cfg | Add-Member -NotePropertyName $k -NotePropertyValue $v -Force; try { [IO.File]::WriteAllText($CFG_PATH, ($cfg | ConvertTo-Json)) } catch {} }

# ---- 🍓 플로팅 딸기 동그라미 (언제나 맨 위, 누르면 팝업, 끌면 옮기기, 오른쪽 클릭 메뉴) ----
$bubble = New-Object Windows.Forms.Form
$bubble.FormBorderStyle = 'None'; $bubble.ShowInTaskbar = $false; $bubble.TopMost = $true; $bubble.StartPosition = 'Manual'
$bubble.AutoScaleMode = 'None'; $bubble.MinimumSize = $bubble.MaximumSize = New-Object Drawing.Size($BUB_SIZE, $BUB_SIZE); $bubble.Size = New-Object Drawing.Size($BUB_SIZE, $BUB_SIZE); $bubble.Location = New-Object Drawing.Point($bp[0], $bp[1])
$bubble.BackColor = [Drawing.Color]::FromArgb(214, 40, 70); $bubble.Text = 'AI 딸기'; $bubble.Cursor = [Windows.Forms.Cursors]::Hand
$png = Join-Path $HOME_DIR 'icon.png'
if (Test-Path $png) {   # 잘 보이게: 진한 빨강 테두리 + 하양 줄 + 딸기를 크게(그림 가장자리 여백은 잘라 냄)
  $src = [Drawing.Image]::FromFile($png); $bmp = New-Object Drawing.Bitmap($BUB_SIZE, $BUB_SIZE); $g = [Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = 'AntiAlias'; $g.InterpolationMode = 'HighQualityBicubic'; $g.Clear($bubble.BackColor)
  $g.FillEllipse([Drawing.Brushes]::White, 3, 3, $BUB_SIZE - 6, $BUB_SIZE - 6)
  $in = New-Object Drawing.Drawing2D.GraphicsPath; $in.AddEllipse(5, 5, $BUB_SIZE - 10, $BUB_SIZE - 10); $g.SetClip($in)
  $cut = [int]($src.Width * 0.1); $g.DrawImage($src, (New-Object Drawing.Rectangle(5, 5, ($BUB_SIZE - 10), ($BUB_SIZE - 10))), $cut, $cut, ($src.Width - 2 * $cut), ($src.Height - 2 * $cut), [Drawing.GraphicsUnit]::Pixel)
  $g.Dispose(); $src.Dispose(); $bubble.BackgroundImage = $bmp; $bubble.BackgroundImageLayout = 'None'
}
else { $lb = New-Object Windows.Forms.Label; $lb.Text = 'AI'; $lb.Dock = 'Fill'; $lb.TextAlign = 'MiddleCenter'; $lb.Font = New-Object Drawing.Font('Malgun Gothic', 14, [Drawing.FontStyle]::Bold); $lb.Enabled = $false; $bubble.Controls.Add($lb) }
$gp = New-Object Drawing.Drawing2D.GraphicsPath; $gp.AddEllipse(0, 0, $BUB_SIZE, $BUB_SIZE); $bubble.Region = New-Object Drawing.Region($gp)   # 동그랗게 자르기
$tip = New-Object Windows.Forms.ToolTip; $tip.SetToolTip($bubble, "AI 딸기 — 누르면 열려요`n끌면 옮겨요 · 오른쪽 클릭 = 메뉴")
$menu = New-Object Windows.Forms.ContextMenuStrip
[void]$menu.Items.Add('💬 팝업으로 열기', $null, { Set-Mode 'popup' })
[void]$menu.Items.Add('🖥️ 크게 (전체화면)', $null, { Set-Mode 'full' })
[void]$menu.Items.Add('-')
[void]$menu.Items.Add('✖ 끝내기 (창 닫기)', $null, { Quit-All $true })
$bubble.ContextMenuStrip = $menu
$script:drag = $null
$bubble.Add_MouseDown({ param($s, $e)
  if ($e.Button -eq 'Left') { $p = [Windows.Forms.Cursor]::Position; $script:drag = @{ sx = $p.X; sy = $p.Y; fx = $bubble.Left; fy = $bubble.Top; moved = $false } } })
$bubble.Add_MouseMove({ param($s, $e)
  if ($script:drag -and $e.Button -eq 'Left') {
    $p = [Windows.Forms.Cursor]::Position; $dx = $p.X - $script:drag.sx; $dy = $p.Y - $script:drag.sy
    if ([Math]::Abs($dx) + [Math]::Abs($dy) -gt 4) { $script:drag.moved = $true }
    if ($script:drag.moved) { $bubble.Location = New-Object Drawing.Point(($script:drag.fx + $dx), ($script:drag.fy + $dy)) } } })
$bubble.Add_MouseUp({ param($s, $e)
  if ($e.Button -ne 'Left' -or -not $script:drag) { return }
  $moved = $script:drag.moved; $script:drag = $null
  if ($moved) { Save-Cfg 'bubble' @($bubble.Left, $bubble.Top) } else { Set-Mode 'popup' } })   # 그냥 누르면 팝업으로

# ---- 모드 바꾸기 ----
$script:mode = 'popup'; $script:pin = $true
function Set-Mode($m) {
  $script:mode = $m
  if ($m -eq 'float') {          # 🍓 플로팅: 크롬 창은 숨기고(작업 표시줄에서도 사라짐) 딸기 동그라미만 맨 위에
    [AiPop]::Top($script:h, $false); [AiPop]::Show($script:h, 0)
    $bubble.Show(); $bubble.Size = New-Object Drawing.Size($BUB_SIZE, $BUB_SIZE); [AiPop]::Top($bubble.Handle, $true)   # 윈도우가 창 너비를 136으로 늘려서 띄운 뒤 다시 맞춤
  } elseif ($m -eq 'full') {     # 🖥️ 전체화면: 창 최대화, 맨 위 고정은 끔(다른 창도 쓸 수 있게)
    $bubble.Hide(); [AiPop]::Show($script:h, 3); [AiPop]::Top($script:h, $false); [AiPop]::Front($script:h)
  } else {                       # 💬 팝업: 지난번 팝업 자리·크기로, 언제나 맨 위
    $bubble.Hide(); [AiPop]::Move($script:h, $script:rc[0], $script:rc[1], $script:rc[2], $script:rc[3])
    $script:pin = $true; [AiPop]::Top($script:h, $true); [AiPop]::Front($script:h)
  }
  Save-Cfg 'mode' $m; Log "모드: $m"
}
function Quit-All($close) {
  $timer.Stop(); $bubble.Hide()
  if ([AiPop]::Alive($script:h)) {
    if (-not [AiPop]::Visible($script:h)) { [AiPop]::Show($script:h, 9) }   # 숨긴 창은 꼭 다시 보이게 하고 끝내기
    if ($close) { [AiPop]::Close($script:h) }
  }
  Log '끝'; [Windows.Forms.Application]::ExitThread()
}

# ---- 지킴이 (0.15초마다) ----
# 창 위쪽 단추로 모드가 바뀌는 걸 알아채요: [_]=플로팅, [□]=전체화면, [❐]=팝업. 팝업일 땐 맨 위 고정·F8·자리 기억
$script:h = $h; $script:rc = $rc; $script:gone = 0; $script:was = $false; $script:last = ($rc -join ','); $script:tick = 0
$timer = New-Object Windows.Forms.Timer; $timer.Interval = 150
$timer.Add_Tick({ try {
  if ($evQuit.WaitOne(0)) { Quit-All $false; return }                     # 새로 설치·지우기할 때 오는 신호
  if ($evShow.WaitOne(0)) { Set-Mode 'popup'; return }                     # 바로가기를 또 누르면 팝업으로
  if (-not [AiPop]::Alive($script:h)) {
    $script:h = [AiPop]::Find($TITLE, $false)
    if (-not [AiPop]::Alive($script:h)) { if (++$script:gone -ge 20) { Quit-All $false }; return }   # 창을 닫으면 끝
  }
  $script:gone = 0
  $min = [AiPop]::IsMin($script:h); $max = [AiPop]::IsMax($script:h)
  if ($script:mode -eq 'float') {
    if ([AiPop]::Visible($script:h) -and -not $min) { if ($max) { Set-Mode 'full' } else { Set-Mode 'popup' } }   # 알림 눌러서 크롬이 창을 다시 띄우면 따라가기
    elseif ((++$script:tick % 3) -eq 0) { [AiPop]::Top($bubble.Handle, $true) }   # 0.45초마다 다시 맨 위로 — 작업 표시줄을 누르면 그게 위로 올라와서
  } elseif ($min) { Set-Mode 'float' }
  elseif ($script:mode -eq 'full') { if (-not $max) { Set-Mode 'popup' } }
  elseif ($max) { Set-Mode 'full' }
  else {
    if ((++$script:tick % 10) -eq 0) { $r = [AiPop]::Rect($script:h); $k = $r -join ','; if ($k -ne $script:last -and $r[2] -gt 150 -and $r[3] -gt 150) { $script:last = $k; $script:rc = $r; Save-Cfg 'rect' $r } } # 옮기거나 크기를 바꾸면 기억
    $down = [AiPop]::F8Down(); $hit = $down -and -not $script:was; $script:was = $down
    if ($hit -and [AiPop]::IsFront($script:h)) { $script:pin = -not $script:pin; [AiPop]::Top($script:h, $script:pin); Log "F8 맨 위 고정: $($script:pin)" }
    elseif ($script:pin -and -not [AiPop]::IsTop($script:h)) { [AiPop]::Top($script:h, $true) }
  }
  } catch { if ((++$script:errN) -le 20) { Log "지킴이 오류(계속 돌아요): $($_.Exception.Message) @줄 $($_.InvocationInfo.ScriptLineNumber)" } }   # (v1.2.2) 한 번 오류로 지킴이가 통째로 꺼지지 않게
})

$m0 = "$($cfg.mode)"; if ($m0 -notin 'full', 'popup', 'float') { $m0 = 'popup' }
Set-Mode $m0                          # 지난번 모드로 시작
Log '팝업 지킴이 시작'
$timer.Start()
$script:errN = 0
try { [Windows.Forms.Application]::Run() } catch { Log "지킴이가 멈춤: $($_.Exception.Message)" }   # 창을 닫거나 끝내기를 누를 때까지 돌아요
