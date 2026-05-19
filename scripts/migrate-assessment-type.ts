/**
 * Migration Script: Set assessmentType to 'IA-1' for all existing marks
 * 
 * This script migrates all existing marks that have NULL assessmentType
 * to 'IA-1' so they appear in the assessment-based UI.
 * 
 * Run: npx ts-node scripts/migrate-assessment-type.ts
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function migrateAssessmentType() {
  try {
    console.log("🔄 Starting assessmentType migration...");

    // First, check how many marks have NULL assessmentType
    const nullCount = await prisma.$queryRaw<Array<{ count: bigint }>>`
      SELECT COUNT(*)::int as count
      FROM "Mark"
      WHERE "assessmentType" IS NULL
    `;

    const count = Number(nullCount[0]?.count || 0);
    console.log(`📊 Found ${count} marks with NULL assessmentType`);

    if (count === 0) {
      console.log("✅ No marks to migrate. All marks already have assessmentType.");
      return;
    }

    // Update all NULL assessmentType to 'IA-1'
    const result = await prisma.$executeRawUnsafe(`
      UPDATE "Mark"
      SET "assessmentType" = 'IA-1'
      WHERE "assessmentType" IS NULL
    `);

    console.log(`✅ Successfully migrated ${result} marks to assessmentType 'IA-1'`);

    // Verify the migration
    const remainingNull = await prisma.$queryRaw<Array<{ count: bigint }>>`
      SELECT COUNT(*)::int as count
      FROM "Mark"
      WHERE "assessmentType" IS NULL
    `;

    const remaining = Number(remainingNull[0]?.count || 0);
    if (remaining === 0) {
      console.log("✅ Migration verified: All marks now have assessmentType");
    } else {
      console.warn(`⚠️  Warning: ${remaining} marks still have NULL assessmentType`);
    }

    // Show distribution by assessmentType
    const distribution = await prisma.$queryRaw<Array<{ assessmentType: string; count: bigint }>>`
      SELECT "assessmentType", COUNT(*)::int as count
      FROM "Mark"
      GROUP BY "assessmentType"
      ORDER BY "assessmentType"
    `;

    console.log("\n📈 Marks distribution by assessmentType:");
    distribution.forEach((row) => {
      console.log(`   ${row.assessmentType || "(NULL)"}: ${row.count} marks`);
    });

    console.log("\n✅ Migration completed successfully!");
  } catch (error) {
    console.error("❌ Migration failed:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run migration
migrateAssessmentType()
  .then(() => {
    console.log("✨ Migration script finished");
    process.exit(0);
  })
  .catch((error) => {
    console.error("💥 Migration script failed:", error);
    process.exit(1);
  });

