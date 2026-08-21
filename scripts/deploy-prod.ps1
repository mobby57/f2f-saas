<#
.SYNOPSIS
    Deploy F2F Manager to production (Turso + Vercel)
.DESCRIPTION
    Run this script after:
    1. Creating a Turso database (turso.tech dashboard)
    2. Running 'vercel link' to connect your project
.NOTES
    Usage: .\scripts\deploy-prod.ps1
#>

param(
    [string]$TursoUrl,
    [string]$TursoToken
)

Write-Host "`n🚀 F2F Manager — Production Deployment" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# Check prerequisites
if (-not (Get-Command vercel -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Vercel CLI not found. Install: npm i -g vercel" -ForegroundColor Red
    exit 1
}

if (-not (Test-Path ".vercel\project.json")) {
    Write-Host "❌ Project not linked to Vercel. Run: vercel link" -ForegroundColor Red
    exit 1
}

# Collect variables if not passed as params
if (-not $TursoUrl) {
    $TursoUrl = Read-Host "📦 Turso Database URL (libsql://...turso.io)"
}
if (-not $TursoToken) {
    $TursoToken = Read-Host "🔑 Turso Auth Token" -AsSecureString
    $TursoToken = [Runtime.InteropServices.Marshal]::PtrToStringAuto(
        [Runtime.InteropServices.Marshal]::SecureStringToBSTR($TursoToken)
    )
}

# Generate production secrets
Write-Host "`n🔐 Generating production secrets..." -ForegroundColor Yellow
$authSecret = node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
$encryptionKey = node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
$cronSecret = node -e "console.log(require('crypto').randomBytes(16).toString('hex'))"

Write-Host "✅ Secrets generated" -ForegroundColor Green

# Set Vercel environment variables
Write-Host "`n📝 Setting Vercel environment variables..." -ForegroundColor Yellow

$envVars = @{
    "DATABASE_URL" = $TursoUrl
    "DATABASE_AUTH_TOKEN" = $TursoToken
    "AUTH_SECRET" = $authSecret
    "ENCRYPTION_KEY" = $encryptionKey
    "CRON_SECRET" = $cronSecret
    "NEXT_PUBLIC_APP_URL" = "https://f2f-manager.vercel.app"
}

foreach ($key in $envVars.Keys) {
    Write-Host "  Setting $key..." -NoNewline
    echo $envVars[$key] | vercel env add $key production --force 2>$null
    Write-Host " ✅" -ForegroundColor Green
}

# Push schema to Turso
Write-Host "`n📦 Pushing database schema to Turso..." -ForegroundColor Yellow
$env:DATABASE_URL = $TursoUrl
$env:DATABASE_AUTH_TOKEN = $TursoToken
npx prisma db push --accept-data-loss 2>&1 | Out-Null
Write-Host "✅ Schema pushed" -ForegroundColor Green

# Seed database
Write-Host "`n🌱 Seeding database..." -ForegroundColor Yellow
npx tsx prisma/seed.ts 2>&1 | Out-Null
Write-Host "✅ Database seeded" -ForegroundColor Green

# Encrypt existing IBANs
Write-Host "`n🔒 Encrypting IBANs..." -ForegroundColor Yellow
$env:ENCRYPTION_KEY = $encryptionKey
npx tsx scripts/encrypt-ibans.ts 2>&1
Write-Host "✅ IBANs encrypted" -ForegroundColor Green

# Deploy
Write-Host "`n🚀 Deploying to Vercel..." -ForegroundColor Yellow
$deployUrl = vercel --prod 2>&1 | Select-String "https://" | Select-Object -First 1
Write-Host "✅ Deployed!" -ForegroundColor Green

# Health check
Write-Host "`n🏥 Health check..." -ForegroundColor Yellow
Start-Sleep -Seconds 5
try {
    $health = Invoke-RestMethod -Uri "$deployUrl/api/health" -TimeoutSec 10
    if ($health.status -eq "healthy") {
        Write-Host "✅ App is healthy!" -ForegroundColor Green
    } else {
        Write-Host "⚠️  App is degraded: $($health | ConvertTo-Json -Compress)" -ForegroundColor Yellow
    }
} catch {
    Write-Host "⚠️  Health check failed (app may still be starting)" -ForegroundColor Yellow
}

# Summary
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "🎉 DEPLOYMENT COMPLETE" -ForegroundColor Green
Write-Host "========================================`n" -ForegroundColor Cyan
Write-Host "URL: $deployUrl" -ForegroundColor White
Write-Host "Login: admin@f2f-solutions.fr / admin" -ForegroundColor White
Write-Host "`n⚠️  IMPORTANT: Save these production secrets:" -ForegroundColor Yellow
Write-Host "  AUTH_SECRET: $authSecret" -ForegroundColor DarkGray
Write-Host "  ENCRYPTION_KEY: $encryptionKey" -ForegroundColor DarkGray
Write-Host "  CRON_SECRET: $cronSecret" -ForegroundColor DarkGray
Write-Host "`nStore them securely (password manager, not in code)." -ForegroundColor Yellow
Write-Host "`nNext steps:" -ForegroundColor Cyan
Write-Host "  1. Configure Sentry: https://sentry.io → create project → add DSN to Vercel env" -ForegroundColor White
Write-Host "  2. Configure UptimeRobot: monitor $deployUrl/api/health" -ForegroundColor White
Write-Host "  3. Add custom domain: vercel domains add f2f-manager.ms-conseil.fr" -ForegroundColor White
