import { PrismaClient, Role } from "@prisma/client";
import * as bcrypt from "bcrypt";

const prisma = new PrismaClient();

/**
 * Add a student with full mappings including LeetCode username
 * This script creates:
 * 1. User record (authentication)
 * 2. Student record (profile)
 * 3. LeetCodeStats record (contest tracking)
 */
async function addStudentWithLeetCode() {
  try {
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("Adding Student with LeetCode Mapping");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

    // Student details
    const studentData = {
      name: "Prieyan",
      registerNumber: "24c20771",
      email: "prieyan@college.edu",
      leetcodeUsername: "prieyan",
      // Default values - adjust as needed
      department: "CSE",
      year: 2,
      section: "A",
      password: "prieyan123", // Default password
    };

    console.log(`Student Details:`);
    console.log(`  Name: ${studentData.name}`);
    console.log(`  Register Number: ${studentData.registerNumber}`);
    console.log(`  Email: ${studentData.email}`);
    console.log(`  LeetCode Username: ${studentData.leetcodeUsername}\n`);

    // Check if student with this register number already exists
    const existingStudent = await prisma.student.findUnique({
      where: { registerNumber: studentData.registerNumber },
      include: {
        user: true,
        leetCodeStats: true,
      },
    });

    if (existingStudent) {
      console.log(`ℹ️  Student with register number "${studentData.registerNumber}" already exists.`);
      console.log(`   Name: ${existingStudent.name || "No name"}`);
      console.log(`   User ID: ${existingStudent.userId}\n`);

      // Update LeetCodeStats if needed
      if (existingStudent.leetCodeStats) {
        if (existingStudent.leetCodeStats.username !== studentData.leetcodeUsername) {
          await prisma.leetCodeStats.update({
            where: { studentId: existingStudent.id },
            data: { username: studentData.leetcodeUsername },
          });
          console.log(`✅ Updated LeetCode username: ${studentData.leetcodeUsername}`);
        } else {
          console.log(`ℹ️  LeetCode username already set: ${studentData.leetcodeUsername}`);
        }
      } else {
        // Create LeetCodeStats
        await prisma.leetCodeStats.create({
          data: {
            studentId: existingStudent.id,
            username: studentData.leetcodeUsername,
            totalSolved: 0,
            easySolved: 0,
            mediumSolved: 0,
            hardSolved: 0,
          },
        });
        console.log(`✅ Created LeetCodeStats with username: ${studentData.leetcodeUsername}`);
      }

      // Update student name if different
      if (existingStudent.name !== studentData.name) {
        await prisma.student.update({
          where: { id: existingStudent.id },
          data: { name: studentData.name },
        });
        console.log(`✅ Updated student name to: ${studentData.name}`);
      }

      console.log("\n✅ Student mapping completed!");
      await prisma.$disconnect();
      return;
    }

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: studentData.email },
    });

    if (existingUser) {
      console.log(`⚠️  User with email "${studentData.email}" already exists.`);
      console.log(`   This email is already in use. Please use a different email.\n`);
      await prisma.$disconnect();
      return;
    }

    // Create user and student in a transaction
    console.log("Creating new student...\n");

    const passwordHash = await bcrypt.hash(studentData.password, 10);

    const result = await prisma.$transaction(async (tx) => {
      // 1. Create User
      const user = await tx.user.create({
        data: {
          email: studentData.email,
          passwordHash: passwordHash,
          role: Role.STUDENT,
        },
      });

      console.log(`✅ Created User:`);
      console.log(`   ID: ${user.id}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Role: ${user.role}\n`);

      // 2. Create Student Profile
      const student = await tx.student.create({
        data: {
          userId: user.id,
          registerNumber: studentData.registerNumber,
          name: studentData.name,
          department: studentData.department,
          year: studentData.year,
          section: studentData.section,
        },
      });

      console.log(`✅ Created Student Profile:`);
      console.log(`   ID: ${student.id}`);
      console.log(`   Register Number: ${student.registerNumber}`);
      console.log(`   Name: ${student.name}`);
      console.log(`   Department: ${student.department}`);
      console.log(`   Year: ${student.year}, Section: ${student.section}\n`);

      // 3. Create LeetCodeStats
      const leetCodeStats = await tx.leetCodeStats.create({
        data: {
          studentId: student.id,
          username: studentData.leetcodeUsername,
          totalSolved: 0,
          easySolved: 0,
          mediumSolved: 0,
          hardSolved: 0,
        },
      });

      console.log(`✅ Created LeetCodeStats:`);
      console.log(`   ID: ${leetCodeStats.id}`);
      console.log(`   Username: ${leetCodeStats.username}`);
      console.log(`   Linked to Student: ${student.registerNumber}\n`);

      return { user, student, leetCodeStats };
    });

    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("✅ STUDENT CREATED SUCCESSFULLY!");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
    console.log("📋 LOGIN CREDENTIALS:");
    console.log(`   Email:    ${studentData.email}`);
    console.log(`   Password: ${studentData.password}\n`);
    console.log("📊 STUDENT INFORMATION:");
    console.log(`   Name:            ${studentData.name}`);
    console.log(`   Register Number: ${studentData.registerNumber}`);
    console.log(`   LeetCode:        ${studentData.leetcodeUsername}\n`);
    console.log("✅ All mappings created:");
    console.log("   ✓ User ↔ Student");
    console.log("   ✓ Student ↔ LeetCodeStats");
    console.log("   ✓ LeetCode contest tracking enabled\n");

  } catch (error) {
    console.error("❌ Error adding student:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

addStudentWithLeetCode();

