
import pool from "../config/db.js";

export const getAllProjects = async () => {
    const query = `
        SELECT
            id,
            project_name,
            description,
            manager_id,
            status,
            start_date,
            end_date,
            created_at
        FROM public.projects
        ORDER BY created_at DESC
    `;

    const result = await pool.query(query);

    return result.rows;
};


export const createProject = async (projectData) => {
    const {
        project_name,
        description,
        manager_id,
        status,
        start_date,
        end_date
    } = projectData;

    const query = `
        INSERT INTO public.projects
        (
            project_name,
            description,
            manager_id,
            status,
            start_date,
            end_date
        )
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *
    `;

    const values = [
        project_name,
        description || null,
        manager_id || null,
        status || "active",
        start_date || null,
        end_date || null
    ];

    const result = await pool.query(query, values);

    return result.rows[0];
};


export const getProjectById = async (id) => {
    const query = `
        SELECT *
        FROM public.projects
        WHERE id = $1
    `;

    const result = await pool.query(query, [id]);

    return result.rows[0];
};


export const updateProject = async (id, projectData) => {
    const {
        project_name,
        description,
        manager_id,
        status,
        start_date,
        end_date
    } = projectData;

    const query = `
        UPDATE public.projects
        SET
            project_name = COALESCE($1, project_name),
            description = COALESCE($2, description),
            manager_id = COALESCE($3, manager_id),
            status = COALESCE($4, status),
            start_date = COALESCE($5, start_date),
            end_date = COALESCE($6, end_date),
            updated_at = NOW()
        WHERE id = $7
        RETURNING *
    `;

    const values = [
        project_name ?? null,
        description ?? null,
        manager_id ?? null,
        status ?? null,
        start_date ?? null,
        end_date ?? null,
        id
    ];

    const result = await pool.query(query, values);

    return result.rows[0];
};



export const deleteProject = async (id) => {
    const query = `
        DELETE FROM public.projects
        WHERE id = $1
        RETURNING *
    `;

    const result = await pool.query(query, [id]);

    return result.rows[0];
};


