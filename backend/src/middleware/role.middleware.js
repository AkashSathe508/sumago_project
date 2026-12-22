const MODULE_3_ROLES = [
  "admin",
  "manager",
  "employee",
];

export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    try {
      if (!req.profile || !req.profile.role) {
        return res.status(403).json({
          success: false,
          message: "User role not found",
        });
      }

      if (!allowedRoles.includes(req.profile.role)) {
        return res.status(403).json({
          success: false,
          message: "You do not have permission to access this resource",
        });
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

export { MODULE_3_ROLES };
