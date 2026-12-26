
import pool from "../config/db.js";

export const getAllProjects = async (userId, role) => {
  const query = `
    SELECT DISTINCT
      p.*,
      manager.full_name AS manager_name,
      COALESCE(task_stats.progress_percent, 0)::INT AS progress_percent
    FROM public.projects p
    LEFT JOIN public.profiles manager
      ON p.manager_id = manager.id
    LEFT JOIN public.project_members pm
      ON p.id = pm.project_id
    LEFT JOIN (
      SELECT
        project_id,
        ROUND(
          (COUNT(*) FILTER (WHERE status = 'completed')::NUMERIC * 100.0)
          / NULLIF(COUNT(*), 0)
        )::INT AS progress_percent
      FROM public.tasks
      WHERE is_deleted = FALSE
        AND project_id IS NOT NULL
      GROUP BY project_id
    ) task_stats
      ON task_stats.project_id = p.id
    WHERE
      p.is_deleted = FALSE
      AND (
        $2 = 'admin'
        OR ($2 = 'manager' AND p.manager_id = $1::UUID)
        OR ($2 = 'employee' AND pm.user_id = $1::UUID)
      )
    ORDER BY p.created_at DESC;
  `;

  const result = await pool.query(query, [userId, role]);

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
    SELECT
      p.*,
      COALESCE(task_stats.progress_percent, 0)::INT AS progress_percent
    FROM public.projects p
    LEFT JOIN (
      SELECT
        project_id,
        ROUND(
          (COUNT(*) FILTER (WHERE status = 'completed')::NUMERIC * 100.0)
          / NULLIF(COUNT(*), 0)
        )::INT AS progress_percent
      FROM public.tasks
      WHERE is_deleted = FALSE
        AND project_id IS NOT NULL
      GROUP BY project_id
    ) task_stats
      ON task_stats.project_id = p.id
    WHERE p.id = $1::UUID
      AND p.is_deleted = FALSE;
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
        WHERE id = $7::UUID
          AND is_deleted = FALSE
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
    UPDATE public.projects
    SET
      is_deleted = TRUE,
      updated_at = NOW()
    WHERE id = $1::UUID
      AND is_deleted = FALSE
    RETURNING *;
  `;

  const result = await pool.query(query, [id]);

  return result.rows[0];
};

export const checkProjectMembership = async (projectId, userId) => {
  const query = `
    SELECT 1
    FROM public.project_members
    WHERE project_id = $1::UUID
      AND user_id = $2::UUID
    LIMIT 1;
  `;

  const result = await pool.query(query, [projectId, userId]);

  return result.rows.length > 0;
};


export const addProjectMember = async (projectId, userId) => {
  const query = `
    INSERT INTO public.project_members (
      project_id,
      user_id
    )
    VALUES ($1::UUID, $2::UUID)
    ON CONFLICT (project_id, user_id) DO NOTHING
    RETURNING *;
  `;

  const result = await pool.query(query, [projectId, userId]);

  return result.rows[0] || null;
};


export const getProjectMembers = async (projectId) => {
  const query = `
    SELECT
      pm.id,
      pm.project_id,
      pm.user_id,
      pm.added_at,
      p.full_name,
      p.email,
      p.role,
      p.department
    FROM public.project_members pm
    INNER JOIN public.profiles p
      ON pm.user_id = p.id
    WHERE pm.project_id = $1::UUID
    ORDER BY pm.added_at DESC;
  `;

  const result = await pool.query(query, [projectId]);

  return result.rows;
};


export const removeProjectMember = async (projectId, userId) => {
  const query = `
    DELETE FROM public.project_members
    WHERE project_id = $1::UUID
      AND user_id = $2::UUID
    RETURNING *;
  `;

  const result = await pool.query(query, [projectId, userId]);

  return result.rows[0] || null;
};


export const getProfileById = async (userId) => {
  const query = `
    SELECT id, full_name, email, role
    FROM public.profiles
    WHERE id = $1::UUID;
  `;

  const result = await pool.query(query, [userId]);

  return result.rows[0] || null;
};


