import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function seedAuthUsers() {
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
      console.log("Created admin user");
    } else {
      console.log("Admin user already exists");
    }

    // Faculty User
    const existingFaculty = await prisma.user.findUnique({
      where: { email: "faculty@college.edu" },
    });

    if (!existingFaculty) {
      await prisma.user.create({
        data: {
          email: "faculty@college.edu",
          passwordHash: passwordHash,
          role: Role.FACULTY,
        },
      });
      console.log("Created faculty user");
    } else {
      console.log("Faculty user already exists");
    }

    // Student User
    const existingStudent = await prisma.user.findUnique({
      where: { email: "student@college.edu" },
    });

    if (!existingStudent) {
      await prisma.user.create({
        data: {
          email: "student@college.edu",
          passwordHash: passwordHash,
          role: Role.STUDENT,
        },
      });
      console.log("Created student user");
    } else {
      console.log("Student user already exists");
    }

    console.log("\n✅ Seeding complete!");
    console.log("All users have password: password123");

  } catch (error) {
    console.error("❌ Error seeding users:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

seedAuthUsers();
