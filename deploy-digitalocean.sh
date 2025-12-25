#!/bin/bash
# Digital Ocean Deployment Script for Party Print Storefront

echo "🚀 Deploying Party Print to Digital Ocean..."

# 1. Install dependencies
echo "📦 Installing dependencies..."
pnpm install --production

# 2. Build the application
echo "🔨 Building Next.js application..."
pnpm run build

# 3. Start the production server
echo "✅ Starting production server..."
pnpm start
