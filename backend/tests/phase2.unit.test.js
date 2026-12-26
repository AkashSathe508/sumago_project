import test from "node:test";
import assert from "node:assert/strict";

import {
  getPrioritySlaHours,
  validateTicketStatusTransition,
} from "../src/services/ticket.service.js";

const admin = { id: "aaaa1111-1111-1111-1111-111111111111", role: "admin" };
const manager = { id: "bbbb2222-2222-2222-2222-222222222222", role: "manager" };
const raiser = { id: "cccc3333-3333-3333-3333-333333333333", role: "employee" };
const assignee = { id: "dddd4444-4444-4444-4444-444444444444", role: "employee" };

test("getPrioritySlaHours returns expected SLA hours for every priority", () => {
  assert.equal(getPrioritySlaHours("urgent"), 4);
  assert.equal(getPrioritySlaHours("high"), 8);
  assert.equal(getPrioritySlaHours("medium"), 24);
  assert.equal(getPrioritySlaHours("low"), 72);
});

test("validateTicketStatusTransition enforces status flow and rejects invalid jumps", () => {
  assert.doesNotThrow(() =>
    validateTicketStatusTransition(
      { status: "open", raised_by: raiser.id, assigned_to: assignee.id },
      "assigned",
      manager,
      true
    )
  );

  assert.doesNotThrow(() =>
    validateTicketStatusTransition(
      { status: "assigned", raised_by: raiser.id, assigned_to: assignee.id },
      "in_progress",
      assignee,
      false
    )
  );

  assert.doesNotThrow(() =>
    validateTicketStatusTransition(
      { status: "in_progress", raised_by: raiser.id, assigned_to: assignee.id },
      "pending",
      assignee,
      false
    )
  );

  assert.doesNotThrow(() =>
    validateTicketStatusTransition(
      { status: "pending", raised_by: raiser.id, assigned_to: assignee.id },
      "in_progress",
      assignee,
      false
    )
  );

  assert.throws(
    () =>
      validateTicketStatusTransition(
        { status: "open", raised_by: raiser.id, assigned_to: assignee.id },
        "resolved",
        admin,
        false
      ),
    { statusCode: 400 }
  );

  assert.throws(
    () =>
      validateTicketStatusTransition(
        { status: "pending", raised_by: raiser.id, assigned_to: assignee.id },
        "resolved",
        assignee,
        false
      ),
    { statusCode: 400 }
  );

  assert.throws(
    () =>
      validateTicketStatusTransition(
        { status: "in_progress", raised_by: raiser.id, assigned_to: assignee.id },
        "closed",
        raiser,
        false
      ),
    { statusCode: 400 }
  );
});

test("validateTicketStatusTransition enforces role permissions on resolve, close, and reopen", () => {
  // Raiser (non-assignee) cannot resolve
  assert.throws(
    () =>
      validateTicketStatusTransition(
        { status: "in_progress", raised_by: raiser.id, assigned_to: assignee.id },
        "resolved",
        raiser,
        false
      ),
    { statusCode: 403 }
  );

  // Assignee can resolve
  assert.doesNotThrow(() =>
    validateTicketStatusTransition(
      { status: "in_progress", raised_by: raiser.id, assigned_to: assignee.id },
      "resolved",
      assignee,
      false
    )
  );

  // Assignee (non-raiser) cannot close
  assert.throws(
    () =>
      validateTicketStatusTransition(
        { status: "resolved", raised_by: raiser.id, assigned_to: assignee.id },
        "closed",
        assignee,
        false
      ),
    { statusCode: 403 }
  );

  // Raiser and project manager can close
  assert.doesNotThrow(() =>
    validateTicketStatusTransition(
      { status: "resolved", raised_by: raiser.id, assigned_to: assignee.id },
      "closed",
      raiser,
      false
    )
  );
  assert.doesNotThrow(() =>
    validateTicketStatusTransition(
      { status: "resolved", raised_by: raiser.id, assigned_to: assignee.id },
      "closed",
      manager,
      true
    )
  );

  // Assignee (non-raiser) cannot reopen; raiser, admin, and manager-assignee can reopen
  assert.throws(
    () =>
      validateTicketStatusTransition(
        { status: "closed", raised_by: raiser.id, assigned_to: assignee.id },
        "open",
        assignee,
        false
      ),
    { statusCode: 403 }
  );

  const reopenResult = validateTicketStatusTransition(
    { status: "closed", raised_by: raiser.id, assigned_to: assignee.id },
    "open",
    raiser,
    false
  );
  assert.equal(reopenResult.isReopen, true);
  assert.equal(reopenResult.remarks, "Ticket reopened");
});
