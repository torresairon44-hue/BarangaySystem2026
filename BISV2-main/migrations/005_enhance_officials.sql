-- Migration 005: Enhance Officials with Contact Info and Term Details
-- Add essential fields for officials record-keeping

ALTER TABLE officials
ADD COLUMN contact_no VARCHAR(50) DEFAULT NULL AFTER signature_path,
ADD COLUMN email VARCHAR(100) DEFAULT NULL AFTER contact_no,
ADD COLUMN term_start DATE DEFAULT NULL AFTER email,
ADD COLUMN term_end DATE DEFAULT NULL AFTER term_start,
ADD COLUMN status VARCHAR(50) DEFAULT 'Active' AFTER term_end,
ADD COLUMN office_location VARCHAR(255) DEFAULT NULL AFTER status,
ADD COLUMN remarks TEXT DEFAULT NULL AFTER office_location;

-- Add indexes for common queries
CREATE INDEX idx_officials_status ON officials(status);
CREATE INDEX idx_officials_position ON officials(position);
