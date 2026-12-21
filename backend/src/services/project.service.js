
import { getAllProjects } from "../models/project.model.js";
import { createProject as insertProject } from "../models/project.model.js";
import { getProjectById as findProjectById } from "../models/project.model.js";
import { deleteProject as removeProject } from "../models/project.model.js";
import { updateProject as modifyProject } from "../models/project.model.js";


export const fetchAllProjects = async () => {
    const projects = await getAllProjects();

    return projects;
    
};

export const addProject = async (projectData) => {
    if (!projectData.project_name?.trim()) {
        const error = new Error("Project name is required");
        error.statusCode = 400;
        throw error;
    }

    return await insertProject(projectData);
};


export const fetchProjectById = async (id) => {
    const project = await findProjectById(id);

    if (!project) {
        const error = new Error("Project not found");
        error.statusCode = 404;
        throw error;
    }

    return project;
};




export const removeProjectById = async (id) => {
    const project = await removeProject(id);

    if (!project) {
        const error = new Error("Project not found");
        error.statusCode = 404;
        throw error;
    }

    return project;
};

export const editProject = async (id, projectData) => {
    const project = await modifyProject(id, projectData);

    if (!project) {
        const error = new Error("Project not found");
        error.statusCode = 404;
        throw error;
    }

    return project;
};


