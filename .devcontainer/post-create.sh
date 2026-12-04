#!/bin/bash

echo "🚀 Setting up LUCK36 development environment..."

# Install global tools
echo "📦 Installing global CLI tools..."
npm install -g expo-cli eas-cli supabase @supabase/cli typescript

# Backend setup
echo "📦 Installing backend dependencies..."
cd backend
npm install
cd ..

# Frontend setup
echo "📦 Installing frontend dependencies..."
cd frontend
npm install
cd ..

# Git configuration
echo "🔧 Configuring Git..."
git config --global core.autocrlf input
git config --global user.name "LUCK36 Developer"
git config --global user.email "dev@luck36.local"

# Create .env files
echo "📝 Creating environment files..."

# Backend .env
cat > backend/.env << 'EOF'
# Local development
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/luck36
DB_HOST=localhost
DB_PORT=5432
DB_NAME=luck36
DB_USER=postgres
DB_PASSWORD=postgres

PORT=3000
NODE_ENV=development
LOG_LEVEL=debug

JWT_SECRET=dev-secret-key-change-in-production
JWT_EXPIRES_IN=7d

APPLE_TEAM_ID=dev-id
APPLE_KEY_ID=dev-id
APPLE_PRIVATE_KEY=dev-key

GOOGLE_CLIENT_ID=dev-id
GOOGLE_CLIENT_SECRET=dev-secret

REVENUECAT_API_KEY=dev-key

SUPABASE_URL=http://localhost:54321
SUPABASE_KEY=dev-key

CORS_ORIGIN=http://localhost:19000,http://localhost:3000,http://localhost:8081

TOTAL_LUCK_SUPPLY=360000000
BURN_PERCENTAGE=1
EOF

# Frontend .env
cat > frontend/.env.development << 'EOF'
EXPO_PUBLIC_API_URL=http://localhost:3000/api
EXPO_PUBLIC_ENV=development
EOF

echo "✅ Setup complete!"
echo ""
echo "📝 Next steps:"
echo "1. Backend: cd backend && npm run dev"
echo "2. Frontend: cd frontend && npm start"
echo "3. Database: Use Supabase CLI or local PostgreSQL"
echo ""
echo "🌐 Ports forwarded:"
echo "   - Backend API: http://localhost:3000"
echo "   - Expo Dev: http://localhost:19000"
echo "   - Metro Bundler: http://localhost:19001"
echo ""
echo "Happy coding! 🎉"
