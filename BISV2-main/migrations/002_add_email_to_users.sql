-- Add email column to users table
ALTER TABLE users 
ADD COLUMN email VARCHAR(255) UNIQUE DEFAULT NULL AFTER username;

-- Create index on email for faster lookups
CREATE INDEX idx_users_email ON users(email);
