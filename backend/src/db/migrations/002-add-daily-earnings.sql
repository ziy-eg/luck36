-- Add daily earnings table for leaderboard

CREATE TABLE IF NOT EXISTS daily_earnings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  earnings_date DATE NOT NULL,
  total_earned BIGINT NOT NULL DEFAULT 0,
  games_played INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, earnings_date)
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_daily_earnings_user_id ON daily_earnings(user_id);
CREATE INDEX IF NOT EXISTS idx_daily_earnings_date ON daily_earnings(earnings_date);
CREATE INDEX IF NOT EXISTS idx_daily_earnings_total ON daily_earnings(total_earned DESC);
