-- LUCK36 Database Schema

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE,
  apple_sub VARCHAR(255) UNIQUE,
  google_id VARCHAR(255) UNIQUE,
  date_of_birth DATE NOT NULL,
  age_verified BOOLEAN DEFAULT FALSE,
  age_verified_at TIMESTAMP,
  preferred_locale VARCHAR(10) DEFAULT 'en',
  is_guest BOOLEAN DEFAULT FALSE,
  account_deleted BOOLEAN DEFAULT FALSE,
  account_deleted_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CHECK (age_verified OR is_guest)
);

-- System pools (treasury tracking)
CREATE TABLE IF NOT EXISTS system_pools (
  id SERIAL PRIMARY KEY,
  treasury_total BIGINT NOT NULL DEFAULT 360000000,
  circulating_supply BIGINT NOT NULL DEFAULT 0,
  reward_pool BIGINT NOT NULL DEFAULT 90000000,
  store_pool BIGINT NOT NULL DEFAULT 180000000,
  burned_supply BIGINT NOT NULL DEFAULT 0,
  last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT valid_supply CHECK (circulating_supply + reward_pool + store_pool + burned_supply <= treasury_total)
);

-- User balances (denormalized for quick access)
CREATE TABLE IF NOT EXISTS user_balances (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  balance BIGINT NOT NULL DEFAULT 0,
  reserved_balance BIGINT NOT NULL DEFAULT 0,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT non_negative_balance CHECK (balance >= 0 AND reserved_balance >= 0)
);

-- User draw passes
CREATE TABLE IF NOT EXISTS user_draw_passes (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  balance INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT non_negative_passes CHECK (balance >= 0)
);

-- Immutable token ledger (append-only)
CREATE TABLE IF NOT EXISTS token_ledger (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  transaction_type VARCHAR(50) NOT NULL,
  amount BIGINT NOT NULL,
  previous_balance BIGINT NOT NULL,
  new_balance BIGINT NOT NULL,
  reference_id VARCHAR(255),
  reference_type VARCHAR(50),
  metadata JSONB,
  previous_hash VARCHAR(64),
  tx_hash VARCHAR(64) NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user_id (user_id),
  INDEX idx_created_at (created_at),
  INDEX idx_tx_hash (tx_hash)
);

-- Game rounds
CREATE TABLE IF NOT EXISTS game_rounds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  game_mode VARCHAR(50) NOT NULL,
  selected_numbers INTEGER[] NOT NULL,
  wager_amount BIGINT NOT NULL,
  payment_method VARCHAR(50) NOT NULL,
  winning_numbers INTEGER[] NOT NULL,
  payout BIGINT NOT NULL,
  result VARCHAR(50) NOT NULL,
  ledger_id BIGINT REFERENCES token_ledger(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user_id (user_id),
  INDEX idx_created_at (created_at)
);

-- IAP receipts
CREATE TABLE IF NOT EXISTS iap_receipts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id VARCHAR(255) NOT NULL,
  transaction_id VARCHAR(255) NOT NULL UNIQUE,
  receipt_data TEXT NOT NULL,
  platform VARCHAR(50) NOT NULL,
  verified BOOLEAN DEFAULT FALSE,
  verification_error TEXT,
  tokens_applied BIGINT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  verified_at TIMESTAMP,
  INDEX idx_user_id (user_id),
  INDEX idx_transaction_id (transaction_id)
);

-- VIP Subscriptions
CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  subscription_type VARCHAR(50) NOT NULL,
  status VARCHAR(50) NOT NULL,
  product_id VARCHAR(255) NOT NULL,
  subscription_id VARCHAR(255),
  original_transaction_id VARCHAR(255),
  expires_at TIMESTAMP,
  auto_renew BOOLEAN DEFAULT TRUE,
  canceled_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user_id (user_id),
  INDEX idx_expires_at (expires_at)
);

-- Remove ads purchases
CREATE TABLE IF NOT EXISTS ads_purchases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  transaction_id VARCHAR(255) NOT NULL UNIQUE,
  platform VARCHAR(50) NOT NULL,
  purchased_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Daily claims
