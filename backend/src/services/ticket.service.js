
import { createTicket,
    getAllTickets,
    getTicketById,
    assignTicket,
    updateTicketStatus,
    updateTicketPriority
} from "../models/ticket.model.js";

export const addTicket = async (ticketData) => {
    const {
        title,
        description,
        raised_by,
        priority,
        due_at
    } = ticketData;

    // Validate required fields
    if (!title || !title.trim()) {
        const error = new Error("Ticket title is required");
        error.statusCode = 400;
        throw error;
    }

    if (!description || !description.trim()) {
        const error = new Error("Ticket description is required");
        error.statusCode = 400;
        throw error;
    }

    if (!raised_by) {
        const error = new Error("Ticket creator is required");
        error.statusCode = 400;
        throw error;
    }

    // Validate priority
    const validPriorities = ["low", "medium", "high", "urgent"];

    if (priority && !validPriorities.includes(priority)) {
        const error = new Error("Invalid ticket priority");
        error.statusCode = 400;
        throw error;
    }

    // Validate due date
    if (due_at && Number.isNaN(Date.parse(due_at))) {
        const error = new Error("Invalid ticket due date");
        error.statusCode = 400;
        throw error;
    }

    return await createTicket(ticketData);
};



export const fetchAllTickets = async () => {
    return await getAllTickets();
};

export const fetchTicketById = async (id) => {
    const ticket = await getTicketById(id);

    if (!ticket) {
        const error = new Error("Ticket not found");
        error.statusCode = 404;
        throw error;
    }

    return ticket;
};





export const assignTicketToUser = async (
    ticketId,
    userId,
    changedBy
) => {
    if (!userId) {
        const error = new Error("Assigned user ID is required");
        error.statusCode = 400;
        throw error;
    }

    if (!changedBy) {
        const error = new Error("Person making the change is required");
        error.statusCode = 400;
        throw error;
    }

    const ticket = await assignTicket(ticketId, userId, changedBy);

    if (!ticket) {
        const error = new Error("Ticket not found");
        error.statusCode = 404;
        throw error;
    }

    return ticket;
};





export const changeTicketStatus = async (
    ticketId,
    status,
    changedBy
) => {
    const validStatuses = [
        "open",
        "assigned",
        "in_progress",
        "pending",
        "resolved",
        "closed"
    ];

    if (!validStatuses.includes(status)) {
        const error = new Error("Invalid ticket status");
        error.statusCode = 400;
        throw error;
    }

    if (!changedBy) {
        const error = new Error("Person making the change is required");
        error.statusCode = 400;
        throw error;
    }

    const ticket = await updateTicketStatus(
        ticketId,
        status,
        changedBy
    );

    if (!ticket) {
        const error = new Error("Ticket not found");
        error.statusCode = 404;
        throw error;
    }

    return ticket;
};


export const changeTicketPriority = async (ticketId, priority) => {
    const validPriorities = ["low", "medium", "high", "urgent"];

    if (!validPriorities.includes(priority)) {
        const error = new Error("Invalid ticket priority");
        error.statusCode = 400;
        throw error;
    }

    const ticket = await updateTicketPriority(ticketId, priority);

    if (!ticket) {
        const error = new Error("Ticket not found");
        error.statusCode = 404;
        throw error;
    }

    return ticket;
};


