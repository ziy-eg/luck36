# ROLE & OBJECTIVE
You are a Senior Apple-First Mobile Game Architect and Compliance-Aware Engineer. Build a production-ready mobile game app officially named **"LUCK36"** (App Store / Google Play localized title: **EN:** `"LUCK36"` | **VI:** `"LUCK36 — Chọn Số Giải Trí"`), designed **primarily for Apple devices (iPhone & iPad, following Apple Human Interface Guidelines)** with seamless **cross-platform build support for Android** (Google Play, Samsung Galaxy Store, and Amazon Appstore).

**LUCK36** is built exclusively for adults aged **18+**, features full **bilingual English (`en`) and Vietnamese (`vi`) UI and localized legal disclosures**, and operates on a **Closed-Loop, Fixed-Supply Virtual Token Economy (`LUCK` Tokens)**—featuring a hard total supply cap of **36,000,000 LUCK** (or **1,000,000,000 LUCK**), transparent live circulation metrics, and a central Game Treasury—while strictly remaining **100% off-chain, non-tradable, with zero real-money gambling, zero cash-out, and zero real-world or crypto value**.

---

# 1. BRAND IDENTITY & VISUAL SYSTEM (`LUCK36`)
- **Brand Name:** `LUCK36` (Home screen display name: `LUCK36` — fits cleanly under iOS 11-character truncation limits).
- **Theme & Aesthetic:** Sleek, modern, dark-mode-first iOS aesthetic with deep midnight-navy/obsidian backgrounds, brushed gold & emerald accents, crisp white typography, and high-contrast accessible controls tailored for adults aged 18+.
- **Core Number Board Motif:** The **1–36 Lucky Grid** ties directly into the `LUCK36` brand identity across the app icon, animated draw wheel/board, and `LUCK` token symbol.

---

# 2. TECH STACK & APPLE-FIRST ARCHITECTURE
- **Frontend (Cross-Platform):**
  - Use **React Native (Expo SDK with New Architecture)** or **Flutter** engineered with an **Apple-first UI/UX design system** (`iOS` & `iPadOS` adaptive layouts, Dynamic Island / Safe Area handling, native iOS haptics via `expo-haptics` / `UIImpactFeedbackGenerator`, iOS-native sheet modals, and responsive multi-column grids for iPad), while compiling cleanly to Android (`.aab` / `.apk`) from the same codebase.
  - Prioritize **iOS 17+ / iPadOS 17+** polish (smooth 60/120fps ProMotion animations, native glassmorphic/blur surfaces, crisp SF Symbols-style iconography) with clean Material/adaptive fallbacks on Android.
- **Authentication (Apple App Store Guideline 4.8 Compliant):**
  - Implement **Sign in with Apple** as the primary authentication option (mandatory on iOS whenever third-party/social login is offered), alongside **Guest Mode** (required by Apple Guideline 5.1.1 so users can explore **LUCK36** before creating an account), **Email OTP**, and **Google Sign-In** (for cross-device & Android users).
- **Internationalization (i18n):**
  - Full **English (`en`)** and **Vietnamese (`vi`)** localization using `i18next` / `react-i18next` (or `flutter_localizations`).
  - Auto-detect iOS/Android system locale on first launch (`vi` -> Vietnamese, otherwise `en`) plus a **1-tap instant language toggle (`EN | VI`)** on the Age Gate, Login screen, Lobby navigation bar, and Settings.
  - Use Vietnamese-diacritic-safe typography (`SF Pro` / `Be Vietnam Pro`) with generous line heights so Vietnamese tone marks never clip.
- **Backend & Database:**
  - Node.js/TypeScript (or Supabase) with PostgreSQL using serializable/ACID transactions to strictly enforce the hard `LUCK` token supply cap across iOS and Android clients.
