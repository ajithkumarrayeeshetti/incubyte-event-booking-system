-- Add createdAt and updatedAt columns to Event table
-- These columns exist in the Prisma schema but were missing from the initial migration

-- Add createdAt column with default value
ALTER TABLE "Event" ADD COLUMN "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- Add updatedAt column with default value and trigger for auto-update
ALTER TABLE "Event" ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- Create trigger function to auto-update updatedAt
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW."updatedAt" = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger on Event table
CREATE TRIGGER update_event_updated_at
BEFORE UPDATE ON "Event"
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();