
import { fetchAllProjects } from "../services/project.service.js";
import { addProject } from "../services/project.service.js";
import { fetchProjectById } from "../services/project.service.js";
import { removeProjectById } from "../services/project.service.js";
import { editProject } from "../services/project.service.js";


export const getProjects = async (req, res, next) => {
    try {
        const projects = await fetchAllProjects();

        res.status(200).json({
            success: true,
            count: projects.length,
            data: projects
        });
    } catch (error) {
        next(error);
    }
};

export const createProjectController = async (req, res, next) => {
    try {
        const project = await addProject(req.body);

        res.status(201).json({
            success: true,
            message: "Project created successfully",
            data: project
        });
    } catch (error) {
        next(error);
    }
};

export const getProjectByIdController = async (req, res, next) => {
    try {
        const project = await fetchProjectById(req.params.id);

        res.status(200).json({
            success: true,
            data: project
        });
    } catch (error) {
        next(error);
    }
};

export const updateProjectController = async (req, res, next) => {
    try {
        const project = await editProject(req.params.id, req.body);

        res.status(200).json({
            success: true,
            message: "Project updated successfully",
            data: project
        });
    } catch (error) {
        next(error);
    }
};




export const deleteProjectController = async (req, res, next) => {
    try {
        await removeProjectById(req.params.id);

        res.status(200).json({
            success: true,
            message: "Project deleted successfully"
        });
    } catch (error) {
        next(error);
    }
};



