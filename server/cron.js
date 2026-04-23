const cron = require("node-cron");
const { autoCancelAndComplete } = require("./controllers/seatController");

cron.schedule("*/1 * * * *", async () => {
  console.log("Running booking job...");
  await autoCancelAndComplete();
});