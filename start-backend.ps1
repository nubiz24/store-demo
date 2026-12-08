# Chạy backend GMJ Sport
# .\start-backend.ps1                 -> H2 (MySQL mode), demo ngay, khong can cai MySQL
# .\start-backend.ps1 -Mysql          -> dung MySQL that (profile mysql)
# .\start-backend.ps1 -Mysql -Docker  -> bun MySQL 8 bang docker roi moi chay app
param(
    [switch]$Mysql,
    [switch]$Docker
)

$ErrorActionPreference = 'Stop'
$backend = Join-Path $PSScriptRoot 'backend'

if (-not (Test-Path (Join-Path $backend 'mvnw.cmd'))) {
    Write-Host "Khong tim thay backend/mvnw.cmd tai $backend" -ForegroundColor Red
    exit 1
}

if ($Docker) {
    Write-Host '>> Khoi dong MySQL 8 bang docker compose...' -ForegroundColor Cyan
    docker compose -f (Join-Path $PSScriptRoot 'docker-compose.mysql.yml') up -d
    if ($LASTEXITCODE -ne 0) {
        Write-Host ' Docker khong chay duoc. Hay mo Docker Desktop hoac bo -Docker.' -ForegroundColor Yellow
        exit 1
    }
    Write-Host '>> Choi 8 giay de MySQL san sang...' -ForegroundColor Cyan
    Start-Sleep -Seconds 8
    $Mysql = $true
}

Set-Location $backend
if (-not $Mysql -and -not $env:GMJ_ADMIN_PASSWORD) {
    $adminSettings = Join-Path $backend '.env.admin-local'
    if (-not (Test-Path -LiteralPath $adminSettings)) {
        $bytes = New-Object byte[] 24
        $random = [System.Security.Cryptography.RandomNumberGenerator]::Create()
        try { $random.GetBytes($bytes) } finally { $random.Dispose() }
        $password = [Convert]::ToBase64String($bytes)
        [IO.File]::WriteAllText($adminSettings, "gmj.admin.password=$password`n")
    }
    Write-Host ">> Admin: http://localhost:8080/admin/  (mat khau trong backend/.env.admin-local)" -ForegroundColor Cyan
}

if ($Mysql) {
    Write-Host '>> Chay backend voi profile MYSQL' -ForegroundColor Green
    .\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=mysql"
} else {
    Write-Host '>> Chay backend voi H2 (MySQL-compatibility mode)' -ForegroundColor Green
    .\mvnw.cmd spring-boot:run
}
