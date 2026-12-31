const PG_ERROR_MAP = {
  "22P02": { statusCode: 400, message: "Invalid identifier or input format" },
  "22007": { statusCode: 400, message: "Invalid date or time format" },
  "22008": { statusCode: 400, message: "Date or time value out of range" },
  "23502": { statusCode: 400, message: "Missing required database field" },
  "23503": { statusCode: 400, message: "Referenced record does not exist" },
  "23505": { statusCode: 409, message: "Duplicate resource already exists" },
  "23514": { statusCode: 400, message: "Request violates a field constraint" },
};

const errorHandler = (err, req, res, next) => {
  const numericStatus = Number(err.statusCode);
  let statusCode =
    Number.isInteger(numericStatus) && numericStatus >= 100 && numericStatus < 600
      ? numericStatus
      : 500;
  let message = err.message || "Internal Server Error";

  // Malformed JSON payload from express.json()
  if (err.type === "entity.parse.failed" || (err instanceof SyntaxError && err.status === 400)) {
    statusCode = 400;
    message = "Invalid JSON payload";
  }
  // Multer upload errors
  else if (err.name === "MulterError") {
    statusCode = err.code === "LIMIT_FILE_SIZE" ? 400 : 400;
    const maxMb = req.uploadMaxSizeMb || 10;
    message =
      err.code === "LIMIT_FILE_SIZE"
        ? `File size exceeds the ${maxMb} MB limit`
        : err.message;
  }
  // PostgreSQL error codes
  else if (err.code && PG_ERROR_MAP[err.code]) {
    statusCode = PG_ERROR_MAP[err.code].statusCode;
    message = PG_ERROR_MAP[err.code].message;
  }

  if (statusCode >= 500) {
    console.error(err.stack || err);
    message = "Internal Server Error";
  }

  const response = {
    success: false,
    message,
  };

  if (err.invalidFields) {
    response.invalidFields = err.invalidFields;
  }

  res.status(statusCode).json(response);
};

export default errorHandler;
