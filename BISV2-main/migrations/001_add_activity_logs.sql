-- Migration: Add activity_logs table
-- Run this SQL to add activity logging to your database

CREATE TABLE IF NOT EXISTS activity_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  username VARCHAR(100) DEFAULT 'Anonymous',
  action VARCHAR(255) NOT NULL,
  details TEXT,
  ip_address VARCHAR(45),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user_id (user_id),
  INDEX idx_created_at (created_at),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Add indexes for better performance
CREATE INDEX idx_username ON activity_logs(username);
CREATE INDEX idx_action ON activity_logs(action);

-- Optional: Add a view for recent activities summary
CREATE OR REPLACE VIEW recent_activities AS
SELECT 
  id,
  username,
  action,
  created_at as timestamp,
  DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s') as formatted_time
FROM activity_logs
ORDER BY created_at DESC
LIMIT 100;
