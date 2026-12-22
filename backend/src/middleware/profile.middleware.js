import pool from "../config/db.js";

export const attachUserProfile = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const query = `
      SELECT id, full_name, email, role, department
      FROM public.profiles
      WHERE id = $1::UUID;
    `;

    const result = await pool.query(query, [userId]);

    if (result.rows.length === 0) {
      return res.status(403).json({
        success: false,
        message: "User profile not found",
      });
    }

    req.profile = result.rows[0];

    next();
  } catch (error) {
    next(error);
  }
};