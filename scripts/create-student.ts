import dotenv from "dotenv";
dotenv.config();

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const user = await prisma.user.findUnique({
    where: { email: "teststudent1@gmail.com" },
  });
  
  if (!user) {
    console.log("User not found");
    return;
  }
  
  console.log("Found user:", user.id);
  
  const existing = await prisma.student.findUnique({
    where: { userId: user.id },
  });
  
  if (existing) {
    console.log("Student profile already exists:", existing);
    return;
  }
  
  const student = await prisma.student.create({
    data: {
      userId: user.id,
      registerNumber: "STU26TEST01",
      department: "Computer Science",
      year: 1,
      section: "A",
    },
  });
  
  console.log("Created student profile:", student);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());

