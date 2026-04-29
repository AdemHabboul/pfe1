-- Migration script to add manager_id foreign key relationship to users table
-- This replaces the string-based manager field with a proper foreign key relationship

-- Step 1: Add the new manager_id column
ALTER TABLE users 
ADD COLUMN manager_id BIGINT,
ADD CONSTRAINT fk_user_manager 
FOREIGN KEY (manager_id) REFERENCES users(id) ON DELETE SET NULL;

-- Step 2: Create an index for better performance
CREATE INDEX idx_user_manager_id ON users(manager_id);

-- Step 3: Migrate existing data (if any)
-- This script attempts to match existing manager names to user records
-- You may need to adjust this based on your actual data

-- Example migration (you'll need to customize this based on your data):
-- UPDATE users u1 
-- SET manager_id = (
--     SELECT u2.id 
--     FROM users u2 
--     WHERE CONCAT(u2.prenom, ' ', u2.nom) = u1.manager 
--     LIMIT 1
-- )
-- WHERE u1.manager IS NOT NULL AND u1.manager != '';

-- Step 4: (Optional) Drop the old manager column after confirming migration worked
-- ALTER TABLE users DROP COLUMN manager;

-- Step 5: Add constraint to ensure manager exists and has appropriate role
-- ALTER TABLE users 
-- ADD CONSTRAINT chk_manager_role 
-- CHECK (manager_id IS NULL OR 
--       manager_id IN (
--           SELECT id FROM users WHERE role IN ('MANAGER', 'ADMINISTRATEUR')
--       ));
