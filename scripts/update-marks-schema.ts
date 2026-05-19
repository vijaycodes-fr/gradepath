import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function updateMarksSchema() {
  try {
    console.log("Updating Mark table schema...");
    
    // Add new columns if they don't exist
    await prisma.$executeRawUnsafe(`
      DO $$ 
      BEGIN
        -- Add assessmentType column if it doesn't exist
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns 
          WHERE table_name = 'Mark' AND column_name = 'assessmentType'
        ) THEN
          ALTER TABLE "Mark" ADD COLUMN "assessmentType" TEXT;
        END IF;
        
        -- Add marks column if it doesn't exist
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns 
          WHERE table_name = 'Mark' AND column_name = 'marks'
        ) THEN
          ALTER TABLE "Mark" ADD COLUMN "marks" INTEGER;
        END IF;
      END $$;
    `);
    
    // Drop old unique constraint if it exists
    await prisma.$executeRawUnsafe(`
      DO $$ 
      BEGIN
        IF EXISTS (
          SELECT 1 FROM pg_constraint 
          WHERE conname = 'Mark_studentId_subject_key'
        ) THEN
          ALTER TABLE "Mark" DROP CONSTRAINT "Mark_studentId_subject_key";
        END IF;
      END $$;
    `);
    
    // Add new unique constraint
    await prisma.$executeRawUnsafe(`
      DO $$ 
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint 
          WHERE conname = 'Mark_studentId_subject_assessmentType_key'
        ) THEN
          ALTER TABLE "Mark" 
          ADD CONSTRAINT "Mark_studentId_subject_assessmentType_key" 
          UNIQUE ("studentId", "subject", "assessmentType");
        END IF;
      END $$;
    `);
    
    // Add index for assessmentType queries
    await prisma.$executeRawUnsafe(`
      CREATE INDEX IF NOT EXISTS "Mark_studentId_assessmentType_idx" 
      ON "Mark"("studentId", "assessmentType");
    `);
    
    console.log("✅ Mark table schema updated successfully!");
  } catch (error) {
    console.error("❌ Error updating Mark table:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

updateMarksSchema();














