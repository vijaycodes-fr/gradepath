import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function updateAttendanceSchema() {
  try {
    console.log("Dropping old Attendance table...");
    
    // Drop the table and recreate it
    await prisma.$executeRawUnsafe(`
      DROP TABLE IF EXISTS "Attendance" CASCADE;
    `);
    
    console.log("Creating new Attendance table...");
    
    // Create new table with day-based structure
    await prisma.$executeRawUnsafe(`
      CREATE TABLE "Attendance" (
        "id" TEXT NOT NULL,
        "studentId" TEXT NOT NULL,
        "subject" TEXT NOT NULL,
        "date" DATE NOT NULL,
        "present" BOOLEAN NOT NULL DEFAULT true,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        
        CONSTRAINT "Attendance_pkey" PRIMARY KEY ("id")
      )
    `);
    
    // Add foreign key
    await prisma.$executeRawUnsafe(`
      ALTER TABLE "Attendance" 
      ADD CONSTRAINT "Attendance_studentId_fkey" 
      FOREIGN KEY ("studentId") REFERENCES "Student"("id") ON DELETE RESTRICT ON UPDATE CASCADE
    `);
    
    // Add indexes (one at a time)
    await prisma.$executeRawUnsafe(`CREATE INDEX "Attendance_studentId_idx" ON "Attendance"("studentId")`);
    await prisma.$executeRawUnsafe(`CREATE INDEX "Attendance_date_idx" ON "Attendance"("date")`);
    await prisma.$executeRawUnsafe(`CREATE INDEX "Attendance_studentId_date_idx" ON "Attendance"("studentId", "date")`);
    
    // Add unique constraint
    await prisma.$executeRawUnsafe(`
      ALTER TABLE "Attendance" 
      ADD CONSTRAINT "Attendance_studentId_subject_date_key" 
      UNIQUE ("studentId", "subject", "date")
    `);
    
    console.log("✅ Attendance table updated successfully!");
  } catch (error) {
    console.error("❌ Error updating Attendance table:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

updateAttendanceSchema();

