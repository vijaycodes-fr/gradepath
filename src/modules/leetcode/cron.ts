import cron from "node-cron";
import { syncContestData } from "./service";

/**
 * Schedule weekly contest sync
 * Runs every Sunday at 2 AM
 */
export function setupContestSyncCron() {
  // Run every Sunday at 2 AM
  cron.schedule("0 2 * * 0", async () => {
    console.log("Running scheduled LeetCode contest sync...");
    try {
      await syncContestData();
      console.log("Scheduled contest sync completed successfully");
    } catch (error) {
      console.error("Scheduled contest sync failed:", error);
    }
  });

  console.log("LeetCode contest sync cron job scheduled (Sundays at 2 AM)");
}

