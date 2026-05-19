import axios from "axios";
import cheerio from "cheerio";
import { prisma } from "../../utils/prisma";

interface LeetCodeContest {
  contestId: string;
  name: string;
  type: "Weekly" | "Biweekly";
  startTime: Date;
  endTime?: Date;
}

interface ContestParticipation {
  contestId: string;
  attended: boolean;
  rank?: number;
  score?: number;
}

interface LeetCodeProfileStats {
  totalSolved: number;
  easySolved: number;
  mediumSolved: number;
  hardSolved: number;
  contestRating: number | null;
  contestsAttended: number;
  lastContestProblemsSolved: number | null;
  lastContestName: string | null;
  lastContestDate: Date | null;
}

/**
 * Fetches upcoming and recent LeetCode contests from the public contest page
 * Uses HTML parsing as LeetCode doesn't provide an official public API
 */
export async function fetchLeetCodeContests(): Promise<LeetCodeContest[]> {
  try {
    const response = await axios.get("https://leetcode.com/contest/", {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      },
      timeout: 15000,
    });

    const $ = cheerio.load(response.data);
    const contests: LeetCodeContest[] = [];

    // Parse contest information from the page
    // LeetCode contest page structure may vary, so we try multiple selectors
    $(".contest-card, .contest-item, [data-contest-id], .contest-list-item").each(
      (_: number, element: cheerio.Element) => {
        try {
          const $el = $(element);

          // Extract contest name
          const nameText =
            $el.find(".contest-title, h3, h4, .title, .contest-name").first().text().trim() ||
            $el.text().trim();
          if (!nameText || nameText.length < 3) return;

          // Determine contest type from name
          const lowerName = nameText.toLowerCase();
          const type =
            lowerName.includes("biweekly") || lowerName.includes("bi-weekly")
              ? "Biweekly"
              : "Weekly";

          // Extract contest ID from data attributes, href, or generate from name
          const contestId =
            $el.attr("data-contest-id") ||
            $el.find("a").attr("href")?.match(/contest\/([^\/\?]+)/)?.[1] ||
            nameText
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/^-|-$/g, "");

          // Extract start time
          const timeText =
            $el.find(".contest-time, .time, .start-time, .contest-date").first().text().trim();
          const startTime = parseContestTime(timeText);

          if (contestId && nameText && startTime) {
            contests.push({
              contestId,
              name: nameText,
              type,
              startTime,
            });
          }
        } catch (err) {
          console.error("Error parsing contest element:", err);
        }
      },
    );

    // Fallback: Look for contest links if no contests found
    if (contests.length === 0) {
      $("a[href*='/contest/']").each((_: number, element: cheerio.Element) => {
        const $el = $(element);
        const href = $el.attr("href");
        if (!href) return;

        const match = href.match(/contest\/([^\/\?]+)/);
        if (match) {
          const contestId = match[1];
          const name = $el.text().trim() || contestId;
          const type = name.toLowerCase().includes("biweekly") ? "Biweekly" : "Weekly";

          contests.push({
            contestId,
            name,
            type,
            startTime: new Date(), // Will be updated from contest detail page
          });
        }
      });
    }

    // Remove duplicates based on contestId
    const uniqueContests = Array.from(
      new Map(contests.map((c) => [c.contestId, c])).values(),
    );

    return uniqueContests.slice(0, 20); // Limit to recent 20 contests
  } catch (error) {
    console.error("Error fetching LeetCode contests:", error);
    // Return empty array on error to prevent breaking the system
    return [];
  }
}

/**
 * Parses contest time from text
 */
function parseContestTime(timeText: string): Date {
  const now = new Date();

  // Try parsing as ISO date
  const parsed = new Date(timeText);
  if (!isNaN(parsed.getTime()) && parsed.getTime() > 0) {
    return parsed;
  }

  // Try parsing relative time (e.g., "in 2 hours", "2 days ago")
  if (timeText.includes("ago")) {
    // For past contests, use a date in the past
    const daysAgo = parseInt(timeText.match(/(\d+)/)?.[1] || "0", 10);
    const pastDate = new Date(now);
    pastDate.setDate(pastDate.getDate() - daysAgo);
    return pastDate;
  }

  if (timeText.includes("in")) {
    // For future contests, use current time (will be updated when contest starts)
    return now;
  }

  // Default to current time
  return now;
}

