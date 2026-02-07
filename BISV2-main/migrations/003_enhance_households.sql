-- Adds richer barangay household fields for priority 1 and 2 use cases
ALTER TABLE households
  ADD COLUMN IF NOT EXISTS household_code VARCHAR(50) UNIQUE AFTER id,
  ADD COLUMN IF NOT EXISTS household_head_id INT NULL AFTER household_code,
  ADD COLUMN IF NOT EXISTS barangay_zone VARCHAR(50) NULL AFTER purok,
  ADD COLUMN IF NOT EXISTS status VARCHAR(30) DEFAULT 'active' AFTER barangay_zone,
  ADD COLUMN IF NOT EXISTS income_level VARCHAR(30) NULL AFTER status,
  ADD COLUMN IF NOT EXISTS housing_type VARCHAR(30) NULL AFTER income_level,
  ADD COLUMN IF NOT EXISTS classification VARCHAR(30) NULL AFTER housing_type,
  ADD COLUMN IF NOT EXISTS is_4ps_beneficiary TINYINT(1) DEFAULT 0 AFTER classification,
  ADD COLUMN IF NOT EXISTS has_senior TINYINT(1) DEFAULT 0 AFTER is_4ps_beneficiary,
  ADD COLUMN IF NOT EXISTS has_pwd TINYINT(1) DEFAULT 0 AFTER has_senior,
  ADD COLUMN IF NOT EXISTS is_indigent TINYINT(1) DEFAULT 0 AFTER has_pwd,
  ADD COLUMN IF NOT EXISTS water_access TINYINT(1) DEFAULT 0 AFTER is_indigent,
  ADD COLUMN IF NOT EXISTS electricity_access TINYINT(1) DEFAULT 0 AFTER water_access,
  ADD COLUMN IF NOT EXISTS date_registered DATETIME NULL AFTER electricity_access,
  ADD COLUMN IF NOT EXISTS last_verified_at DATETIME NULL AFTER date_registered,
  ADD COLUMN IF NOT EXISTS notes TEXT NULL AFTER last_verified_at;

ALTER TABLE households
  ADD INDEX IF NOT EXISTS idx_households_head (household_head_id);
