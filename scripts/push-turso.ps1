# Push schema to Turso
# Usage: Set env vars first, then run this script
#
# $env:DATABASE_URL = "libsql://your-db.turso.io"
# $env:DATABASE_AUTH_TOKEN = "your-token"
# $env:ENCRYPTION_KEY = "your-key"
# .\scripts\push-turso.ps1

if (-not $env:DATABASE_URL) {
    Write-Host "❌ Set DATABASE_URL first" -ForegroundColor Red
    exit 1
}

Write-Host "`n1. Pushing schema to Turso..." -ForegroundColor Yellow
npx tsx scripts/push-to-turso.ts

Write-Host "`n2. Seeding database..." -ForegroundColor Yellow
npx tsx prisma/seed.ts

Write-Host "`n3. Done!" -ForegroundColor Green
