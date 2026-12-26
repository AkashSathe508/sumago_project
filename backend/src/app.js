
import express from "express";
import cors from "cors";

// Routes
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
import notificationRoutes from "./routes/notification.routes.js";
import myWorkRoutes from "./routes/myWork.routes.js";
import reportRoutes from "./routes/report.routes.js";
import module4Routes from "./routes/module4.routes.js";

// Middlewares
import notFound from "./middleware/notFound.middleware.js";
import errorHandler from "./middleware/error.middleware.js";
import { authenticateUser } from "./middleware/auth.middleware.js";
import { attachUserProfile } from "./middleware/profile.middleware.js";
import { authorizeRoles } from "./middleware/role.middleware.js";

const app = express();

// 1. Global middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 2. Public routes
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Unified Work & Learning Platform API"
    });
});

app.use("/api/health", healthRoutes);

// 3. Protected authentication check
app.get(
    "/api/helpdesk/auth-check",
    authenticateUser,
    (req, res) => {
        res.status(200).json({
            success: true,
            message: "Authentication successful",
            user: {
                id: req.user.id,
                email: req.user.email
            }
        });
    }
);
// Authentication middleware
app.use(
  "/api/helpdesk",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("admin", "manager", "employee")
);

// 4. Application routes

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
app.use("/api/helpdesk/notifications", notificationRoutes);
app.use("/api/helpdesk/my-work", myWorkRoutes);
app.use("/api/helpdesk/reports", reportRoutes);

// Module 4: Spardha Pariksha
app.use("/api/exams", module4Routes);

// 5. 404 Not Found middleware
app.use(notFound);

// 6. Global error handling middleware
app.use(errorHandler);

export default app;
