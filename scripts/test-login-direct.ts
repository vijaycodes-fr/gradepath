import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function testLogin() {
  try {
    console.log("Testing login directly...\n");
    
    const email = "faculty@college.edu";
    const password = "faculty123";
    
    const user = await prisma.user.findUnique({ where: { email } });
    
    if (!user) {
      console.log("❌ User not found!");
      return;
    }
    
    console.log(`✅ User found: ${user.email} (${user.role})`);
    
    // Test password
    const isValid = await bcrypt.compare(password, user.passwordHash);
    
    if (isValid) {
      console.log("✅ Password is CORRECT!");
    } else {
      console.log("❌ Password is INCORRECT!");
      console.log("\nLet's reset the password...");
      
      const newHash = await bcrypt.hash(password, 10);
      await prisma.user.update({
        where: { id: user.id },
        data: { passwordHash: newHash },
      });
      
      console.log("✅ Password has been reset!");
      console.log(`   Email: ${email}`);
      console.log(`   Password: ${password}`);
    }
    
    // Also test student
    console.log("\n---\n");
    const studentEmail = "student@college.edu";
    const studentPassword = "student123";
    
    const student = await prisma.user.findUnique({ where: { email: studentEmail } });
    
    if (student) {
      const studentValid = await bcrypt.compare(studentPassword, student.passwordHash);
      if (!studentValid) {
        console.log("❌ Student password incorrect. Resetting...");
        const newHash = await bcrypt.hash(studentPassword, 10);
        await prisma.user.update({
          where: { id: student.id },
          data: { passwordHash: newHash },
        });
        console.log("✅ Student password reset!");
      } else {
        console.log("✅ Student password is correct!");
      }
    }
    
  } catch (error) {
    console.error("❌ Error:", error);
  } finally {
    await prisma.$disconnect();
  }
}

testLogin();














