import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

/**
 * List all students to help identify which ones to map to LeetCode usernames
 */
async function listStudents() {
  try {
    console.log("Listing all students...\n");

    const students = await prisma.student.findMany({
      include: {
        user: {
          select: {
            email: true,
          },
        },
        leetCodeStats: {
          select: {
            username: true,
          },
        },
      },
      orderBy: {
        registerNumber: "asc",
      },
    });

    if (students.length === 0) {
      console.log("❌ No students found in database!");
      return;
    }

    console.log(`Found ${students.length} student(s):\n`);
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("Register Number | Name                | Email                    | LeetCode Username");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

    students.forEach((student) => {
      const regNum = student.registerNumber.padEnd(15);
      const name = (student.name || "No name").padEnd(20);
      const email = (student.user?.email || "N/A").padEnd(25);
      const leetcode = student.leetCodeStats?.username || "Not set";
      console.log(`${regNum} | ${name} | ${email} | ${leetcode}`);
    });

    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

    // Show students without LeetCode usernames
    const withoutLeetCode = students.filter((s) => !s.leetCodeStats);
    if (withoutLeetCode.length > 0) {
      console.log(`📋 ${withoutLeetCode.length} student(s) without LeetCode username:`);
      withoutLeetCode.forEach((s) => {
        console.log(`   - ${s.registerNumber} (${s.name || "No name"})`);
      });
      console.log("");
    }

  } catch (error) {
    console.error("❌ Error listing students:", error);
  } finally {
    await prisma.$disconnect();
  }
}

listStudents();

