import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const mappings = [
  {
    registerNumber: "24cs0882",
    leetcodeUsername: "notshakti",
  },
  {
    registerNumber: "24cs0883",
    leetcodeUsername: "prieyan",
  },
];

async function seedLeetCodeUsernames() {
  console.log("🔁 Seeding LeetCode usernames...\n");

  for (const mapping of mappings) {
    const student = await prisma.student.findUnique({
      where: { registerNumber: mapping.registerNumber },
    });

    if (!student) {
      console.log(
        `❌ Student not found: ${mapping.registerNumber}`
      );
      continue;
    }

    await prisma.leetCodeStats.upsert({
      where: { studentId: student.id },
      update: {
        username: mapping.leetcodeUsername,
      },
      create: {
        studentId: student.id,
        username: mapping.leetcodeUsername,
      },
    });

    console.log(
      `✅ Mapped ${student.name} (${student.registerNumber}) → ${mapping.leetcodeUsername}`
    );
  }

  console.log("\n🎉 LeetCode username seeding completed.");
}

seedLeetCodeUsernames()
  .catch((err) => {
    console.error("❌ Error:", err);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
