import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function resetPasswords() {
  try {
    console.log("Resetting passwords to known values...\n");
    
    // Reset faculty password
    const faculty = await prisma.user.findUnique({ 
      where: { email: "faculty@college.edu" } 
    });
    
    if (faculty) {
      const hash = await bcrypt.hash("faculty123", 10);
      await prisma.user.update({
        where: { id: faculty.id },
        data: { passwordHash: hash },
      });
      console.log("✅ Faculty password reset");
    }
    
    // Reset student password
    const student = await prisma.user.findUnique({ 
      where: { email: "student@college.edu" } 
    });
    
    if (student) {
      const hash = await bcrypt.hash("student123", 10);
      await prisma.user.update({
        where: { id: student.id },
        data: { passwordHash: hash },
      });
      console.log("✅ Student password reset");
    }
    
    // Reset admin password
    const admin = await prisma.user.findUnique({ 
      where: { email: "admin@college.edu" } 
    });
    
    if (admin) {
      const hash = await bcrypt.hash("admin123", 10);
      await prisma.user.update({
        where: { id: admin.id },
        data: { passwordHash: hash },
      });
      console.log("✅ Admin password reset");
    }
    
    console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("✅ PASSWORDS RESET SUCCESSFULLY!");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
    console.log("👨‍🏫 FACULTY:");
    console.log("   Email:    faculty@college.edu");
    console.log("   Password: faculty123\n");
    console.log("👨‍🎓 STUDENT:");
    console.log("   Email:    student@college.edu");
    console.log("   Password: student123\n");
    console.log("👑 ADMIN:");
    console.log("   Email:    admin@college.edu");
    console.log("   Password: admin123\n");
    console.log("⚠️  IMPORTANT: Make sure the backend is running!");
    console.log("   Run: cd 'C:\\Users\\shakthi\\Documents\\clg dash' && npm run dev");
    
  } catch (error) {
    console.error("❌ Error:", error);
  } finally {
    await prisma.$disconnect();
  }
}

resetPasswords();














