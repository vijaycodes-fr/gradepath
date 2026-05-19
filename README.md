<div align="center">

<img width="100%" src="https://capsule-render.vercel.app/api?type=waving&color=gradient&customColorList=6,11,20&height=180&section=header&text=gradepath&fontSize=56&fontColor=fff&animation=twinkling&fontAlignY=38&desc=Full-Stack%20College%20Management%20System%20with%20RBAC&descSize=16&descColor=fff&descAlignY=60" />

<br/>

[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://typescriptlang.org)
[![React](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://postgresql.org)
[![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://prisma.io)
[![Tailwind](https://img.shields.io/badge/Tailwind-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)

![License](https://img.shields.io/badge/License-MIT-00d4ff?style=flat-square)
![Status](https://img.shields.io/badge/Status-Active-brightgreen?style=flat-square)
![PRs](https://img.shields.io/badge/PRs-Welcome-7c3aed?style=flat-square)

</div>

---

## 📊 What is gradepath?

**gradepath** is a full-stack college management platform that centralizes student academic data in one place. Admins, faculty, and students each get tailored dashboards — attendance, marks, announcements, and competitive programming performance all in one system.

> Built for colleges that are tired of managing students through Excel spreadsheets and WhatsApp groups.

---

## ✨ Features

- 👥 **Role-Based Access Control** — Admin, Faculty, and Student roles with separate dashboards
- 📅 **Attendance Tracking** — Mark, view, and export attendance per subject
- 📝 **Marks Management** — Enter and track internal, mid-term, and final marks
- 📢 **Announcements** — Faculty and admins broadcast to targeted student groups
- 💻 **CP Performance** — LeetCode stats integration for competitive programming tracking
- 📊 **Analytics Dashboard** — Visual charts for academic performance trends
- 📤 **Report Export** — Download attendance and marks as CSV or PDF
- 🔐 **Secure Auth** — JWT-based authentication with role-specific route guards

---

## 🛠️ Tech Stack

| Layer | Technology |
|:---|:---|
| **Language** | TypeScript |
| **Frontend** | React, Tailwind CSS, Vite |
| **Backend** | Node.js, Express |
| **Database** | PostgreSQL |
| **ORM** | Prisma |
| **Auth** | JWT |

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL 14+

### Installation

```bash
git clone https://github.com/shaktivijayas/gradepath.git
cd gradepath

# Install backend dependencies
cd server && npm install

# Install frontend dependencies
cd ../client && npm install
```

### Environment Variables

**Backend** (`server/.env`):
```env
DATABASE_URL=postgresql://user:password@localhost:5432/gradepath
JWT_SECRET=your_jwt_secret
PORT=3000
```

**Frontend** (`client/.env`):
```env
VITE_API_URL=http://localhost:3000
```

### Database Setup

```bash
cd server
npx prisma migrate dev    # run migrations
npx prisma db seed        # seed initial data
```

### Run Locally

```bash
# Terminal 1 — Backend
cd server && npm run dev

# Terminal 2 — Frontend
cd client && npm run dev
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:3000`

---

## 📁 Project Structure

```
gradepath/
├── client/                  # React frontend
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/           # Admin, Faculty, Student pages
│   │   ├── hooks/           # Custom React hooks
│   │   └── api/             # API client functions
│   └── vite.config.ts
├── server/                  # Node.js backend
│   ├── src/
│   │   ├── controllers/     # Route handlers
│   │   ├── routes/          # API routes
│   │   ├── middleware/       # Auth, validation
│   │   └── prisma/          # Schema and migrations
│   └── package.json
└── README.md
```

---

## 🏗️ Role Architecture

```
                        gradepath
                            │
          ┌─────────────────┼─────────────────┐
          │                 │                 │
       Admin             Faculty           Student
          │                 │                 │
   Manage Users      Mark Attendance     View Marks
   View Reports      Enter Marks        View Attendance
   Announcements     Announcements      CP Performance
```

---

## 👨‍💻 Author

**Shakti Vijay A S** — [GitHub](https://github.com/shaktivijayas) · [LinkedIn](https://www.linkedin.com/in/shaktidev/)

<div align="center">
<img width="100%" src="https://capsule-render.vercel.app/api?type=waving&color=gradient&customColorList=6,11,20&height=100&section=footer&animation=twinkling" />
</div>
