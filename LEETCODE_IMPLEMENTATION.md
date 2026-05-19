# LeetCode Contest Tracking - Implementation Summary

## Overview
This module automatically tracks student participation in LeetCode Weekly and Biweekly contests without any manual intervention.

## Architecture

### Backend Components

1. **Service Layer** (`src/modules/leetcode/service.ts`)
   - `fetchLeetCodeContests()`: Fetches contest data from LeetCode's public contest page
   - `checkContestParticipation()`: Checks if a student participated in a specific contest
   - `syncContestData()`: Main sync function that processes all contests and students

2. **Controller Layer** (`src/modules/leetcode/controller.ts`)
   - `getContests()`: Returns all tracked contests
   - `getStudentAttendance()`: Returns attendance for a specific student
   - `getContestStatistics()`: Returns participation statistics for faculty
   - `getAttendanceSummary()`: Returns detailed summary for faculty view

3. **Routes** (`src/modules/leetcode/routes.ts`)
   - `GET /api/leetcode/contests` - Get all contests
   - `GET /api/leetcode/attendance/:studentId` - Get student attendance
   - `GET /api/leetcode/attendance/summary` - Get attendance summary (faculty)
   - `GET /api/leetcode/statistics` - Get contest statistics (faculty)

4. **CRON Job** (`src/modules/leetcode/cron.ts`)
   - Scheduled to run every Sunday at 2 AM
   - Automatically syncs contest data and participation

### Database Schema

**Contest Model:**
- `id`: Unique identifier
- `contestId`: LeetCode contest ID (unique)
- `name`: Contest name
- `type`: "Weekly" or "Biweekly"
- `startTime`: Contest start time
- `endTime`: Contest end time (optional)

**ContestAttendance Model:**
- `id`: Unique identifier
- `contestId`: Reference to Contest
- `studentId`: Reference to Student
- `attended`: Boolean indicating participation
- `rank`: Contest rank (optional)
- `score`: Contest score (optional)
- `fetchedAt`: Timestamp when data was fetched
- `createdAt`: Record creation timestamp
- `updatedAt`: Record update timestamp

### Frontend Components

1. **Student View** (`frontend/src/components/LeetCodeContests.tsx`)
   - Displays contest activity cards
   - Shows attended/missed status
   - Displays rank and score when available

2. **Faculty View** (`frontend/src/components/LeetCodeStatistics.tsx`)
   - Shows participation statistics
   - Displays percentage and counts per contest
   - Shows overall participation rate

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Database Migration
The schema includes a `fetchedAt` field in `ContestAttendance`. You need to:

**Option A: If database is in sync**
```bash
npx prisma migrate dev --name add_fetched_at_to_contest_attendance
```

**Option B: If database has drift**
```bash
# Reset and apply all migrations (WARNING: This will delete all data)
npx prisma migrate reset

# Or manually apply the migration
npx prisma db push
```

### 3. Generate Prisma Client
```bash
npx prisma generate
```

### 4. Start the Server
```bash
npm run dev
```

## Prerequisites

### Student LeetCode Username
Each student must have a `LeetCodeStats` record with a `username` field. This can be set through:
- Admin panel
- Student profile update
- Direct database entry

Example:
```typescript
await prisma.leetCodeStats.upsert({
  where: { studentId: "student-id" },
  update: { username: "leetcode_username" },
  create: {
    studentId: "student-id",
    username: "leetcode_username",
    totalSolved: 0,
    easySolved: 0,
    mediumSolved: 0,
    hardSolved: 0,
  },
});
```

## How It Works

### Contest Detection
1. CRON job runs weekly (Sunday 2 AM)
2. Fetches contest list from `https://leetcode.com/contest/`
3. Parses HTML to extract contest information
4. Stores contests in database

### Participation Detection
For each student with a LeetCode username:
1. Checks contest ranking page for student's username
2. If not found, checks student's public profile
3. Marks `attended = true` if participation is detected
4. Extracts rank and score if available
5. Updates `fetchedAt` timestamp

### Rate Limiting
- 1 second delay between student checks
- Prevents rate limiting from LeetCode
- Graceful error handling

## API Endpoints

### Get All Contests
```
GET /api/leetcode/contests
Authorization: Bearer <token>
```

Response:
```json
[
  {
    "id": "uuid",
    "contestId": "weekly-contest-123",
    "name": "Weekly Contest 123",
    "type": "Weekly",
    "startTime": "2024-01-15T10:00:00Z",
    "endTime": "2024-01-15T11:30:00Z"
  }
]
```

### Get Student Attendance
```
GET /api/leetcode/attendance/:studentId
Authorization: Bearer <token>
```

Response:
```json
[
  {
    "id": "uuid",
    "contestId": "uuid",
    "studentId": "uuid",
    "attended": true,
    "rank": 1234,
    "score": 2500.5,
    "fetchedAt": "2024-01-15T12:00:00Z",
    "contest": {
      "id": "uuid",
      "contestId": "weekly-contest-123",
      "name": "Weekly Contest 123",
      "type": "Weekly",
      "startTime": "2024-01-15T10:00:00Z"
    }
  }
]
```

### Get Attendance Summary (Faculty)
```
GET /api/leetcode/attendance/summary
Authorization: Bearer <token>
Role: FACULTY
```

Response:
```json
{
  "summary": {
    "totalStudents": 50,
    "studentsWithLeetCode": 45,
    "studentsWithoutLeetCode": 5,
    "overallParticipationRate": 65.5,
    "totalContestsTracked": 10
  },
  "contests": [
    {
      "contestId": "weekly-contest-123",
      "contestName": "Weekly Contest 123",
      "contestType": "Weekly",
      "contestDate": "2024-01-15T10:00:00Z",
      "totalStudents": 50,
      "participated": 35,
      "participationRate": 70.0
    }
  ]
}
```

## Features

✅ **Fully Automated**: No manual marking required
✅ **Backend-Only**: All parsing happens on the server
✅ **Safe & Ethical**: Uses only publicly available data
✅ **Rate Limited**: Prevents API abuse
✅ **Error Handling**: Gracefully handles failures
✅ **Timestamp Tracking**: Records when data was fetched
✅ **Academic Safe**: Suitable for college projects and viva

## Troubleshooting

### Prisma Client Errors
If you see errors about `contest` or `contestAttendance` not existing:
1. Ensure schema is up to date
2. Run `npx prisma generate`
3. Restart the development server

### Cheerio Import Errors
If you see cheerio import errors:
1. Ensure `cheerio` is installed: `npm install cheerio`
2. Ensure types are installed: `npm install --save-dev @types/cheerio`

### Contest Not Detected
- LeetCode's HTML structure may have changed
- Check browser console for parsing errors
- Update selectors in `fetchLeetCodeContests()` if needed

### Participation Not Detected
- Verify student's LeetCode username is correct
- Check if contest ranking page is accessible
- Verify student actually participated in the contest

## Future Enhancements

- Add manual sync trigger endpoint
- Add email notifications for low participation
- Add contest performance trends
- Add leaderboard view
- Add export functionality for reports

## Notes

- The CRON schedule can be modified in `src/modules/leetcode/cron.ts`
- HTML parsing may need updates if LeetCode changes their page structure
- Rate limiting delay can be adjusted in `syncContestData()` function
- All data fetching happens server-side for security and reliability


