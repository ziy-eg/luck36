-- Initial system setup migration

-- Insert initial system pool state
INSERT INTO system_pools (
  treasury_total,
  circulating_supply,
  reward_pool,
  store_pool,
  burned_supply
) VALUES (
  360000000,  -- 360M total supply
  0,          -- 0 circulating initially
  180000000,  -- 50% to reward pool
  90000000,   -- 25% to store pool
  0           -- 0 burned initially
) ON CONFLICT DO NOTHING;

-- Initialize audit log entry
INSERT INTO audit_log (
  action,
  resource_type,
  resource_id,
  details
) VALUES (
  'SYSTEM_INIT',
  'SYSTEM',
  'genesis',
  jsonb_build_object(
    'total_supply', 360000000,
    'timestamp', NOW(),
    'version', '1.0.0'
  )
);

-- Log successful initialization
SELECT 'System initialized successfully' as status;
