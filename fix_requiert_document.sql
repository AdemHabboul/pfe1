-- Fix for requiert_document column
-- First, allow NULL values temporarily
ALTER TABLE etapes MODIFY COLUMN requiert_document BOOLEAN NULL;

-- Update existing rows to have default value false
UPDATE etapes SET requiert_document = false WHERE requiert_document IS NULL;

-- Now add the NOT NULL constraint back
ALTER TABLE etapes MODIFY COLUMN requiert_document BOOLEAN NOT NULL DEFAULT false;

-- Do the same for checklist table
ALTER TABLE checklist MODIFY COLUMN requiert_document BOOLEAN NULL;
UPDATE checklist SET requiert_document = false WHERE requiert_document IS NULL;
ALTER TABLE checklist MODIFY COLUMN requiert_document BOOLEAN NOT NULL DEFAULT false;
