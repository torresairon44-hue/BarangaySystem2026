-- Adds richer incident fields for priority 1 and 2 use cases
ALTER TABLE incidents
  ADD COLUMN IF NOT EXISTS case_id VARCHAR(50) UNIQUE AFTER id,
  ADD COLUMN IF NOT EXISTS severity VARCHAR(30) NULL AFTER incident_type,
  ADD COLUMN IF NOT EXISTS report_date DATETIME NULL AFTER incident_date,
  ADD COLUMN IF NOT EXISTS zone_purok VARCHAR(100) NULL AFTER location,
  ADD COLUMN IF NOT EXISTS reporter_id INT NULL AFTER zone_purok,
  ADD COLUMN IF NOT EXISTS suspect_id INT NULL AFTER respondent_id,
  ADD COLUMN IF NOT EXISTS immediate_action TEXT NULL AFTER description,
  ADD COLUMN IF NOT EXISTS assigned_officer_id INT NULL AFTER immediate_action,
  ADD COLUMN IF NOT EXISTS resolution_method VARCHAR(50) NULL AFTER assigned_officer_id,
  ADD COLUMN IF NOT EXISTS resolution_date DATETIME NULL AFTER resolution_method,
  ADD COLUMN IF NOT EXISTS police_case_number VARCHAR(100) NULL AFTER resolution_date,
  ADD COLUMN IF NOT EXISTS escalated_to_police TINYINT(1) DEFAULT 0 AFTER police_case_number,
  ADD COLUMN IF NOT EXISTS victim_support_needed TEXT NULL AFTER escalated_to_police,
  ADD COLUMN IF NOT EXISTS follow_up_needed TINYINT(1) DEFAULT 0 AFTER victim_support_needed,
  ADD COLUMN IF NOT EXISTS follow_up_date DATETIME NULL AFTER follow_up_needed,
  ADD COLUMN IF NOT EXISTS witness_count INT DEFAULT 0 AFTER follow_up_date,
  ADD COLUMN IF NOT EXISTS remarks TEXT NULL AFTER witness_count,
  ADD COLUMN IF NOT EXISTS recorded_by_id INT NULL AFTER remarks;

ALTER TABLE incidents
  ADD INDEX IF NOT EXISTS idx_incidents_case_id (case_id),
  ADD INDEX IF NOT EXISTS idx_incidents_reporter (reporter_id),
  ADD INDEX IF NOT EXISTS idx_incidents_suspect (suspect_id),
  ADD INDEX IF NOT EXISTS idx_incidents_status (status);