/**
 * Checks if a user participated in a specific contest by checking their public profile
 */
export async function checkContestParticipation(
  username: string,
  contestId: string,
): Promise<ContestParticipation> {
  try {
    // First, try to check the contest ranking page
    const contestPageUrl = `https://leetcode.com/contest/${contestId}/ranking/`;
    let attended = false;
    let rank: number | undefined;
    let score: number | undefined;

    try {
      const contestResponse = await axios.get(contestPageUrl, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        },
        timeout: 15000,
      });

      const $contest = cheerio.load(contestResponse.data);

        // Search for username in ranking table
        $contest("tr, .ranking-row, tbody tr").each((_: number, row: cheerio.Element) => {
        const $row = $contest(row);
        const rowText = $row.text().toLowerCase();

        if (rowText.includes(username.toLowerCase())) {
          attended = true;

          // Extract rank from row (usually first column)
          const rankCell = $row.find("td:first-child, .rank, [data-rank]").first().text().trim();
          const rankMatch = rankCell.match(/(\d+)/);
          if (rankMatch) {
            rank = parseInt(rankMatch[1], 10);
          }

          // Extract score (usually in a score column)
          const scoreCell = $row
            .find(".score, td:nth-child(3), [data-score]")
            .first()
            .text()
            .trim();
          const scoreMatch = scoreCell.match(/(\d+(?:\.\d+)?)/);
          if (scoreMatch) {
            score = parseFloat(scoreMatch[1]);
          }
        }
      });
    } catch (err) {
      // Contest page might not be accessible or contest might not exist yet
      console.log(`Could not check contest page for ${contestId}:`, err);
    }

    // Alternative: Check user's profile for contest history
    if (!attended) {
      try {
        const profileUrl = `https://leetcode.com/${username}/`;
        const profileResponse = await axios.get(profileUrl, {
          headers: {
            "User-Agent":
              "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
          },
          timeout: 15000,
        });

        const $profile = cheerio.load(profileResponse.data);

        // Look for contest history in the profile
        $profile(".contest-history, .contest-item, [data-contest-id]").each((_: number, element: cheerio.Element) => {
          const $el = $profile(element);
          const elementContestId =
            $el.attr("data-contest-id") ||
            $el.find("a").attr("href")?.match(/contest\/([^\/]+)/)?.[1];

          if (
            elementContestId === contestId ||
            $el.text().toLowerCase().includes(contestId.toLowerCase())
          ) {
            attended = true;

            // Try to extract rank
            const rankText = $el.find(".rank, .position").text().trim();
            const rankMatch = rankText.match(/(\d+)/);
            if (rankMatch) {
              rank = parseInt(rankMatch[1], 10);
            }

            // Try to extract score
            const scoreText = $el.find(".score, .points").text().trim();
            const scoreMatch = scoreText.match(/(\d+(?:\.\d+)?)/);
            if (scoreMatch) {
              score = parseFloat(scoreMatch[1]);
            }
          }
        });
      } catch (err) {
        console.log(`Could not check profile for ${username}:`, err);
      }
    }

    return {
      contestId,
      attended,
      rank,
      score,
    };
  } catch (error) {
    console.error(`Error checking participation for ${username} in ${contestId}:`, error);
    // Return not attended on error
    return {
      contestId,
      attended: false,
    };
  }
}

/**
 * Fetches LeetCode profile statistics using GraphQL API
 * Uses LeetCode's public GraphQL endpoint for reliable data fetching
 */
