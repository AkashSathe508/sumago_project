import test from "node:test";
import assert from "node:assert/strict";
import {
  addDaysToDateStr,
  calculateLevel,
  extractYouTubeId,
  getLevelRecommendation,
  parsePagination,
  sanitizeHtml,
  validateQuestionPayload,
} from "../src/utils/examValidation.js";

test("calculateLevel handles exact boundaries (39.9, 40, 70, 70.1)", () => {
  assert.equal(calculateLevel(39.9), "Beginner");
  assert.equal(calculateLevel(40), "Intermediate");
  assert.equal(calculateLevel(70), "Intermediate");
  assert.equal(calculateLevel(70.1), "Advanced");
  assert.ok(getLevelRecommendation("Beginner").toLowerCase().includes("notes"));
  assert.ok(getLevelRecommendation("Intermediate").toLowerCase().includes("weak"));
  assert.ok(getLevelRecommendation("Advanced").toLowerCase().includes("mock"));
});

test("extractYouTubeId validates watch, youtu.be, and shorts URLs and rejects others", () => {
  assert.equal(
    extractYouTubeId("https://www.youtube.com/watch?v=dQw4w9WgXcQ"),
    "dQw4w9WgXcQ"
  );
  assert.equal(extractYouTubeId("https://youtu.be/dQw4w9WgXcQ"), "dQw4w9WgXcQ");
  assert.equal(
    extractYouTubeId("https://www.youtube.com/shorts/dQw4w9WgXcQ"),
    "dQw4w9WgXcQ"
  );
  assert.equal(extractYouTubeId("https://vimeo.com/123456789"), null);
  assert.equal(extractYouTubeId("not-a-url"), null);
});

test("validateQuestionPayload rejects duplicate options and invalid correct_option", () => {
  assert.throws(
    () =>
      validateQuestionPayload({
        question: "Capital of Maharashtra?",
        option_a: "Mumbai",
        option_b: "mumbai",
        option_c: "Pune",
        option_d: "Nagpur",
        correct_option: "A",
      }),
    /different/
  );

  assert.throws(
    () =>
      validateQuestionPayload({
        question: "Capital?",
        option_a: "A",
        option_b: "B",
        option_c: "C",
        option_d: "D",
        correct_option: "E",
      }),
    /correct_option/
  );

  assert.doesNotThrow(() =>
    validateQuestionPayload({
      question: "Capital of Maharashtra?",
      option_a: "Mumbai",
      option_b: "Pune",
      option_c: "Nagpur",
      option_d: "Nashik",
      correct_option: "A",
      difficulty: "easy",
    })
  );
});

test("sanitizeHtml strips scripts, iframes, event handlers, and javascript URIs", () => {
  const dirty =
    '<p onclick="alert(1)">Hello</p><script>steal()</script><a href="javascript:void(0)">Link</a>';
  const clean = sanitizeHtml(dirty);
  assert.equal(clean.includes("<script"), false);
  assert.equal(clean.includes("onclick"), false);
  assert.equal(clean.includes("javascript:"), false);
  assert.ok(clean.includes("<p>Hello</p>"));
});

test("parsePagination clamps limit to 50 and page >= 1", () => {
  assert.deepEqual(parsePagination({ page: "0", limit: "200" }), {
    page: 1,
    limit: 50,
    offset: 0,
  });
  assert.deepEqual(parsePagination({ page: "2", limit: "10" }), {
    page: 2,
    limit: 10,
    offset: 10,
  });
});

test("addDaysToDateStr computes exact calendar offsets", () => {
  assert.equal(addDaysToDateStr("2026-12-30", 3), "2027-01-02");
});
