import pool from "../config/db.js";

const escapeRegExp = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Detect @Full Name mentions in commentText from a pre-filtered list of accessible user profiles.
 * Matches longest names first to avoid prefix collisions.
 */
export const matchMentionsByFullName = (commentText, candidateProfiles) => {
  if (
    typeof commentText !== "string" ||
    !commentText.includes("@") ||
    !Array.isArray(candidateProfiles) ||
    candidateProfiles.length === 0
  ) {
    return [];
  }

  const sorted = [...candidateProfiles]
    .filter((p) => typeof p.full_name === "string" && p.full_name.trim())
    .sort((a, b) => b.full_name.trim().length - a.full_name.trim().length);

  const matched = [];
  const seenIds = new Set();

  for (const profile of sorted) {
    if (seenIds.has(profile.id)) continue;
    const escapedName = escapeRegExp(profile.full_name.trim());
    // Must start at start-of-string or whitespace/punctuation, then @Full Name, followed by end or non-word char
    const pattern = new RegExp(
      `(^|[\\s(\\[{"'])@${escapedName}(?=$|[^A-Za-z0-9_])`,
      "i"
    );
    if (pattern.test(commentText)) {
      matched.push(profile);
      seenIds.add(profile.id);
    }
  }

  return matched;
};

/**
 * Fetch profiles authorized to access a ticket (excluding optional actorId).
 */
export const getAccessibleTicketUsers = async (ticket, excludeUserId = null) => {
  const query = `
    SELECT DISTINCT p.id, p.full_name, p.email, p.role
    FROM public.profiles p
    LEFT JOIN public.projects pr
      ON pr.id = $1::UUID AND pr.is_deleted = FALSE
    WHERE
      ($4::UUID IS NULL OR p.id <> $4::UUID)
      AND (
        p.role = 'admin'
        OR ($1::UUID IS NOT NULL AND p.role = 'manager' AND pr.manager_id = p.id)
        OR ($2::UUID IS NOT NULL AND p.id = $2::UUID)
        OR ($3::UUID IS NOT NULL AND p.id = $3::UUID)
      );
  `;

  const result = await pool.query(query, [
    ticket.project_id || null,
    ticket.raised_by || null,
    ticket.assigned_to || null,
    excludeUserId || null,
  ]);

  return result.rows;
};

/**
 * Fetch profiles authorized to access a task (excluding optional actorId).
 */
export const getAccessibleTaskUsers = async (task, excludeUserId = null) => {
  const query = `
    SELECT DISTINCT p.id, p.full_name, p.email, p.role
    FROM public.profiles p
    LEFT JOIN public.projects pr
      ON pr.id = $2::UUID AND pr.is_deleted = FALSE
    WHERE
      ($4::UUID IS NULL OR p.id <> $4::UUID)
      AND (
        p.role = 'admin'
        OR ($2::UUID IS NOT NULL AND p.role = 'manager' AND pr.manager_id = p.id)
        OR (
          $3::UUID IS NOT NULL
          AND p.id = $3::UUID
          AND (
            $2::UUID IS NULL
            OR EXISTS (
              SELECT 1 FROM public.project_members pm
              WHERE pm.project_id = $2::UUID AND pm.user_id = p.id
            )
          )
        )
        OR (
          p.role = 'employee'
          AND EXISTS (
            SELECT 1 FROM public.subtasks s
            WHERE s.task_id = $1::UUID AND s.assigned_to = p.id
          )
          AND (
            $2::UUID IS NULL
            OR EXISTS (
              SELECT 1 FROM public.project_members pm
              WHERE pm.project_id = $2::UUID AND pm.user_id = p.id
            )
          )
        )
      );
  `;

  const result = await pool.query(query, [
    task.id,
    task.project_id || null,
    task.assigned_to || null,
    excludeUserId || null,
  ]);

  return result.rows;
};
