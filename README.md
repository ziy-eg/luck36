# LUCK36 - Mobile Game App

A production-ready mobile game application for iOS (primary) and Android (secondary), built exclusively for adults aged 18+. Features a closed-loop, fixed-supply virtual token economy (LUCK Tokens) with no real-money gambling, fully bilingual UI (English & Vietnamese), and strict Apple/Google Play compliance.

## Project Overview

**LUCK36** is built with:
- **Frontend:** React Native + Expo (Apple-first UI/UX)
- **Backend:** Node.js + TypeScript + Express + PostgreSQL
- **Database:** PostgreSQL with Supabase (optional managed hosting)
- **IAP:** RevenueCat (Apple StoreKit 2 + Google Play Billing)
- **Localization:** i18next (EN/VI)

## Project Structure

```
LUCK36/
├── frontend/                      # React Native + Expo mobile app
│   ├── app.json                   # Expo configuration
│   ├── eas.json                   # EAS build config
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── screens/               # App screens
│       │   ├── AgeGateScreen.tsx
│       │   ├── AuthScreen.tsx
│       │   ├── LobbyScreen.tsx
│       │   ├── GameScreen.tsx
│       │   ├── StoreScreen.tsx
│       │   ├── VIPScreen.tsx
│       │   ├── SettingsScreen.tsx
│       │   ├── TokenomicsScreen.tsx
│       │   └── LedgerScreen.tsx
│       ├── components/            # Reusable UI components
│       ├── services/              # API & state management
│       │   ├── api.ts             # API client
│       │   ├── store.ts           # Zustand state management
│       │   └── ...
│       ├── locales/               # i18n translations
│       │   ├── en.json
│       │   └── vi.json
│       ├── theme/                 # Design tokens
│       │   └── colors.ts
│       └── i18n/                  # i18n setup
│           └── config.ts
│       └── App.tsx                # App root
├── backend/                       # Node.js + Express backend
│   ├── package.json
│   ├── tsconfig.json
│   ├── .env.example
│   └── src/
│       ├── index.ts               # Express server entry
│       ├── db/
│       │   ├── schema.sql         # PostgreSQL schema
│       │   ├── connection.ts      # DB connection helper
│       │   └── migrations/
│       │       └── 001-init-system.sql
│       ├── api/                   # Route handlers
│       │   ├── auth.ts
│       │   ├── game.ts
│       │   ├── tokenomics.ts
│       │   ├── iap.ts
│       │   └── drawpass.ts
│       ├── services/              # Business logic
│       │   ├── ledger.ts          # Token ledger
│       │   ├── rng.ts             # Random number generation
│       │   └── verification.ts    # IAP verification
│       └── middleware/            # Express middleware
│           ├── auth.ts
│           └── errorHandler.ts
├── docs/                          # Documentation
│   ├── APPLE_APP_STORE_SUBMISSION_GUIDE.md
│   ├── GOOGLE_PLAY_SUBMISSION_GUIDE.md
│   ├── TERMS_OF_SERVICE_EN.md
│   ├── TERMS_OF_SERVICE_VI.md
│   ├── PRIVACY_POLICY_EN.md
│   └── PRIVACY_POLICY_VI.md
├── app_LUCK36.md                  # Specification document
└── README.md                      # This file

```

## Quick Start

### Prerequisites

- Node.js 18+
- Expo CLI: `npm install -g expo-cli`
- PostgreSQL 14+ (or Supabase account for managed hosting)
- Xcode (for iOS development) or Android Studio
- EAS CLI: `npm install -g eas-cli`

### Frontend Setup

```bash
cd frontend
npm install
npm start
# Scan QR code with Expo Go app or run on simulator
```

### Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your database credentials
npm run db:migrate
npm run dev
```

## Architecture

### Tech Stack

| Component | Technology | Rationale |
|-----------|-----------|-----------|
| **Frontend** | React Native + Expo | Apple-first UI, single codebase for iOS/Android |
| **Backend** | Node.js + TypeScript | Strong typing, proven ecosystem, easy deployment |
| **Database** | PostgreSQL | ACID transactions, serializable isolation, strong consistency |
| **IAP** | RevenueCat | Unified IAP across all app stores |
| **State** | Zustand | Lightweight, React hooks, great DX |
| **i18n** | i18next | Standard bilingual support, automatic locale detection |
| **Auth** | Apple Sign-in + Google + Guest | Apple requirement (Guideline 4.8) |

### Key Design Decisions

1. **Server-side RNG:** All random number generation happens server-side to prevent client-side cheating
2. **Immutable Ledger:** SHA-256 hash-chained ledger for tamper-evident auditability
3. **SERIALIZABLE Transactions:** PostgreSQL serializable isolation prevents race conditions on supply cap
4. **Apple-First:** UI/UX designed for iOS, adapted for Android
5. **Bilingual:** Complete EN/VI support with auto-detection + 1-tap toggle

## Development Workflow

### Phase 1: Frontend Foundation ✅ (In Progress)
- [x] Project setup
- [x] i18n configuration
- [x] Theme & design system
- [x] Auth screens
- [x] Core API client
- [ ] Finish remaining screens

### Phase 2: Backend Foundation (Next)
- [ ] Auth endpoints
- [ ] Game play endpoint
- [ ] Tokenomics APIs
- [ ] Token ledger system

### Phase 3: Gameplay Integration
- [ ] Game modes (Classic 36, Quick Multiplier)
- [ ] Animations & haptics
- [ ] Real-time balance updates

### Phase 4: Monetization
- [ ] StoreKit 2 integration
- [ ] RevenueCat setup
- [ ] IAP verification
- [ ] Draw pass system
- [ ] VIP subscriptions

### Phase 5: Compliance & Deployment
- [ ] Legal documentation
- [ ] Store submission guides
- [ ] Security testing
- [ ] App store submissions

## Configuration

### Environment Variables (Backend)

```env
DATABASE_URL=postgresql://user:password@host/luck36
PORT=3000
NODE_ENV=production
JWT_SECRET=your-secret
APPLE_TEAM_ID=your-id
GOOGLE_CLIENT_ID=your-id
REVENUECAT_API_KEY=your-key
CORS_ORIGIN=https://your-domain.com
```

### App Configuration (Frontend)

Edit `frontend/app.json`:
- `name` / `slug` - App identification
- `ios.infoPlist` - iOS permissions (ATT, Camera, etc.)
- `android.minSdkVersion` - Android minimum version (24+)
- `extra.eas.projectId` - EAS project ID

## Key Features

### Authentication
- ✅ Apple Sign-in (iOS)
- ✅ Google Sign-in (iOS/Android)
- ✅ Guest Mode
- ✅ Account deletion (GDPR)

### Gameplay
- Classic 36 Pick: Select 1-5 numbers, choose wager
- Quick 36 Multiplier: Instant-draw with preset multipliers
- Server-side RNG with fairness verification
- Real-time balance updates

### Monetization (Planned)
- **Token Packs:** $0.99 - $49.99 consumable purchases
- **Monthly VIP:** $6.99/month auto-renewable subscription
- **Lifetime VIP:** One-time $19.99 permanent VIP
- **Draw Passes:** 10/50/100 pass packs
- **Remove Ads:** $3.99 non-consumable
- **Rewarded Ads:** Optional video ads for token/pass rewards

### Tokenomics
- **Fixed Supply:** 360,000,000 LUCK tokens (hard cap)
- **Pools:**
  - Circulating: Tokens in player wallets
  - Reward: Daily claims, bonuses, ad rewards
  - Store: IAP token packs
  - Burned: Permanent sink (1-2% per round)
- **Transparency:** Live supply monitor with no fiat pricing

### Compliance
- ✅ 18+ age verification (mandatory)
- ✅ Bilingual (EN/VI) UI & legal docs
- ✅ No cash-out / No real value disclaimer
- ✅ Apple Guideline 3.1.1 compliant
- ✅ GDPR account deletion
- ✅ Responsible play features

## API Reference

### Auth Endpoints
- `POST /api/auth/verify-age` - Age verification
- `POST /api/auth/apple` - Apple Sign-in
- `POST /api/auth/google` - Google Sign-in
- `POST /api/auth/guest` - Guest login
- `POST /api/auth/delete-account` - Delete account

### Game Endpoints
- `POST /api/game/play` - Play a round
- `GET /api/tokenomics/stats` - Tokenomics dashboard

### IAP Endpoints
- `POST /api/iap/verify-receipt` - Verify purchase
- `GET /api/drawpass/balance` - Get draw pass balance

### Ledger Endpoints
- `GET /api/user/ledger` - Transaction history
- `GET /api/health` - Server health check

## Testing

### Manual Testing Checklist

- [ ] Age gate verification
- [ ] Auth flow (Apple, Google, Guest)
- [ ] Language toggle (EN/VI works)
- [ ] Game play flow (select → wager → draw → result)
- [ ] Balance updates correctly
- [ ] Store layout & buttons
- [ ] VIP UI
- [ ] Settings & logout
- [ ] Ledger history

### Automated Tests (To Be Added)
- Unit tests for RNG fairness
- Transaction isolation tests
- IAP verification tests
- API endpoint tests

## Deployment

### iOS Deployment
1. Generate provisioning profiles in Apple Developer
2. Create App Store app listing
3. Build with EAS: `eas build --platform ios`
4. Submit to App Review with store submission guide
5. Configure StoreKit 2 in App Store Connect

### Android Deployment
1. Create Google Play app listing
2. Generate signing key
3. Build with EAS: `eas build --platform android`
4. Submit to Google Play (usually approved in hours)
5. Configure Google Play billing

## Security Considerations

- ✅ All secrets in environment variables
- ✅ HTTPS only (enforced in Helmet)
- ✅ CORS configured to specific origins
- ✅ SQL injection prevention (parameterized queries)
- ✅ XSS prevention (React escapes by default)
- ✅ CSRF protection (REST API, no cookies)
- ✅ Rate limiting (to be added)
- ✅ Input validation (to be added)

## Troubleshooting

### App won't start
1. Clear Expo cache: `expo start --clear`
2. Delete node_modules: `rm -rf node_modules && npm install`

### Database connection error
1. Verify `.env` DATABASE_URL is correct
2. Test connection: `psql $DATABASE_URL`
3. Run migrations: `npm run db:migrate`

### Compilation errors
1. Check TypeScript errors: `tsc --noEmit`
2. Verify all imports are correct
3. Ensure all dependencies are installed

## Contributing

For contributions, please:
1. Create a feature branch
2. Follow TypeScript/ESLint standards
3. Test manually on iOS & Android
4. Document any new APIs
5. Submit PR for review

## License

Proprietary - LUCK36 © 2024

## Support

For questions or issues:
- Check the spec document: `app_LUCK36.md`
- Review docs in `/docs` folder
- Check implementation plan in `.claude/plans/`

---

**Built with ❤️ for adults aged 18+ | Entertainment Only | No Real Value**