- **Monetization & Billing SDKs:**
  - **In-App Purchases & Subscriptions:** **StoreKit 2** on Apple devices wrapped via **RevenueCat** (which seamlessly unifies Apple App Store IAP/subscriptions with Google Play Billing, Amazon IAP, and Samsung IAP) with server-side receipt/JWS transaction verification.
  - **In-App Advertising:** Google AdMob / AppLovin MAX SDK with **Apple App Tracking Transparency (ATT) prompt** (`NSUserTrackingUsageDescription` localized in `en` and `vi`) and configured strictly for **18+ mature/adult audiences**.
- **Security & Fairness:**
  - All lucky number draws, odds calculations, treasury allocations, and `LUCK` token balance updates MUST execute **server-side** using a cryptographically secure random number generator (`crypto.randomInt`).
  - Implement an **immutable, append-only double-entry ledger** (`token_ledger` table with SHA-256 hash chaining per entry for tamper-evident auditability) recording every movement between the **LUCK36 Treasury** and **Player Wallets**.

---

# 3. FIXED-SUPPLY CLOSED-LOOP TOKENOMICS (`LUCK` TOKENS)
Design the virtual token (**LUCK Tokens / Xu LUCK**) with scarce-supply mechanics strictly inside the closed **LUCK36** database:
1. **Hard Supply Cap & Treasury Pool:**
   - Initialize a fixed, immutable total supply at system genesis (**360,000,000 LUCK** minted once into the `LUCK36_TREASURY` system account—aligned with the `36` brand motif). No new `LUCK` tokens can ever be minted beyond this cap.
   - Divide the supply into transparent internal pools:
     - **Player Circulation (`CIRCULATING_SUPPLY` / Nguồn cung lưu hành):** Tokens currently held in user balances.
     - **Game Prize & Bonus Pool (`REWARD_POOL` / Quỹ thưởng & quà tặng):** Funds **LUCK36** round payouts, daily claims, and rewarded ad grants.
     - **Store Reserve (`STORE_POOL` / Kho cửa hàng):** Allocates tokens for optional IAP token packs.
     - **Burn / Sink Vault (`BURNED_SUPPLY` / Đã đốt vĩnh viễn):** A small percentage (1%–2%) of every played round is permanently locked in an unspendable burn address to create deflationary scarcity, while the remainder returns to the `REWARD_POOL` to keep the game sustainable.
2. **Live Tokenomics Dashboard (In-App Transparency):**
   - Display a real-time **LUCK36 Supply Monitor / Bảng theo dõi nguồn cung LUCK36** in the app showing: **Max Supply (360M LUCK)**, **Circulating Supply**, **Reward Pool Balance**, and **Total Burned Tokens** (without showing any fiat/USD/VND exchange price or market chart).
3. **Strict Anti-Crypto / Anti-Gambling Boundaries:**
   - **No Blockchain / No External Wallets:** Do NOT integrate Web3 wallets, smart contracts, NFTs, or on-chain withdrawals (strictly prohibited by Apple App Store Guideline 3.1.1 / 3.1.5).
   - **No Peer-to-Peer Transfers:** Disable sending, gifting, trading, or selling `LUCK` tokens between user accounts.
   - **Dynamic Bonus Scaling:** If the `REWARD_POOL` runs low, daily free bonuses automatically scale down proportionally rather than minting new tokens beyond the 360M cap.

---

# 4. STRICT LEGAL & STORE COMPLIANCE FEATURES (APPLE 18+ & MULTI-STORE)
1. **Hard 18+ Age Gate (Bilingual):**
   - On first launch of **LUCK36** (before account creation, ATT tracking prompt, gameplay, ads, or store access), require users to enter their exact **Date of Birth / Ngày tháng năm sinh** using an iOS-native wheel/calendar date picker and confirm they are **18 years or older**.
   - Validate age server-side; block access immediately if age < 18 with localized explanation in English and Vietnamese.
   - Configure **Apple App Store Connect Age Rating to 18+** (Frequent/Intense Simulated Gambling) and support Apple's regional age-assurance APIs, alongside **Google Play IARC 18+ / Simulated Gambling**.
