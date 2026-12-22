
import express from "express";
import cors from "cors";

import healthRoutes from "./routes/health.routes.js";
import projectRoutes from "./routes/project.routes.js";
import ticketRoutes from "./routes/ticket.routes.js";
import ticketCommentRoutes from "./routes/ticketComment.routes.js";
import ticketHistoryRoutes from "./routes/ticketHistory.routes.js";
import taskRoutes from "./routes/task.routes.js";
import subtaskRoutes from "./routes/subtask.routes.js";
import taskCommentRoutes from "./routes/taskComment.routes.js";
import attachmentRoutes from "./routes/attachment.routes.js";
import kanbanRoutes from "./routes/kanban.routes.js";
import calendarRoutes from "./routes/calendar.routes.js";

import notFound from "./middleware/notFound.middleware.js";
import errorHandler from "./middleware/error.middleware.js";

const app = express();


app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Unified Work & Learning Platform API"
    });
});


app.use("/api/health", healthRoutes);
app.use("/api/helpdesk/projects", projectRoutes);
app.use("/api/helpdesk/tickets", ticketRoutes);
app.use("/api/helpdesk/tickets", ticketCommentRoutes);
app.use("/api/helpdesk/tickets", ticketHistoryRoutes);
app.use("/api/helpdesk/tasks", taskRoutes);
app.use("/api/helpdesk/tasks", subtaskRoutes);
app.use("/api/helpdesk/tasks", taskCommentRoutes);
app.use("/api/helpdesk", attachmentRoutes);
app.use("/api/helpdesk/projects", kanbanRoutes);
app.use("/api/helpdesk/calendar", calendarRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
