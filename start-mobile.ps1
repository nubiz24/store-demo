# Chay app Expo tren Expo Go
# .\start-mobile.ps1              -> expo start ( LAN, quét QR bang Expo Go )
# .\start-mobile.ps1 -Tunnel      -> dung tunnel khi may/mobile khac mang
# .\start-mobile.ps1 -Api "http://192.168.1.20:8080"   -> chi dinh URL backend tay

param(
    [switch]$Tunnel,
    [string]$Api
)

$ErrorActionPreference = 'Stop'
$mobile = Join-Path $PSScriptRoot 'mobile'

if (-not (Test-Path (Join-Path $mobile 'node_modules'))) {
    Write-Host '>> Cai dat packages lan dau (npm install)...' -ForegroundColor Cyan
    Push-Location $mobile
    npm install --no-audit --no-fund
    Pop-Location
}

if ($Api) {
    $env:EXPO_PUBLIC_API_BASE_URL = $Api
    Write-Host ">> EXPO_PUBLIC_API_BASE_URL = $Api" -ForegroundColor Green
} else {
    $ipv4 = (Get-NetIPAddress -AddressFamily IPv4 |
        Where-Object { $_.IPAddress -notlike '127.*' -and $_.IPAddress -notlike '169.254.*' } |
        Select-Object -First 1).IPAddress
    Write-Host ">> IP may nay: $ipv4  (backend port 8080)" -ForegroundColor Cyan
    Write-Host "   Neu app khong ket noi duoc, chay:  .\start-mobile.ps1 -Api `"http://${ipv4}:8080`"" -ForegroundColor DarkGray
}

Set-Location $mobile
if ($Tunnel) {
    npx expo start --tunnel
} else {
    npx expo start
}
