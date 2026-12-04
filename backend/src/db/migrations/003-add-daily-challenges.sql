-- Add daily challenges tables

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
  UNIQUE(user_id, challenge_id, progress_date)
);

CREATE INDEX IF NOT EXISTS idx_user_challenge_progress_user_id ON user_challenge_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_user_challenge_progress_date ON user_challenge_progress(progress_date);
CREATE INDEX IF NOT EXISTS idx_user_challenge_progress_completed ON user_challenge_progress(completed);

-- Insert default daily challenges
INSERT INTO daily_challenges (challenge_type, title, description, objective, reward_tokens, reward_passes, difficulty) VALUES
  ('win_3_games', 'Win 3 Games', 'Win 3 games today', 3, 10000, 0, 'easy'),
  ('earn_500k', 'Earn 500K Tokens', 'Earn 500,000 tokens today', 500000, 25000, 1, 'hard'),
  ('use_draw_passes', 'Use All Draw Passes', 'Use all 3 free Draw Passes', 3, 15000, 0, 'normal'),
  ('match_4_numbers', 'Match 4+ Numbers', 'Match 4 or more numbers in a single game', 1, 20000, 1, 'hard'),
  ('consecutive_wins', '2 Consecutive Wins', 'Achieve 2 consecutive wins', 2, 5000, 0, 'easy'),
  ('play_10_games', 'Play 10 Games', 'Complete 10 games today', 10, 8000, 0, 'normal')
ON CONFLICT (challenge_type) DO NOTHING;
