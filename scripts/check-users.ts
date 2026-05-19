import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function checkUsers() {
  try {
    console.log("Checking existing users...\n");
    
    const users = await prisma.user.findMany({
      include: {
        student: true,
        faculty: true,
      },
    });
    
    if (users.length === 0) {
      console.log("❌ No users found in database!");
      return;
    }
    
    console.log(`Found ${users.length} user(s):\n`);
    
    users.forEach((user) => {
      console.log(`Email: ${user.email}`);
      console.log(`Role: ${user.role}`);
      if (user.student) {
        console.log(`  → Student: ${user.student.registerNumber} - ${user.student.name || "No name"}`);
      }
      if (user.faculty) {
        console.log(`  → Faculty: ${user.faculty.name || "No name"} - ${user.faculty.department} Y${user.faculty.year} S${user.faculty.section}`);
      }
      console.log("");
    });
    
  } catch (error) {
    console.error("❌ Error checking users:", error);
  } finally {
    await prisma.$disconnect();
  }
}

checkUsers();














