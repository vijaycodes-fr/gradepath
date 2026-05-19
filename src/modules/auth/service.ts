import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { Role } from "@prisma/client";
import { JWT_SECRET } from "../../utils/env";
import { prisma } from "../../utils/prisma";

export interface RegisterInput {
  email: string;
  password: string;
  role?: Role;
  // Optional student details
  registerNumber?: string;
  department?: string;
  year?: number;
  section?: string;
  // Optional faculty details
  name?: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

const TOKEN_EXPIRY = "7d";

// Generate a unique register number if not provided
const generateRegisterNumber = () => {
  const year = new Date().getFullYear().toString().slice(-2);
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `STU${year}${random}`;
};

export const registerUser = async ({
  email,
  password,
  role,
  registerNumber,
  department,
  year,
  section,
  name,
}: RegisterInput) => {
  const userRole = role ?? Role.STUDENT;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new Error("Email already in use");
  }

  const passwordHash = await bcrypt.hash(password, 10);

  // Use transaction to create User and profile atomically
  const result = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        email,
        passwordHash,
        role: userRole,
      },
    });

    // If registering as STUDENT, also create Student profile
    if (userRole === Role.STUDENT) {
      const regNum = registerNumber || generateRegisterNumber();
      
      await tx.student.create({
        data: {
          userId: user.id,
          registerNumber: regNum,
          department: department || "Unassigned",
          year: year || 1,
          section: section || "A",
        },
      });
    }

    // If registering as FACULTY, also create Faculty profile
    if (userRole === Role.FACULTY) {
      try {
        await tx.faculty.create({
          data: {
            userId: user.id,
            name: name || email.split("@")[0],
            department: department || "Unassigned",
            year: year || 1,
            section: section || "A",
          },
        });
      } catch {
        // Faculty table might not exist yet - that's okay
        console.log("Faculty profile creation skipped (table may not exist)");
      }
    }

    return user;
  });

  const token = jwt.sign({ userId: result.id, role: result.role }, JWT_SECRET, {
    expiresIn: TOKEN_EXPIRY,
  });

  return { user: result, token };
};

export const loginUser = async ({ email, password }: LoginInput) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new Error("Invalid credentials");
  }

  const isValid = await bcrypt.compare(password, user.passwordHash);
  if (!isValid) {
    throw new Error("Invalid credentials");
  }

  const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, {
    expiresIn: TOKEN_EXPIRY,
  });

  return { user, token };
};

