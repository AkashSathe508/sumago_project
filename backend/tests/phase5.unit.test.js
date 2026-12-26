import test from "node:test";
import assert from "node:assert/strict";

import { matchMentionsByFullName } from "../src/utils/mentions.js";
import {
  safeSendHelpdeskEmail,
  setHelpdeskEmailSender,
} from "../src/utils/helpdeskMailer.js";

test("matchMentionsByFullName matches accessible @Full Name mentions case-insensitively and avoids partial collisions", () => {
  const candidates = [
    { id: "u1", full_name: "Test emp", email: "a@example.com" },
    { id: "u2", full_name: "Test emp1", email: "b@example.com" },
    { id: "u3", full_name: "Alice Johnson", email: "c@example.com" },
  ];

  const matched = matchMentionsByFullName(
    "Hey @test emp1 and @Alice Johnson, please review.",
    candidates
  );

  assert.deepEqual(
    matched.map((u) => u.id).sort(),
    ["u2", "u3"]
  );

  // Unknown or inaccessible users (not in candidate list) are never matched
  const none = matchMentionsByFullName("Hello @Bob Builder", candidates);
  assert.equal(none.length, 0);
});

test("safeSendHelpdeskEmail does not throw when SMTP transport fails", async () => {
  const origConsoleError = console.error;
  console.error = () => {};
  setHelpdeskEmailSender(async () => {
    throw new Error("SMTP connection refused");
  });

  try {
    const res = await safeSendHelpdeskEmail({
      to: "user@example.com",
      subject: "Test",
      text: "Body",
    });
    assert.equal(res.failed, true);
    assert.equal(res.error, "SMTP connection refused");
  } finally {
    setHelpdeskEmailSender(null);
    console.error = origConsoleError;
  }
});
