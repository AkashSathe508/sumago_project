import dotenv from "dotenv";
import app from "./app.js";
import { testDatabaseConnection } from "./config/db.js";
import { initHelpdeskReminderCron } from "./services/helpdeskReminder.service.js";

dotenv.config();

const PORT = process.env.PORT || 5000;

app.listen(PORT, async () => {
    console.log(`Server running on http://localhost:${PORT}`);

    await testDatabaseConnection();
    initHelpdeskReminderCron();
});
