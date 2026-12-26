import test from "node:test";
import assert from "node:assert/strict";

import { assertCanTransitionTaskStatus } from "../src/services/task.service.js";
import { parseHttpUrl, parseNonNegativeNumber } from "../src/utils/validation.js";

test("parseNonNegativeNumber accepts 0 and positive numbers and rejects negative/non-numbers", () => {
  assert.equal(parseNonNegativeNumber(0, "estimated_hours"), 0);
  assert.equal(parseNonNegativeNumber(3.5, "estimated_hours"), 3.5);

  assert.throws(() => parseNonNegativeNumber(-1, "estimated_hours"), {
    statusCode: 400,
  });
  assert.throws(() => parseNonNegativeNumber("4", "estimated_hours"), {
    statusCode: 400,
  });
  assert.throws(() => parseNonNegativeNumber(NaN, "estimated_hours"), {
    statusCode: 400,
  });
});

test("parseHttpUrl allows http/https URLs and rejects invalid or unsafe protocols", () => {
  assert.equal(
    parseHttpUrl("https://example.com/docs/spec", "url"),
    "https://example.com/docs/spec"
  );
  assert.equal(
    parseHttpUrl("http://localhost:3000/test", "url"),
    "http://localhost:3000/test"
  );

  assert.throws(() => parseHttpUrl("javascript:alert(1)", "url"), {
    statusCode: 400,
  });
  assert.throws(() => parseHttpUrl("ftp://example.com/file", "url"), {
    statusCode: 400,
  });
  assert.throws(() => parseHttpUrl("not a url", "url"), {
    statusCode: 400,
  });
});

test("assertCanTransitionTaskStatus restricts setting completed from any status (including creation) to manager or admin", () => {
  const reviewTask = { id: "t1", status: "review" };
  const inProgressTask = { id: "t2", status: "in_progress" };

  assert.throws(
    () =>
      assertCanTransitionTaskStatus(null, "completed", {
        role: "employee",
      }),
    { statusCode: 403 }
  );

  assert.throws(
    () =>
      assertCanTransitionTaskStatus(reviewTask, "completed", {
        role: "employee",
      }),
    { statusCode: 403 }
  );

  assert.throws(
    () =>
      assertCanTransitionTaskStatus(inProgressTask, "completed", {
        role: "employee",
      }),
    { statusCode: 403 }
  );

  assert.doesNotThrow(() =>
    assertCanTransitionTaskStatus(reviewTask, "completed", { role: "manager" })
  );
  assert.doesNotThrow(() =>
    assertCanTransitionTaskStatus(null, "completed", { role: "admin" })
  );
  assert.doesNotThrow(() =>
    assertCanTransitionTaskStatus(inProgressTask, "review", {
      role: "employee",
    })
  );
});
