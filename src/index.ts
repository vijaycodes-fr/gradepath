import cors from "cors";
import express from "express";
import { errorHandler } from "./middleware/errorHandler";
import { notFound } from "./middleware/notFound";
import routes from "./routes";
import { PORT } from "./utils/env";
import { prisma } from "./utils/prisma";
import { setupContestSyncCron } from "./modules/leetcode/cron";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api", routes);

app.use(notFound);
app.use(errorHandler);

const start = async () => {
  try {
    await prisma.$connect();
    
    // Setup CRON job for contest sync
    setupContestSyncCron();
    
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server", error);
    process.exit(1);
  }
};

void start();

