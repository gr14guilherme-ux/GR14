import app from "./app";
import { logger } from "./lib/logger";
import cron from "node-cron";
import { sendDailyPush } from "./routes/push";

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

app.listen(port, (err) => {
  if (err) {
    logger.error({ err }, "Error listening on port");
    process.exit(1);
  }

  logger.info({ port }, "Server listening");

  // Daily push at noon (server time)
  cron.schedule("0 12 * * *", () => {
    logger.info("Running daily push notification job");
    sendDailyPush().catch((e: unknown) => logger.error({ e }, "Daily push failed"));
  });
  logger.info("Daily push cron scheduled for 12:00");
});
