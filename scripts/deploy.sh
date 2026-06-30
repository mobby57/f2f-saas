#!/usr/bin/env bash
# Deploy F2F Manager to Vercel
# Usage: ./scripts/deploy.sh

set -e

echo "🚀 Deploying F2F Manager..."

# Ensure build passes
echo "📦 Building..."
npm run build

# Deploy
echo "☁️  Deploying to Vercel..."
npx vercel --prod

echo ""
echo "✅ Deployment complete!"
echo ""
echo "📋 Post-deploy checklist:"
echo "   1. Set environment variables in Vercel dashboard:"
echo "      - AUTH_SECRET (generate: openssl rand -base64 32)"
echo "      - DATABASE_URL (your Turso URL)"
echo "      - DATABASE_AUTH_TOKEN (your Turso token)"
echo "      - NEXT_PUBLIC_APP_URL (your Vercel URL)"
echo ""
echo "   2. Push database schema:"
echo "      DATABASE_URL=libsql://... npx prisma db push"
echo ""
echo "   3. Seed data:"
echo "      DATABASE_URL=libsql://... npx tsx prisma/seed.ts"
echo ""
echo "   4. Test: visit your-app.vercel.app/api/health"
