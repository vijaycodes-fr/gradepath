import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function createTestUsers() {
  try {
    console.log("Seeding authentication users...\n");

    const password = "password123";
    const passwordHash = await bcrypt.hash(password, 10);

    // Admin User
    const existingAdmin = await prisma.user.findUnique({
      where: { email: "admin@college.edu" },
    });

    if (!existingAdmin) {
      await prisma.user.create({
        data: {
          email: "admin@college.edu",
          passwordHash: passwordHash,
          role: Role.ADMIN,
        },
      });
      console.log("✅ admin@college.edu - User created successfully");
    } else {
      console.log("ℹ️  admin@college.edu - User already exists");
    }

    // Faculty User
    const existingFaculty = await prisma.user.findUnique({
      where: { email: "faculty@college.edu" },
    });

    if (!existingFaculty) {
      const facultyUser = await prisma.user.create({
        data: {
          email: "faculty@college.edu",
          passwordHash: passwordHash,
          role: Role.FACULTY,
        },
      });

      // Create Faculty Profile
      await prisma.faculty.create({
        data: {
          userId: facultyUser.id,
          name: "Dr. John Smith",
          department: "CSE",
          year: 2,
          section: "A",
        },
      });

      console.log("✅ faculty@college.edu - User created successfully");
    } else {
      console.log("ℹ️  faculty@college.edu - User already exists");
    }

    // Student User
    const existingStudent = await prisma.user.findUnique({
      where: { email: "student@college.edu" },
    });

    if (!existingStudent) {
      const studentUser = await prisma.user.create({
        data: {
          email: "student@college.edu",
          passwordHash: passwordHash,
          role: Role.STUDENT,
        },
      });

      // Create Student Profile
      await prisma.student.create({
        data: {
          userId: studentUser.id,
          registerNumber: "CSE2024001",
          name: "Alice Johnson",
          department: "CSE",
          year: 2,
          section: "A",
        },
      });

      console.log("✅ student@college.edu - User created successfully");
    } else {
      console.log("ℹ️  student@college.edu - User already exists");
    }

    console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("📋 LOGIN CREDENTIALS (password for all: password123)");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("👑 ADMIN:    admin@college.edu");
    console.log("👨‍🏫 FACULTY:  faculty@college.edu");
    console.log("👨‍🎓 STUDENT:  student@college.edu");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

  } catch (error) {
    console.error("❌ Error creating users:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

createTestUsers();