CREATE TABLE IF NOT EXISTS daily_claims (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  claim_date DATE NOT NULL,
  amount BIGINT NOT NULL,
  claimed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  ledger_id BIGINT REFERENCES token_ledger(id),
  UNIQUE(user_id, claim_date),
  INDEX idx_user_id (user_id),
  INDEX idx_claim_date (claim_date)
);

-- Free refill tracking
CREATE TABLE IF NOT EXISTS free_refills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  refill_date DATE NOT NULL,
  amount BIGINT NOT NULL,
  refilled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  ledger_id BIGINT REFERENCES token_ledger(id),
  UNIQUE(user_id, refill_date),
  INDEX idx_user_id (user_id),
  INDEX idx_refill_date (refill_date)
);

-- Daily challenges configuration
CREATE TABLE IF NOT EXISTS daily_challenges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  challenge_type VARCHAR(50) NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  objective INTEGER NOT NULL,
  reward_tokens BIGINT DEFAULT 0,
  reward_passes INTEGER DEFAULT 0,
  difficulty VARCHAR(20) DEFAULT 'normal',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(challenge_type)
);

-- User daily challenge progress
CREATE TABLE IF NOT EXISTS user_challenge_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  challenge_id UUID NOT NULL REFERENCES daily_challenges(id) ON DELETE CASCADE,
  progress_date DATE NOT NULL,
  current_progress INTEGER NOT NULL DEFAULT 0,
  completed BOOLEAN DEFAULT FALSE,
  claimed BOOLEAN DEFAULT FALSE,
  completed_at TIMESTAMP,
  claimed_at TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, challenge_id, progress_date),
  INDEX idx_user_id (user_id),
  INDEX idx_progress_date (progress_date),
  INDEX idx_completed (completed)
);

-- Daily earnings for leaderboard
CREATE TABLE IF NOT EXISTS daily_earnings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  earnings_date DATE NOT NULL,
  total_earned BIGINT NOT NULL DEFAULT 0,
  games_played INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, earnings_date),
  INDEX idx_user_id (user_id),
  INDEX idx_earnings_date (earnings_date),
  INDEX idx_total_earned (total_earned DESC)
);

-- Audit log
CREATE TABLE IF NOT EXISTS audit_log (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  action VARCHAR(255) NOT NULL,
  resource_type VARCHAR(100) NOT NULL,
  resource_id VARCHAR(255),
  details JSONB,
  ip_address VARCHAR(45),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user_id (user_id),
  INDEX idx_created_at (created_at)
);

-- Indexes for common queries
CREATE INDEX idx_users_apple_sub ON users(apple_sub);
CREATE INDEX idx_users_google_id ON users(google_id);
CREATE INDEX idx_users_created_at ON users(created_at);
CREATE INDEX idx_user_balances_updated_at ON user_balances(updated_at);
CREATE INDEX idx_subscriptions_status ON subscriptions(status);

-- Views for analytics
CREATE OR REPLACE VIEW tokenomics_summary AS
SELECT
  (SELECT COUNT(*) FROM users WHERE account_deleted = FALSE) as total_players,
  (SELECT COUNT(*) FROM users WHERE account_deleted = FALSE AND is_guest = TRUE) as guest_players,
  (SELECT SUM(balance) FROM user_balances) as circulating_supply,
  (SELECT reward_pool FROM system_pools LIMIT 1) as reward_pool,
  (SELECT burned_supply FROM system_pools LIMIT 1) as burned_supply,
  (SELECT COUNT(*) FROM game_rounds WHERE DATE(created_at) = CURRENT_DATE) as today_plays,
  (SELECT COUNT(*) FROM subscriptions WHERE status = 'active') as active_vip;

-- Grants for app user (principle of least privilege)
-- GRANT SELECT ON system_pools, users, user_balances, user_draw_passes, game_rounds TO luck36_app;
-- GRANT INSERT ON token_ledger, game_rounds, daily_claims, free_refills, audit_log TO luck36_app;
-- GRANT UPDATE ON user_balances, user_draw_passes TO luck36_app;
