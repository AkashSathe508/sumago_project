
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();


app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/uploads", express.static("uploads"));


app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Unified Work & Learning Platform API",
        module: "Module 3 - Helpdesk & Task Management"
    });
});


app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Backend server is running"
    });
});

app.get("/api/helpdesk", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Helpdesk API is working"
    });
});

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API endpoint not found"
    });
});

app.use((err, req, res, next) => {
    console.error(err.stack);

    res.status(500).json({
        success: false,
        message: "Internal Server Error"
    });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
