-- Migration 006: Add System Settings Table
-- Store system-wide configuration settings

CREATE TABLE IF NOT EXISTS system_settings (
  id INT PRIMARY KEY AUTO_INCREMENT,
  setting_key VARCHAR(100) NOT NULL UNIQUE,
  setting_value TEXT,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  updated_by_id INT DEFAULT NULL,
  FOREIGN KEY (updated_by_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Insert default settings
INSERT INTO system_settings (setting_key, setting_value) VALUES
('maintenance_mode', 'false'),
('auto_backup', 'true'),
('email_notifications', 'true'),
('sms_notifications', 'false')
ON DUPLICATE KEY UPDATE setting_value=VALUES(setting_value);

CREATE INDEX idx_system_settings_key ON system_settings(setting_key);
