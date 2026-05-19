import dotenv from "dotenv";

dotenv.config();

const PORT = Number(process.env.PORT) || 5000;
const JWT_SECRET = process.env.JWT_SECRET || "please-set-jwt-secret";
const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.warn("DATABASE_URL is not set. Prisma may fail to connect.");
}

export { PORT, JWT_SECRET, DATABASE_URL };