export async function fetchLeetCodeProfileStats(
  username: string,
): Promise<LeetCodeProfileStats | null> {
  try {
    console.log(`Fetching LeetCode profile stats via GraphQL for: ${username}`);
    
    const graphqlEndpoint = "https://leetcode.com/graphql/";
    
    // GraphQL query to fetch user profile stats
    const query = `
      query getUserProfile($username: String!) {
        matchedUser(username: $username) {
          username
          submitStats: submitStatsGlobal {
            acSubmissionNum {
              difficulty
              count
              submissions
            }
          }
        }
        userContestRanking(username: $username) {
          attendedContestsCount
          rating
          globalRanking
          totalParticipants
          topPercentage
        }
        userContestRankingHistory(username: $username) {
          attended
          rating
          problemsSolved
          totalProblems
          contest {
            title
            startTime
          }
        }
      }
    `;

    const variables = {
      username: username,
    };

    const response = await axios.post(
      graphqlEndpoint,
      {
        query,
        variables,
      },
      {
        headers: {
          "Content-Type": "application/json",
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
          Accept: "application/json",
          "Accept-Language": "en-US,en;q=0.9",
          Referer: "https://leetcode.com/",
          Origin: "https://leetcode.com",
        },
        timeout: 30000,
      },
    );

    if (response.data.errors) {
      console.error(`GraphQL errors for ${username}:`, response.data.errors);
      // Check if user doesn't exist
      if (response.data.errors.some((err: any) => err.message?.includes("not found") || err.message?.includes("does not exist"))) {
        console.warn(`User ${username} not found on LeetCode`);
        return null;
      }
      return null;
    }

    const data = response.data.data;
    
    if (!data || !data.matchedUser) {
      console.warn(`No data found for user ${username}`);
      return null;
    }

    // Extract problem stats
    let totalSolved = 0;
    let easySolved = 0;
    let mediumSolved = 0;
    let hardSolved = 0;

    if (data.matchedUser.submitStats?.acSubmissionNum) {
      const stats = data.matchedUser.submitStats.acSubmissionNum;
      stats.forEach((stat: { difficulty: string; count: number }) => {
        if (stat.difficulty === "Easy") {
          easySolved = stat.count || 0;
        } else if (stat.difficulty === "Medium") {
          mediumSolved = stat.count || 0;
        } else if (stat.difficulty === "Hard") {
          hardSolved = stat.count || 0;
        }
      });
      totalSolved = easySolved + mediumSolved + hardSolved;
    }

    // Extract contest rating and attendance
    let contestRating: number | null = null;
    let contestsAttended = 0;

    if (data.userContestRanking) {
      contestRating = data.userContestRanking.rating || null;
      contestsAttended = data.userContestRanking.attendedContestsCount || 0;
    }

    // If we have contest history, we can also count from there as a fallback
    if (contestsAttended === 0 && data.userContestRankingHistory) {
      const attendedContests = data.userContestRankingHistory.filter(
        (entry: { attended: boolean }) => entry.attended === true,
      );
      contestsAttended = attendedContests.length;
    }

    // Find the last attended contest and problems solved from GraphQL
    let lastContestProblemsSolved: number | null = null;
    let lastContestName: string | null = null;
    let lastContestDate: Date | null = null;
    
    if (data.userContestRankingHistory) {
      const attendedContests = data.userContestRankingHistory.filter(
        (entry: { attended: boolean; contest?: { title: string; startTime: number } }) => entry.attended === true,
      );
      if (attendedContests.length > 0) {
        // Get the most recent attended contest (they're usually sorted by date desc)
        // Sort by startTime to ensure we get the most recent
        const sortedContests = attendedContests.sort((a: any, b: any) => {
          const timeA = a.contest?.startTime || 0;
          const timeB = b.contest?.startTime || 0;
          return timeB - timeA; // Descending order (most recent first)
        });
        
        const lastAttended = sortedContests[0];
        lastContestProblemsSolved = lastAttended.problemsSolved || null;
        
        // Extract contest name and date from GraphQL response
        if (lastAttended.contest) {
          lastContestName = lastAttended.contest.title || null;
          if (lastAttended.contest.startTime) {
            // LeetCode returns startTime as Unix timestamp (seconds)
            lastContestDate = new Date(lastAttended.contest.startTime * 1000);
          }
        }
      }
    }

    // Log what we found
    console.log(`✅ Successfully fetched stats for ${username}:`, {
      totalSolved,
      easySolved,
      mediumSolved,
      hardSolved,
      contestRating,
      contestsAttended,
      lastContestProblemsSolved,
      lastContestName,
      lastContestDate: lastContestDate?.toISOString(),
    });

    // Return stats if we found at least totalSolved
    if (totalSolved > 0 || easySolved > 0 || mediumSolved > 0 || hardSolved > 0) {
      return {
        totalSolved: totalSolved || easySolved + mediumSolved + hardSolved,
        easySolved,
        mediumSolved,
        hardSolved,
        contestRating,
        contestsAttended,
        lastContestProblemsSolved,
        lastContestName,
        lastContestDate,
      };
    }

    console.warn(`No problem stats found for ${username}`);
    return null;
  } catch (error: any) {
    console.error(`Error fetching profile stats for ${username}:`, error?.message || error);
    return null;
  }
}

