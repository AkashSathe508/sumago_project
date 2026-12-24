import test from "node:test";
import assert from "node:assert/strict";

import {
  assertValidUUID,
  formatDateOnly,
  isValidUUID,
  parseStrictDate,
  validateAllowedFields,
} from "../src/utils/validation.js";
import errorHandler from "../src/middleware/error.middleware.js";

test("UUID validation accepts valid UUIDs and rejects malformed ones", () => {
  assert.equal(isValidUUID("550e8400-e29b-41d4-a716-446655440000"), true);
  assert.equal(isValidUUID("not-a-uuid"), false);
  assert.equal(isValidUUID(null), false);

  assert.throws(() => assertValidUUID("bad-uuid", "task ID"), {
    statusCode: 400,
    message: "Invalid task ID format",
  });
});

test("parseStrictDate rejects rollover calendar dates like 2026-02-31", () => {
  assert.equal(parseStrictDate("2026-12-24", "due_date"), "2026-12-24");

  assert.throws(() => parseStrictDate("2026-02-31", "due_date"), {
    statusCode: 400,
  });

  assert.throws(() => parseStrictDate("24-12-2026", "due_date"), {
    statusCode: 400,
  });
});

test("validateAllowedFields enforces allowed keys and non-empty objects", () => {
  const valid = validateAllowedFields({ title: "A" }, ["title", "status"], {
    requireNonEmpty: true,
  });
  assert.deepEqual(valid, { title: "A" });

  assert.throws(
    () => validateAllowedFields({}, ["title"], { requireNonEmpty: true }),
    { statusCode: 400, message: "At least one field is required" }
  );

  assert.throws(
    () => validateAllowedFields({ extra: 1 }, ["title"]),
    (err) => err.statusCode === 400 && err.invalidFields.includes("extra")
  );
});

test("formatDateOnly preserves local calendar date without UTC shift", () => {
  const localMidnight = new Date(2026, 11, 25, 0, 0, 0);
  assert.equal(formatDateOnly(localMidnight), "2026-12-25");
  assert.equal(formatDateOnly("2026-12-25"), "2026-12-25");
  assert.equal(formatDateOnly(null), null);
});

test("errorHandler maps PG/Multer errors and masks 500 stack details", () => {
  const createRes = () => {
    const res = {
      statusCode: 200,
      body: null,
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(payload) {
        this.body = payload;
        return this;
      },
    };
    return res;
  };

  const pgRes = createRes();
  errorHandler({ code: "22P02", message: "raw pg" }, {}, pgRes, () => {});
  assert.equal(pgRes.statusCode, 400);
  assert.equal(pgRes.body.success, false);

  const multerRes = createRes();
  errorHandler(
    { name: "MulterError", code: "LIMIT_FILE_SIZE", message: "File too large" },
    {},
    multerRes,
    () => {}
  );
  assert.equal(multerRes.statusCode, 400);

  const stringStatusRes = createRes();
  errorHandler(
    { statusCode: "403", message: "Storage policy denied" },
    {},
    stringStatusRes,
    () => {}
  );
  assert.equal(stringStatusRes.statusCode, 403);

  const origConsoleError = console.error;
  console.error = () => {};
  try {
    const serverRes = createRes();
    errorHandler(new Error("SECRET_DB_CONN_STRING"), {}, serverRes, () => {});
    assert.equal(serverRes.statusCode, 500);
    assert.equal(serverRes.body.message, "Internal Server Error");
  } finally {
    console.error = origConsoleError;
  }
});
