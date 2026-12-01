$pages = @("/", "/login", "/register", "/dashboard", "/paket", "/riwayat", "/profil", "/admin", "/admin/soal", "/admin/paket", "/admin/peserta", "/admin/hasil", "/admin/leaderboard", "/admin/admin", "/admin/pengaturan")
$bad = @()
foreach ($p in $pages) {
  playwright-cli goto "http://localhost:3100$p" 2>&1 | Out-Null
  Start-Sleep -Milliseconds 900
  $r = playwright-cli --raw eval "() => JSON.stringify({ p: location.pathname, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, wide: [...document.querySelectorAll('*')].filter(e=>e.getBoundingClientRect().right > document.documentElement.clientWidth + 1).length })" 2>&1
  if ($r -match '"overflow"') { }
  Write-Output "$p => $r"
}