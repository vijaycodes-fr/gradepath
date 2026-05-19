import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcrypt";

const prisma = new PrismaClient();

/**
 * Seed LeetCode usernames for specific students
 * Maps student registerNumber to LeetCode username
 */
async function seedLeetCodeUsernames() {
  try {
    console.log("Seeding LeetCode usernames...\n");

    // Mapping: registerNumber or name -> leetcodeUsername
    // You can use either registerNumber or name to find students
    const usernameMappings: Array<{
      registerNumber?: string;
      name?: string;
      leetcodeUsername: string;
    }> = [
      // Option 1: Find by registerNumber
      { registerNumber: "samandrew", leetcodeUsername: "notshakti" },
      // Option 2: Find by name (if registerNumber is not known)
      { name: "sam andrew", leetcodeUsername: "Sham_Andrew" },
      { name: "shanjay", leetcodeUsername: "shanjaycr7" },
      // { name: "Some Student Name", leetcodeUsername: "prieyan" },
    ];

    for (const mapping of usernameMappings) {
      // Find student by registerNumber or name
      let student = null;
      
      if (mapping.registerNumber) {
        student = await prisma.student.findUnique({
          where: { registerNumber: mapping.registerNumber },
        });
      } else if (mapping.name) {
        const students = await prisma.student.findMany({
          where: { name: { contains: mapping.name, mode: "insensitive" } },
        });
        if (students.length > 0) {
          student = students[0];
          console.log(`Found student by name: ${student.registerNumber}`);
        }
      }

      if (!student) {
        const searchTerm = mapping.registerNumber || mapping.name || "unknown";
        console.log(`⚠️  Student "${searchTerm}" not found. Skipping...`);
        continue;
      }

      // Check if LeetCodeStats already exists
      const existing = await prisma.leetCodeStats.findUnique({
        where: { studentId: student.id },
      });

      if (existing) {
        // Update existing username
        await prisma.leetCodeStats.update({
          where: { studentId: student.id },
          data: { username: mapping.leetcodeUsername },
        });
        console.log(`✅ Updated LeetCode username for ${mapping.registerNumber}: ${mapping.leetcodeUsername}`);
      } else {
        // Create new LeetCodeStats
        await prisma.leetCodeStats.create({
          data: {
            studentId: student.id,
            username: mapping.leetcodeUsername,
            totalSolved: 0,
            easySolved: 0,
            mediumSolved: 0,
            hardSolved: 0,
          },
        });
        console.log(`✅ Created LeetCode username for ${mapping.registerNumber}: ${mapping.leetcodeUsername}`);
      }
    }

    // If you need to assign "prieyan" to a specific student, add it to usernameMappings above
    // Example: { registerNumber: "STUDENT_REG_NUM", leetcodeUsername: "prieyan" }

    console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("✅ LeetCode username seeding completed!");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

    // Display all students with LeetCode usernames
    const allLeetCodeUsers = await prisma.leetCodeStats.findMany({
      include: {
        student: {
          select: {
            registerNumber: true,
            name: true,
          },
        },
      },
    });

    console.log("📋 Current LeetCode username mappings:");
    allLeetCodeUsers.forEach((stats) => {
      console.log(
        `   ${stats.student.registerNumber} (${stats.student.name || "No name"}) → ${stats.username}`,
      );
    });

  } catch (error) {
    console.error("❌ Error seeding LeetCode usernames:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

seedLeetCodeUsernames();

