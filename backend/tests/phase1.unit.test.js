import test from "node:test";
import assert from "node:assert/strict";

import { canAccessTicket } from "../src/utils/authorization.js";

test("canAccessTicket allows managers to view/reopen projectless tickets they raised or are assigned to", async () => {
  const managerId = "11111111-1111-1111-1111-111111111111";
  const otherId = "22222222-2222-2222-2222-222222222222";
  const managerProfile = { id: managerId, role: "manager" };

  assert.equal(
    await canAccessTicket(
      { id: "t1", project_id: null, raised_by: managerId, assigned_to: null },
      managerProfile
    ),
    true
  );

  assert.equal(
    await canAccessTicket(
      { id: "t2", project_id: null, raised_by: otherId, assigned_to: managerId },
      managerProfile
    ),
    true
  );

  assert.equal(
    await canAccessTicket(
      { id: "t3", project_id: null, raised_by: otherId, assigned_to: otherId },
      managerProfile
    ),
    false
  );
});
