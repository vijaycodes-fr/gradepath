<div align="center">

<pre>
                      _                  _   _
   __ _ _ __ __ _  __| | ___ _ __   __ _| |_| |__
  / _` | '__/ _` |/ _` |/ _ \ '_ \ / _` | __| '_ \
 | (_| | | | (_| | (_| |  __/ |_) | (_| | |_| | | |
  \__, |_|  \__,_|\__,_|\___| .__/ \__,_|\__|_| |_|
  |___/                     |_|
</pre>

**A college's academic data — attendance, marks, announcements, and LeetCode form — in one role-aware dashboard.**

Built for **Chennai Institute of Technology**.

<br/>

[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://typescriptlang.org)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![Express](https://img.shields.io/badge/Express-5-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com)
[![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://prisma.io)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://postgresql.org)

![License](https://img.shields.io/badge/License-ISC-lightgrey?style=flat-square)
![Roles](https://img.shields.io/badge/roles-Admin·Faculty·Student-00d4ff?style=flat-square&labelColor=18181b)
![Status](https://img.shields.io/badge/Status-active-brightgreen?style=flat-square&labelColor=18181b)

</div>

---

## 📊 What is gradepath?

One system instead of a folder of spreadsheets and a dozen WhatsApp groups. Every user signs in once and lands on a dashboard scoped to their role:

| Role | Sees / does |
|:---|:---|
| 🛠️ **Admin** | manage faculty & students, browse all attendance / marks, run DB sync |
| 👩‍🏫 **Faculty** | mark attendance, enter marks (single + bulk), post announcement links, watch a section's LeetCode |
| 🎓 **Student** | own marks, attendance %, announcement checklist, personal LeetCode stats & contest history |

Route guards enforce it on both sides: `RoleRoute` in the SPA, `authorize` middleware on the API. A 401 auto-logs-out; a 403 redirects to *not authorized*.

> Built for colleges tired of managing students through Excel and WhatsApp.

---

## 📸 The login

<img src="docs/screenshots/login.png" alt="gradepath login — CIT branding, role-agnostic sign-in" width="900" />

---

## ✨ What's built

- 🔐 **Auth & RBAC** — bcrypt + JWT; a `Role` enum (`ADMIN` / `FACULTY` / `STUDENT`) drives layout, routes, and API authorization.
- 📅 **Attendance** — per-student and per-section marking; faculty and admin views; student sees a running percentage.
- 📝 **Marks** — single and `POST /marks/bulk`; assessment types tracked (see `MIGRATION_SUMMARY.md`).
- 📢 **Announcement links** — faculty post a link to a `department / year / section`; each student gets a `StudentLinkStatus` they can mark complete.
- 💻 **LeetCode integration** — `cheerio` scrapes `leetcode.com/contest` and ranking pages; a `node-cron` job (`modules/leetcode/cron.ts`) syncs contest attendance; `LeetCodeStatistics` / `LeetCodeContests` cards + `recharts` graphs on the dashboards. Setup in `LEETCODE_SETUP.md`.
- 📈 **Dashboards** — `modules/dashboard/` computes GPA and summaries; the SPA renders them with `recharts` + `framer-motion`.
- 🧰 **Operator scripts** — `scripts/` has seeders (auth users, academic data, LeetCode usernames), migrations (attendance / marks schema), and DB checks.

---

## 🛠️ Tech Stack

| Layer | Technology |
|:---|:---|
| **Backend** (repo root) | Node.js · Express 5 · TypeScript · `ts-node-dev` |
| **ORM / DB** | Prisma 6 · PostgreSQL |
| **Scraping / jobs** | cheerio · axios · node-cron |
| **Auth** | bcrypt · jsonwebtoken |
| **Frontend** (`frontend/`) | Vite · React 19 · TypeScript · Tailwind CSS 4 · React Router 7 · recharts · framer-motion |

---

## 🏗️ Architecture

```mermaid
flowchart TD
    spa["React SPA (Vite)<br/>Admin / Faculty / Student layouts<br/>ProtectedRoute + RoleRoute"]
    api["Express API :4000<br/>/api  ·  authenticate + authorize middleware"]
    db[("PostgreSQL<br/>via Prisma")]
    lc["LeetCode<br/>contest + ranking pages"]
    cron["node-cron<br/>contest sync"]

    spa -- "axios + Bearer JWT" --> api
    api --> db
    api -- "cheerio scrape" --> lc
    cron --> api
    cron --> db
```

Backend modules: `auth · admin · announcements · courses · dashboard · leetcode · performance` (`src/modules/<name>/{routes,controller,service}.ts`).

Prisma models: `User` · `Faculty` · `Student` · `Course` · `Enrollment` · `Mark` · `Attendance` · `AcademicRecord` · `Announcement` · `StudentLinkStatus` · `LeetCodeStats` · `LeetCodeContest` · `ContestAttendance` · `Poll` · `Vote`.

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL 14+

### Backend (repo root)

```bash
git clone https://github.com/shaktivijayas/gradepath.git
cd gradepath
npm install

# .env
echo 'DATABASE_URL=postgresql://user:pass@localhost:5432/gradepath' >> .env
echo 'JWT_SECRET=change_me' >> .env
echo 'PORT=4000' >> .env

npx prisma migrate dev
npx ts-node scripts/seed-auth-users.ts     # + seed-academic-data.ts, seed-leetcode-usernames.ts
npm run dev                                  # http://localhost:4000
```

### Frontend

```bash
cd frontend
npm install
echo 'VITE_API_BASE_URL=http://localhost:4000/api' > .env
npm run dev                                  # http://localhost:5173
```

---

## 📁 Project Structure

```
gradepath/
├── src/                       # Express + Prisma backend  ("clg-dash")
│   ├── index.ts               # app bootstrap + LeetCode cron
│   ├── routes.ts              # mounts every module under /api
│   ├── middleware/            # authenticate · authorize · roles · errorHandler · notFound
│   └── modules/               # auth · admin · announcements · courses · dashboard · leetcode · performance
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── scripts/                   # seeders, schema migrations, DB checks, LeetCode parsing tests
├── frontend/                  # Vite + React 19 SPA
│   └── src/
│       ├── layouts/           # AdminLayout · FacultyLayout · StudentLayout
│       ├── routes/            # ProtectedRoute · RoleRoute
│       ├── pages/             # Login · *Dashboard · faculty/* · student/* · Profile
│       ├── components/        # LeetCodeCard/Contests/Statistics · Stat/SectionCard · ui/
│       ├── services/          # dashboard.ts · leetcode.ts
│       └── api/axios.ts       # base URL + JWT interceptor + 401/403 handling
├── LEETCODE_SETUP.md · LEETCODE_IMPLEMENTATION*.md · MIGRATION_SUMMARY.md
```

---

## 📄 License

`ISC` (declared in the root `package.json`). No `LICENSE` file is committed.

---

<div align="center">

`📊 one dashboard, three roles, zero spreadsheets`

</div>
