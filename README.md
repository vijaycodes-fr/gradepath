# 📊 Student Performance Dashboard

A full-stack **Student Performance & Academic Dashboard** designed for colleges to manage **students, faculty, attendance, marks, announcements, and competitive programming performance (LeetCode)** with **secure role-based access**.

---

## 🚀 Features

### 🔐 Authentication & Roles
- JWT-based authentication
- Role-based access:
  - **Admin**
  - **Faculty**
  - **Student**

### 👨‍🏫 Faculty Dashboard
- View assigned students
- Manage attendance
- View and update marks
- Post announcements
- View student performance summaries

### 👨‍🎓 Student Dashboard
- View attendance & marks
- See announcements
- Track academic and performance data

### 🧠 Performance Tracking
- LeetCode stats & contests (via backend sync)
- Performance aggregation APIs

---

## 🛠️ Tech Stack

### Frontend
- React + TypeScript
- Vite
- Axios
- Tailwind CSS

### Backend
- Node.js
- Express
- TypeScript
- Prisma ORM
- JWT Authentication

### Database
- SQLite (local development)

---

## 📁 Project Structure

├── frontend/ # React frontend
├── src/ # Backend source code
│ ├── modules/ # Feature-based modules
│ ├── middleware/ # Auth & error handling
│ └── routes.ts # Main route loader
├── prisma/ # Prisma schema
├── scripts/ # Seed & utility scripts
├── package.json
└── README.md

---

## ⚙️ Local Setup & Run

### 1️⃣ Clone the repository
```bash
git clone https://github.com/notshakti/Student-Performance-Dashboard.git
cd Student-Performance-Dashboard

Backend Setup
Install dependencies
npm install

Create .env (project root)
PORT=4000
DATABASE_URL="file:./dev.db"
JWT_SECRET="dev-secret"

Prisma setup
npx prisma generate
npx prisma db push

Seed authentication users
npx ts-node scripts/seed-auth-users.ts

Seed academic demo data
npx ts-node scripts/seed-academic-data.ts

Start backend
npm run dev


Backend runs on:

http://localhost:4000

 Frontend Setup
cd frontend
npm install

Create frontend/.env
VITE_API_BASE_URL=http://localhost:4000/api

Start frontend
npm run dev


Frontend runs on:

http://localhost:5173


Demo Login Credentials

Role	Email	Password
Admin	admin@college.edu
	password123
Faculty	faculty@college.edu
	password123
Student	student@college.edu
	password123


Notes

node_modules, .env, and dev.db are not committed (best practices).

SQLite is used for local demo simplicity.

Seed scripts are idempotent and safe to run multiple times.

APIs handle empty data gracefully.

🎓 Academic Use Case

This project demonstrates:

Full-stack application architecture

Secure authentication & authorization

Backend API design

Database modeling with Prisma

Real-world debugging and integration

📄 License

This project is created for educational purposes.

🙌 Author

Shakti Vijay
Computer Science Student
Full-Stack Development Project
