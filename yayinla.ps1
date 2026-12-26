<#
  KASA//LAB — GitHub Pages tek tıkla yayın betiği
  Kullanım:
    .\yayinla.ps1 -Token "ghp_xxx" -RepoName "kasalab"
    .\yayinla.ps1 -RepoUrl "https://github.com/KULLANICI/kasalab.git"   (git kuruluysa)
#>
param(
  [string]$Token = '',
  [string]$RepoName = 'kasalab',
  [string]$RepoUrl = '',
  [string]$Branch = 'main'
)
$ErrorActionPreference = 'Stop'
$files = @('index.html','styles.css','data.js','art.js','engine.js','app.js','favicon.svg','.nojekyll','README.md','yayinla.ps1')
$root = Split-Path -Parent $MyInvocation.MyCommand.Path

function Publish-Api {
  $headers = @{ Authorization = "Bearer $Token"; 'User-Agent' = 'KasaLab-Publisher'; Accept = 'application/vnd.github+json' }
  $me = Invoke-RestMethod -Uri 'https://api.github.com/user' -Headers $headers
  $owner = $me.login
  try {
    Invoke-RestMethod -Uri "https://api.github.com/repos/$owner/$RepoName" -Headers $headers -Method Get | Out-Null
    Write-Host "Mevcut repo kullaniliyor: $owner/$RepoName"
  } catch {
    $body = @{ name = $RepoName; description = 'KASA//LAB - Butcene uygun PC toplama ve FPS simulatoru'; public = $true; auto_init = $true } | ConvertTo-Json
    Invoke-RestMethod -Uri 'https://api.github.com/user/repos' -Headers $headers -Method Post -Body $body -ContentType 'application/json' | Out-Null
    Write-Host "Repo olusturuldu: $owner/$RepoName"
    Start-Sleep -Seconds 2
  }
  foreach ($f in $files) {
    $p = Join-Path $root $f
    if (-not (Test-Path $p)) { continue }
    $b64 = [Convert]::ToBase64String([IO.File]::ReadAllBytes($p))
    $body = @{ message = "KASA//LAB: $f"; content = $b64; branch = $Branch } | ConvertTo-Json
    Invoke-RestMethod -Uri "https://api.github.com/repos/$owner/$RepoName/contents/$f" -Headers $headers -Method Put -Body $body -ContentType 'application/json' | Out-Null
    Write-Host "  yuklendi: $f"
  }
  try {
    Invoke-RestMethod -Uri "https://api.github.com/repos/$owner/$RepoName/pages" -Headers $headers -Method Post -Body (@{ source = @{ branch = $Branch; path = '/' } } | ConvertTo-Json -Depth 5) -ContentType 'application/json' | Out-Null
    Write-Host 'GitHub Pages etkinlestirildi.'
  } catch { Write-Host 'Pages zaten acik veya Settings > Pages > main / root secmen gerekebilir.' }
  Write-Host "Site adresi: https://$owner.github.io/$RepoName/"
}

function Publish-Git {
  if (-not (Get-Command git -ErrorAction SilentlyContinue)) { throw 'git kurulu degil. -Token ile calistirabilirsin.' }
  Set-Location $root
  if (-not (Test-Path .git)) { git init; git checkout -b $Branch }
  git add .
  git commit -m 'KASA//LAB yayini' --allow-empty
  if (-not (git remote get-url origin 2>$null)) { git remote add origin $RepoUrl }
  else { git remote set-url origin $RepoUrl }
  git push -u origin $Branch
  Write-Host 'Yuklendi. Settings > Pages > Deploy from a branch > main / root sec.'
}

if ($Token) { Publish-Api }
elseif ($RepoUrl) { Publish-Git }
else { Write-Host 'Kullanim: .\yayinla.ps1 -Token "ghp_xxx" -RepoName kasalab  |  -RepoUrl "https://github.com/KULLANICI/kasalab.git"' }
