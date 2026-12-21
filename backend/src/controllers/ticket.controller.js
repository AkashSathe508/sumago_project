
import { addTicket,
    fetchAllTickets,
    fetchTicketById,
    assignTicketToUser,
    changeTicketStatus,
    changeTicketPriority
} from "../services/ticket.service.js";

export const createTicketController = async (req, res, next) => {
    try {
        const ticket = await addTicket(req.body);

        res.status(201).json({
            success: true,
            message: "Ticket created successfully",
            data: ticket
        });

    } catch (error) {
        next(error);
    }
};


export const getAllTicketsController = async (req, res, next) => {
    try {
        const tickets = await fetchAllTickets();

        res.status(200).json({
            success: true,
            count: tickets.length,
            data: tickets
        });
    } catch (error) {
        next(error);
    }
};

export const getTicketByIdController = async (req, res, next) => {
    try {
        const ticket = await fetchTicketById(req.params.id);

        res.status(200).json({
            success: true,
            data: ticket
        });
    } catch (error) {
        next(error);
    }
};



export const assignTicketController = async (req, res, next) => {
    try {
        const { assigned_to, changed_by } = req.body || {};

        const ticket = await assignTicketToUser(
            req.params.id,
            assigned_to,
            changed_by
        );

        res.status(200).json({
            success: true,
            message: "Ticket assigned and history recorded successfully",
            data: ticket
        });
    } catch (error) {
        next(error);
    }
};







export const updateTicketStatusController = async (req, res, next) => {
    try {
        const { status, changed_by } = req.body || {};

        const ticket = await changeTicketStatus(
            req.params.id,
            status,
            changed_by
        );

        res.status(200).json({
            success: true,
            message: "Ticket status updated and history recorded",
            data: ticket
        });

    } catch (error) {
        next(error);
    }
};


export const updateTicketPriorityController = async (req, res, next) => {
    try {
        const { priority } = req.body || {};

        if (!priority) {
            return res.status(400).json({
                success: false,
                message: "Priority is required"
            });
        }

        const ticket = await changeTicketPriority(
            req.params.id,
            priority
        );

        res.status(200).json({
            success: true,
            message: "Ticket priority updated successfully",
            data: ticket
        });
    } catch (error) {
        next(error);
    }
};