2. **Mandatory No-Cash-Value Disclosures (Both Languages):**
   - Display a persistent disclaimer on the **LUCK36** home screen, Supply Monitor, Token Store, and pre-round confirmation:
     - **EN:** *"For entertainment only (18+). LUCK tokens in LUCK36 are closed-loop virtual game items with a fixed in-game supply. They have no monetary or cryptocurrency value and cannot be withdrawn, traded, or exchanged for cash or prizes."*
     - **VI:** *"Chỉ dành cho mục đích giải trí (18+). Token LUCK trong LUCK36 là vật phẩm ảo khép kín trong trò chơi với tổng cung cố định, không có giá trị tiền tệ hay tiền mã hóa và không thể rút, giao dịch hoặc quy đổi thành tiền mặt hay hiện vật."*
3. **Genuine Free-to-Play Path:**
   - Grant a starting `LUCK` token allocation from the `REWARD_POOL` upon onboarding, plus a **24-hour Daily Free Claim (Điểm danh nhận thưởng hằng ngày)** and **Zero-Balance Free Refill (Hỗ trợ miễn phí khi hết xu)** so players never have to spend money to play **LUCK36**.
4. **Apple StoreKit & Platform Billing Compliance:**
   - Process all token packs, VIP memberships, and "Remove Ads" purchases exclusively via **Apple StoreKit 2** on iOS/iPadOS and native platform billing on Android—never link to external web payment checkout pages inside the app (Apple Guideline 3.1.1).
   - Include a mandatory **"Restore Purchases / Khôi phục giao dịch"** button in the Store and Settings (required by Apple App Review).

---

# 5. CORE GAMEPLAY & APPLE-FIRST USER FLOW (`LUCK36`)
1. **Onboarding & Compliance Gate:**
   - Branded **LUCK36** Launch Screen -> 18+ Date-of-Birth verification (with `EN | VI` switcher) -> Bilingual Terms of Service & Privacy Policy acceptance -> Guest Play / Sign in with Apple / Email / Google -> iOS ATT permission prompt (only after 18+ verification passes).
2. **Main Lobby (iPhone & iPad Responsive UI):**
   - Crafted to Apple Human Interface Guidelines: large readable typography (min 17pt iOS body standard), high-contrast dark/light mode support, min 44x44pt Apple touch targets, subtle haptic taps on button presses, and split-pane layout on iPad.
   - Displays **Personal `LUCK` Balance**, **Live Circulation / Burn Ticker**, **Daily Free Claim Timer**, **Watch Ad for Free LUCK**, **Play LUCK36 CTA**, **Language Toggle (`EN | VI`)**, and **LUCK Store**.
3. **LUCK36 Game Modes:**
   - **Mode A — Classic 36 Pick (Chọn Số 1–36):** Player selects 1 to 5 lucky numbers from the **1–36 tactile grid** with subtle iOS haptic feedback per tap, chooses play amount in `LUCK` tokens, and taps **Draw / Quay Số**.
   - **Mode B — Quick 36 Multiplier (Quay Nhanh Nhân Thưởng):** Instant-draw mode with transparent, fixed virtual token payout multipliers displayed upfront.
   - **Draw & Settlement:** Server generates winning numbers -> Smooth 60/120fps reveal animation -> Atomic ledger transfer (deducting entry to `REWARD_POOL` + `BURNED_SUPPLY`, crediting winnings from `REWARD_POOL`).
