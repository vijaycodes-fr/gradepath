# LeetCode Contest Tracking - Setup Guide

## Overview
This feature automatically tracks LeetCode contest participation for specific students without requiring manual input.

## Prerequisites

### 1. Database Setup
The schema already includes the necessary models:
- `LeetCodeStats` - Maps student to LeetCode username
- `Contest` - Stores contest information
- `ContestAttendance` - Tracks participation

### 2. Student Identification
You need to identify which students to track. The system uses `registerNumber` to find students.

## Setup Steps

### Step 1: List All Students
First, check which students exist in your database:

```bash
npx ts-node scripts/list-students.ts
```

This will show:
- Register Number
- Student Name
- Email
- Current LeetCode Username (if set)

### Step 2: Seed LeetCode Usernames
Edit `scripts/seed-leetcode-usernames.ts` and update the mappings:

```typescript
const usernameMappings: Array<{
  registerNumber?: string;
  name?: string;
  leetcodeUsername: string;
}> = [
  { registerNumber: "samandrew", leetcodeUsername: "notshakti" },
  { registerNumber: "OTHER_STUDENT_REG_NUM", leetcodeUsername: "prieyan" },
];
```

Then run:
```bash
npx ts-node scripts/seed-leetcode-usernames.ts
```

### Step 3: Verify Usernames
Check that usernames were assigned correctly:

```bash
npx ts-node scripts/list-students.ts
```

You should see the LeetCode usernames next to the students.

### Step 4: Test Manual Sync
Start your backend server:

```bash
npm run dev
```

Then trigger a manual sync (from Postman, curl, or browser console):

```bash
# Using curl
curl -X POST http://localhost:5000/api/leetcode/sync \
  -H "Authorization: Bearer YOUR_FACULTY_TOKEN"

# Or using the UI button in /faculty/leetcode page
```

### Step 5: Verify Results
1. Check server logs for sync progress
2. Visit Student Dashboard - should show contest activity
3. Visit Faculty Dashboard - should show participation statistics
4. Visit `/faculty/leetcode` - should show detailed table

## Automatic Sync

The CRON job runs automatically every **Sunday at 2 AM**. You can modify the schedule in:
- `src/modules/leetcode/cron.ts`

## API Endpoints

### Manual Sync (Testing)
```
POST /api/leetcode/sync
Authorization: Bearer <faculty_or_admin_token>
```

### Get Contests
```
GET /api/leetcode/contests
Authorization: Bearer <token>
```

### Get Student Attendance
```
GET /api/leetcode/attendance/:studentId
Authorization: Bearer <token>
```

### Get Attendance Summary (Faculty)
```
GET /api/leetcode/attendance/summary
Authorization: Bearer <faculty_token>
```

## Troubleshooting

### No Contests Found
- Check if LeetCode contest page structure changed
- Verify network connectivity
- Check server logs for parsing errors

### No Participation Detected
- Verify LeetCode username is correct
- Check if student actually participated in the contest
- Verify contest ranking page is accessible
- Check server logs for errors

### Students Not Showing
- Ensure LeetCodeStats record exists for the student
- Run `scripts/list-students.ts` to verify
- Check that student is in faculty's section

## Important Notes

- **No UI for username entry** - Usernames are managed via scripts only
- **Automatic updates** - CRON runs weekly, manual sync available for testing
- **Rate limiting** - 1 second delay between student checks to avoid rate limits
- **Error handling** - System continues even if individual checks fail

## Testing Checklist

- [ ] Students have LeetCode usernames assigned
- [ ] Manual sync completes without errors
- [ ] Contests appear in database
- [ ] Student dashboard shows contest activity
- [ ] Faculty dashboard shows participation stats
- [ ] Faculty LeetCode page shows detailed table
- [ ] Filters work correctly
- [ ] Last synced time displays correctly

