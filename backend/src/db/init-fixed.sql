-- LUCK36 Database Schema (Fixed)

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
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS system_pools (
  id SERIAL PRIMARY KEY,
  treasury_total BIGINT NOT NULL DEFAULT 360000000,
  circulating_supply BIGINT NOT NULL DEFAULT 0,
  reward_pool BIGINT NOT NULL DEFAULT 180000000,
  store_pool BIGINT NOT NULL DEFAULT 90000000,
  burned_supply BIGINT NOT NULL DEFAULT 0,
  last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS user_balances (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  balance BIGINT NOT NULL DEFAULT 0,
  reserved_balance BIGINT NOT NULL DEFAULT 0,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS user_draw_passes (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  balance INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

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
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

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
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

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
  verified_at TIMESTAMP
);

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
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS ads_purchases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  transaction_id VARCHAR(255) NOT NULL UNIQUE,
  platform VARCHAR(50) NOT NULL,
  purchased_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS daily_claims (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  claim_date DATE NOT NULL,
  amount BIGINT NOT NULL,
  claimed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  ledger_id BIGINT REFERENCES token_ledger(id),
  UNIQUE(user_id, claim_date)
);

CREATE TABLE IF NOT EXISTS free_refills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  refill_date DATE NOT NULL,
  amount BIGINT NOT NULL,
  refilled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  ledger_id BIGINT REFERENCES token_ledger(id),
  UNIQUE(user_id, refill_date)
);

CREATE TABLE IF NOT EXISTS audit_log (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  action VARCHAR(255) NOT NULL,
  resource_type VARCHAR(100) NOT NULL,
  resource_id VARCHAR(255),
  details JSONB,
  ip_address VARCHAR(45),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_apple_sub ON users(apple_sub);
CREATE INDEX IF NOT EXISTS idx_users_google_id ON users(google_id);
CREATE INDEX IF NOT EXISTS idx_users_created_at ON users(created_at);
CREATE INDEX IF NOT EXISTS idx_user_balances_updated_at ON user_balances(updated_at);
CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON subscriptions(status);
CREATE INDEX IF NOT EXISTS idx_token_ledger_user_id ON token_ledger(user_id);
CREATE INDEX IF NOT EXISTS idx_token_ledger_created_at ON token_ledger(created_at);
CREATE INDEX IF NOT EXISTS idx_game_rounds_user_id ON game_rounds(user_id);
CREATE INDEX IF NOT EXISTS idx_game_rounds_created_at ON game_rounds(created_at);