4. **Monetization & Storefront (StoreKit 2 + Android Billing):**
   - **Consumable `LUCK` Token Packs (from `STORE_POOL`):** 5 tiers ($0.99 to $49.99, localized automatically in VND/USD by App Store / Google Play storefront) clearly labeled as non-redeemable virtual tokens (`com.luck36.tokens.tier1` through `tier5`).
   - **LUCK36 VIP Club ($6.99/month auto-renewable subscription — `com.luck36.vip.monthly`):** Includes required Apple subscription terms (billing cycle, auto-renewal disclosure, link to Manage Subscriptions in iOS Settings), larger daily `LUCK` token allocation from `REWARD_POOL`, ad-free play, exclusive iOS board themes, and a VIP badge.
   - **Remove Ads ($3.99 non-consumable IAP — `com.luck36.removeads`):** Permanently disables banner/interstitial ads while keeping optional rewarded video ads.
   - **Rewarded Video Ads:** Optional video ads granting `LUCK` tokens from `REWARD_POOL` or a free "Second Chance / Quay Lại Lần 2" redraw.
5. **Audit Log, Rules & Responsible Play:**
   - **Hash-Verified Ledger Explorer (Sổ cái minh bạch LUCK36):** Lets players inspect their personal transaction hashes and verify fair RNG draws.
   - **Odds & Tokenomics Rules Page (Luật chơi & Tỷ lệ):** Bilingual plain-language rules, exact mathematical odds for the 1–36 board, and fixed-supply mechanics.
   - **Responsible Play & Account Deletion (Chơi có trách nhiệm & Xóa tài khoản):** Optional daily `LUCK` play limits, session reminders, and a **1-click in-app Account Deletion flow** (mandatory under Apple App Store Guideline 5.1.1(v)).

---

# 6. DELIVERABLES TO GENERATE STEP-BY-STEP
Build **LUCK36** in the following order, outputting clean, well-documented, runnable code:
1. **Project Structure, iOS/Android Configs, Localization & Database Schema:**
   - Full folder tree + `Info.plist` / `app.json` (configured for `LUCK36`, localized `CFBundleDisplayName`, `NSUserTrackingUsageDescription` in `en` & `vi`, Sign in with Apple entitlements, and iPad orientation support) + Android `AndroidManifest.xml` build config.
   - Complete `en.json` and `vi.json` translation dictionaries branded for **LUCK36**.
   - SQL schema (`users` including `apple_sub`, `preferred_locale`, `system_pools`, `token_ledger` with hash chaining, `game_rounds`, `iap_receipts`, `subscriptions`, `daily_claims`) + genesis migration script minting the exact **360,000,000 LUCK** fixed supply once.
2. **Backend API & Treasury/RNG Engine:**
   - Endpoints for `/auth/verify-age` (>= 18), `/auth/apple`, `/auth/delete-account`, `/tokenomics/stats`, `/tokens/daily-claim`, `/tokens/rewarded-ad`, `/game/play`, `/iap/verify-receipt` (StoreKit 2 JWS + Google Play), and `/user/ledger` with serializable DB locks preventing supply overflow and localized responses (`en`/`vi`).
3. **Apple-First Frontend Application (with Android Support):**
   - Complete bilingual UI screens for **LUCK36** (18+ Age Gate, iPhone/iPad Adaptive Lobby, Live `LUCK` Supply Monitor, Haptic 1–36 Number Selection Board, Animated Draw Screen, StoreKit Token & VIP Store with Restore Purchases, Rules/Odds Modal, Hash-Verified Ledger History, and Settings with Account Deletion).
4. **Apple App Store & Multi-Store Compliance Package:**
   - Draft **Terms of Service** and **Privacy Policy** templates for **LUCK36** in **both English and Vietnamese** (including Apple's standard EULA and auto-renewable subscription disclosures).
   - **Store Submission Guide (Apple Primary + Android Secondary):** Step-by-step App Store Connect setup for **LUCK36** (18+ Age Rating, StoreKit 2 product IDs `com.luck36.*`, App Review notes explaining the closed-loop fixed-supply `LUCK` token model, and localized `en-US` / `vi` App Store metadata), plus Google Play, Samsung Galaxy Store, and Amazon Appstore configuration.