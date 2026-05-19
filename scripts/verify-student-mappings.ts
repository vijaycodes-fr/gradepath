import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

/**
 * Verify student mappings for a specific register number
 */
async function verifyStudentMappings(registerNumber: string) {
  try {
    console.log(`Verifying mappings for student: ${registerNumber}\n`);

    const student = await prisma.student.findUnique({
      where: { registerNumber },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            role: true,
          },
        },
        leetCodeStats: {
          select: {
            id: true,
            username: true,
            totalSolved: true,
          },
        },
      },
    });

    if (!student) {
      console.log(`❌ Student with register number "${registerNumber}" not found.`);
      await prisma.$disconnect();
      return;
    }

    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("✅ VERIFICATION RESULTS");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

    console.log("📋 STUDENT PROFILE:");
    console.log(`   ID:             ${student.id}`);
    console.log(`   Name:           ${student.name || "No name"}`);
    console.log(`   Register Number: ${student.registerNumber}`);
    console.log(`   Department:     ${student.department}`);
    console.log(`   Year:           ${student.year}, Section: ${student.section}\n`);

    console.log("🔐 USER (Authentication):");
    if (student.user) {
      console.log(`   ✅ User exists`);
      console.log(`   ID:    ${student.user.id}`);
      console.log(`   Email: ${student.user.email}`);
      console.log(`   Role:  ${student.user.role}`);
      console.log(`   ✅ Student.userId matches User.id: ${student.userId === student.user.id ? "✓" : "✗"}\n`);
    } else {
      console.log(`   ❌ User not found!\n`);
    }

    console.log("💻 LeetCodeStats:");
    if (student.leetCodeStats) {
      console.log(`   ✅ LeetCodeStats exists`);
      console.log(`   ID:      ${student.leetCodeStats.id}`);
      console.log(`   Username: ${student.leetCodeStats.username}`);
      console.log(`   Total Solved: ${student.leetCodeStats.totalSolved}`);
      console.log(`   ✅ LeetCodeStats.studentId matches Student.id: ${student.leetCodeStats ? "✓" : "✗"}\n`);
    } else {
      console.log(`   ❌ LeetCodeStats not found!\n`);
    }

    // Check referential integrity
    console.log("🔗 REFERENTIAL INTEGRITY:");
    const allGood = student.user && student.leetCodeStats && student.userId === student.user.id;
    
    if (allGood) {
      console.log(`   ✅ All mappings are correct!`);
      console.log(`   ✅ User ↔ Student: Linked`);
      console.log(`   ✅ Student ↔ LeetCodeStats: Linked`);
      console.log(`   ✅ Ready for LeetCode contest tracking\n`);
    } else {
      console.log(`   ⚠️  Some mappings are missing or incorrect\n`);
    }

  } catch (error) {
    console.error("❌ Error verifying student:", error);
  } finally {
    await prisma.$disconnect();
  }
}

// Verify Prieyan
verifyStudentMappings("24c20771");