/**
 * Syncs contest data and attendance for all students
 */
export async function syncContestData(): Promise<void> {
  try {
    console.log("Starting LeetCode contest sync...");

    // Fetch current contests (but continue even if none found - we still need to sync profiles)
    const contests = await fetchLeetCodeContests();
    console.log(`Found ${contests.length} contests`);

    // Get all students with LeetCode usernames
    const students = await prisma.student.findMany({
      where: {
        leetCodeStats: {
          isNot: null,
        },
      },
      include: {
        leetCodeStats: true,
      },
    });

    console.log(`Processing ${students.length} students`);

    if (students.length === 0) {
      console.log("No students with LeetCode usernames found");
      return;
    }

    // Get the most recent contest (for last contest tracking)
    const mostRecentContest = contests.length > 0 ? contests[0] : null;

    // Process each contest
    for (const contest of contests) {
      try {
        // Create or update contest in database
        const dbContest = await prisma.contest.upsert({
          where: { contestId: contest.contestId },
          update: {
            name: contest.name,
            type: contest.type,
            startTime: contest.startTime,
            endTime: contest.endTime,
          },
          create: {
            contestId: contest.contestId,
            name: contest.name,
            type: contest.type,
            startTime: contest.startTime,
            endTime: contest.endTime,
          },
        });

        console.log(`Processing contest: ${contest.name} (${contest.contestId})`);

        // Check participation for each student
        for (const student of students) {
          if (!student.leetCodeStats?.username) continue;

          try {
            const participation = await checkContestParticipation(
              student.leetCodeStats.username,
              contest.contestId,
            );

            // Update or create attendance record
            const now = new Date();
            await prisma.contestAttendance.upsert({
              where: {
                contestId_studentId: {
                  contestId: dbContest.id,
                  studentId: student.id,
                },
              },
              update: {
                attended: participation.attended,
                rank: participation.rank,
                score: participation.score,
                fetchedAt: now,
              },
              create: {
                contestId: dbContest.id,
                studentId: student.id,
                attended: participation.attended,
                rank: participation.rank,
                score: participation.score,
                fetchedAt: now,
              },
            });

            // Add delay to avoid rate limiting
            await new Promise((resolve) => setTimeout(resolve, 1000));
          } catch (err) {
            console.error(
              `Error processing student ${student.id} for contest ${contest.contestId}:`,
              err,
            );
          }
        }
      } catch (err) {
        console.error(`Error processing contest ${contest.contestId}:`, err);
      }
    }

    // After processing contests, update LeetCodeStats for each student
    // This includes profile stats and last contest information
    console.log("Updating LeetCodeStats with profile data and last contest info...");

    for (const student of students) {
      if (!student.leetCodeStats?.username) continue;

      try {
        // Fetch profile stats
        console.log(`Fetching profile stats for ${student.leetCodeStats.username}...`);
        const profileStats = await fetchLeetCodeProfileStats(student.leetCodeStats.username);
        
        if (profileStats) {
          console.log(`✅ Successfully fetched stats for ${student.leetCodeStats.username}:`, {
            totalSolved: profileStats.totalSolved,
            easySolved: profileStats.easySolved,
            mediumSolved: profileStats.mediumSolved,
            hardSolved: profileStats.hardSolved,
            contestRating: profileStats.contestRating,
            contestsAttended: profileStats.contestsAttended,
          });
        } else {
          console.warn(`⚠️ Failed to fetch profile stats for ${student.leetCodeStats.username} - returned null`);
        }
        
        // Determine last contest info
        // Priority 1: Use GraphQL data (most reliable, includes contest name and date)
        let lastContestName: string | null = null;
        let lastContestDate: Date | null = null;
        let lastContestStatus: string | null = null;
        let lastContestProblemsSolved: number | null = null;

        if (profileStats) {
          // Get from GraphQL response (most reliable source)
          if (profileStats.lastContestName) {
            lastContestName = profileStats.lastContestName;
          }
          if (profileStats.lastContestDate) {
            lastContestDate = profileStats.lastContestDate;
          }
          if (profileStats.lastContestProblemsSolved !== null && profileStats.lastContestProblemsSolved !== undefined) {
            lastContestProblemsSolved = profileStats.lastContestProblemsSolved;
          }
          
          // If we have contest name from GraphQL, mark as attended
          if (lastContestName) {
            lastContestStatus = "ATTENDED";
          }
        }

        // Priority 2: Fallback to database if GraphQL didn't provide contest info
        if (!lastContestName) {
          const lastAttendedContest = await prisma.contestAttendance.findFirst({
            where: {
              studentId: student.id,
              attended: true,
            },
            include: {
              contest: true,
            },
            orderBy: {
              contest: {
                startTime: "desc",
              },
            },
          });

          if (lastAttendedContest) {
            lastContestName = lastAttendedContest.contest.name;
            lastContestDate = lastAttendedContest.contest.startTime;
            lastContestStatus = "ATTENDED";
          } else if (mostRecentContest) {
            // Priority 3: If no attended contests, show most recent contest as not attended
            lastContestName = mostRecentContest.name;
            lastContestDate = mostRecentContest.startTime;
            lastContestStatus = "NOT_ATTENDED";
          }
        }

        // Count total contests attended from ContestAttendance records
        const totalAttended = await prisma.contestAttendance.count({
          where: {
            studentId: student.id,
            attended: true,
          },
        });

        // Update LeetCodeStats with all information
        const updateData: {
          totalSolved?: number;
          easySolved?: number;
          mediumSolved?: number;
          hardSolved?: number;
          contestRating?: number | null;
          contestsAttended?: number;
          lastContestName?: string | null;
          lastContestDate?: Date | null;
          lastContestStatus?: string | null;
          lastContestProblemsSolved?: number | null;
          lastSyncedAt: Date;
        } = {
          lastSyncedAt: new Date(),
          contestsAttended: totalAttended, // Use actual count from database
        };

        // Only update profile stats if we successfully fetched them
        if (profileStats) {
          updateData.totalSolved = profileStats.totalSolved;
          updateData.easySolved = profileStats.easySolved;
          updateData.mediumSolved = profileStats.mediumSolved;
          updateData.hardSolved = profileStats.hardSolved;
          if (profileStats.contestRating !== null) {
            updateData.contestRating = profileStats.contestRating;
          }
          // Use profile contestsAttended if available and higher than database count
          if (profileStats.contestsAttended > totalAttended) {
            updateData.contestsAttended = profileStats.contestsAttended;
          }
        }

        // Always update last contest info (even if not attended)
        if (lastContestName) {
          updateData.lastContestName = lastContestName;
          updateData.lastContestDate = lastContestDate;
          updateData.lastContestStatus = lastContestStatus;
        }

        // Update problems solved in last contest if available
        if (lastContestProblemsSolved !== null) {
          updateData.lastContestProblemsSolved = lastContestProblemsSolved;
        }

        await prisma.leetCodeStats.update({
          where: { studentId: student.id },
          data: updateData,
        });

        console.log(`Updated LeetCodeStats for ${student.leetCodeStats.username}`);

        // Add delay to avoid rate limiting
        await new Promise((resolve) => setTimeout(resolve, 1000));
      } catch (err) {
        console.error(`Error updating LeetCodeStats for student ${student.id}:`, err);
        // Continue with other students even if one fails
      }
    }

    console.log("LeetCode contest sync completed successfully");
  } catch (error) {
    console.error("Error in contest sync:", error);
    throw error;
  }
}

