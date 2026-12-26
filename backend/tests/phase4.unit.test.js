import test from "node:test";
import assert from "node:assert/strict";

import { validateManualTimeLogPayload } from "../src/services/timeLog.service.js";

test("validateManualTimeLogPayload accepts minutes or valid start/end range", () => {
  const byMinutes = validateManualTimeLogPayload({ minutes: 45 });
  assert.equal(byMinutes.minutes, 45);
  assert.equal(byMinutes.start_time, null);

  const byRange = validateManualTimeLogPayload({
    start_time: "2026-12-26T10:00:00Z",
    end_time: "2026-12-26T11:30:00Z",
  });
  assert.equal(byRange.minutes, 90);
});

test("validateManualTimeLogPayload rejects invalid minutes or reversed ranges", () => {
  assert.throws(() => validateManualTimeLogPayload({ minutes: 0 }), {
    statusCode: 400,
  });
  assert.throws(() => validateManualTimeLogPayload({ minutes: -10 }), {
    statusCode: 400,
  });
  assert.throws(
    () =>
      validateManualTimeLogPayload({
        start_time: "2026-12-26T10:00:00Z",
      }),
    { statusCode: 400 }
  );
  assert.throws(
    () =>
      validateManualTimeLogPayload({
        start_time: "2026-12-26T12:00:00Z",
        end_time: "2026-12-26T11:00:00Z",
      }),
    { statusCode: 400 }
  );
});
