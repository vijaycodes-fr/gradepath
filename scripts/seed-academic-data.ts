import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function seedAcademicData() {
  try {
    console.log("Seeding academic data...\n");

    // 1. Get or create Faculty profile
    const facultyUser = await prisma.user.findUnique({
      where: { email: "faculty@college.edu" },
    });

    if (!facultyUser) {
      console.log("❌ Faculty user not found. Please run seed-auth-users.ts first.");
      return;
    }

    let faculty = await prisma.faculty.findUnique({
      where: { userId: facultyUser.id },
    });

    if (!faculty) {
      faculty = await prisma.faculty.create({
        data: {
          userId: facultyUser.id,
          name: "Dr. John Smith",
          department: "CSE",
          year: 2,
          section: "A",
        },
      });
      console.log("✅ Faculty seeded");
    } else {
      console.log("ℹ️  Faculty already exists");
    }

    // 2. Get or create Student profiles
    const studentUser = await prisma.user.findUnique({
      where: { email: "student@college.edu" },
    });

    if (!studentUser) {
      console.log("❌ Student user not found. Please run seed-auth-users.ts first.");
      return;
    }

    let student1 = await prisma.student.findUnique({
      where: { userId: studentUser.id },
    });

    if (!student1) {
      student1 = await prisma.student.create({
        data: {
          userId: studentUser.id,
          registerNumber: "CSE2024001",
          name: "Alice Johnson",
          department: "CSE",
          year: 2,
          section: "A",
        },
      });
    }

    // Create second dummy student
    let student2User = await prisma.user.findUnique({
      where: { email: "student2@college.edu" },
    });

    if (!student2User) {
      const passwordHash = await bcrypt.hash("password123", 10);
      student2User = await prisma.user.create({
        data: {
          email: "student2@college.edu",
          passwordHash: passwordHash,
          role: "STUDENT",
        },
      });
    }

    let student2 = await prisma.student.findUnique({
      where: { userId: student2User.id },
    });

    if (!student2) {
      student2 = await prisma.student.create({
        data: {
          userId: student2User.id,
          registerNumber: "CSE2024002",
          name: "Bob Williams",
          department: "CSE",
          year: 2,
          section: "A",
        },
      });
    }

    console.log("✅ Students seeded");

    // 3. Create Course and Enrollments
    let course = await prisma.course.findUnique({
      where: { code: "CS201" },
    });

    if (!course) {
      course = await prisma.course.create({
        data: {
          name: "Data Structures and Algorithms",
          code: "CS201",
          facultyId: facultyUser.id,
        },
      });
    }

    // Enroll student1
    const enrollment1 = await prisma.enrollment.findUnique({
      where: {
        studentId_courseId: {
          studentId: student1.id,
          courseId: course.id,
        },
      },
    });

    if (!enrollment1) {
      await prisma.enrollment.create({
        data: {
          studentId: student1.id,
          courseId: course.id,
        },
      });
    }

    // Enroll student2
    const enrollment2 = await prisma.enrollment.findUnique({
      where: {
        studentId_courseId: {
          studentId: student2.id,
          courseId: course.id,
        },
      },
    });

    if (!enrollment2) {
      await prisma.enrollment.create({
        data: {
          studentId: student2.id,
          courseId: course.id,
        },
      });
    }

    console.log("✅ Course & enrollments seeded");

    // 4. Add Marks
    const subject = "Data Structures and Algorithms";

    // Marks for student1
    const mark1 = await prisma.mark.findUnique({
      where: {
        studentId_subject_assessmentType: {
          studentId: student1.id,
          subject: subject,
          assessmentType: "IA-1",
        },
      },
    });

    if (!mark1) {
      await prisma.mark.create({
        data: {
          studentId: student1.id,
          courseId: course.id,
          subject: subject,
          assessmentType: "IA-1",
          internalMarks: 18,
          externalMarks: 0,
          totalMarks: 18,
        },
      });
    }

    const mark2 = await prisma.mark.findUnique({
      where: {
        studentId_subject_assessmentType: {
          studentId: student1.id,
          subject: subject,
          assessmentType: "IA-2",
        },
      },
    });

    if (!mark2) {
      await prisma.mark.create({
        data: {
          studentId: student1.id,
          courseId: course.id,
          subject: subject,
          assessmentType: "IA-2",
          internalMarks: 20,
          externalMarks: 0,
          totalMarks: 20,
        },
      });
    }

    // Marks for student2
    const mark3 = await prisma.mark.findUnique({
      where: {
        studentId_subject_assessmentType: {
          studentId: student2.id,
          subject: subject,
          assessmentType: "IA-1",
        },
      },
    });

    if (!mark3) {
      await prisma.mark.create({
        data: {
          studentId: student2.id,
          courseId: course.id,
          subject: subject,
          assessmentType: "IA-1",
          internalMarks: 16,
          externalMarks: 0,
          totalMarks: 16,
        },
      });
    }

    const mark4 = await prisma.mark.findUnique({
      where: {
        studentId_subject_assessmentType: {
          studentId: student2.id,
          subject: subject,
          assessmentType: "IA-2",
        },
      },
    });

    if (!mark4) {
      await prisma.mark.create({
        data: {
          studentId: student2.id,
          courseId: course.id,
          subject: subject,
          assessmentType: "IA-2",
          internalMarks: 17,
          externalMarks: 0,
          totalMarks: 17,
        },
      });
    }

    // 5. Add Attendance records
    const today = new Date();
    const lastWeek = new Date(today);
    lastWeek.setDate(today.getDate() - 7);

    // Attendance for student1 (present most days)
    for (let i = 0; i < 5; i++) {
      const date = new Date(lastWeek);
      date.setDate(lastWeek.getDate() + i);

      const attendance = await prisma.attendance.findUnique({
        where: {
          studentId_subject_date: {
            studentId: student1.id,
            subject: subject,
            date: date,
          },
        },
      });

      if (!attendance) {
        await prisma.attendance.create({
          data: {
            studentId: student1.id,
            subject: subject,
            date: date,
            present: i < 4, // Present 4 out of 5 days
          },
        });
      }
    }

    // Attendance for student2 (present some days)
    for (let i = 0; i < 5; i++) {
      const date = new Date(lastWeek);
      date.setDate(lastWeek.getDate() + i);

      const attendance = await prisma.attendance.findUnique({
        where: {
          studentId_subject_date: {
            studentId: student2.id,
            subject: subject,
            date: date,
          },
        },
      });

      if (!attendance) {
        await prisma.attendance.create({
          data: {
            studentId: student2.id,
            subject: subject,
            date: date,
            present: i < 3, // Present 3 out of 5 days
          },
        });
      }
    }

    console.log("✅ Marks & attendance seeded");

    // 6. Add Announcement
    const announcement = await prisma.announcement.findFirst({
      where: {
        facultyId: faculty.id,
        title: "Important: Assignment Submission Deadline",
      },
    });

    if (!announcement) {
      await prisma.announcement.create({
        data: {
          title: "Important: Assignment Submission Deadline",
          description: "Please submit your Data Structures assignment by Friday, 5 PM.",
          link: "https://classroom.google.com/assignments",
          facultyId: faculty.id,
          department: "CSE",
          year: 2,
          section: "A",
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        },
      });
      console.log("✅ Announcement seeded");
    } else {
      console.log("ℹ️  Announcement already exists");
    }

    console.log("\n✅ Academic data seeding complete!");

  } catch (error) {
    console.error("❌ Error seeding academic data:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

seedAcademicData();
