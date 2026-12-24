import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";

dotenv.config();

import app from "../src/app.js";
import pool from "../src/config/db.js";
import supabase from "../src/config/supabase.js";

const testAuthClient = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

const runTag = `m3e2e_${Date.now()}`;
const testPassword = `T3st!${Date.now()}Aa`;

let server;
let baseUrl;

const createdUserIds = [];
const createdProjectIds = [];
const createdTicketIds = [];
const createdTaskIds = [];
const createdStoragePaths = [];

const users = {};

const createTestUser = async (key, role, department = "Engineering") => {
  const email = `${runTag}_${key}@example.com`;
  const { data: created, error: createErr } = await supabase.auth.admin.createUser({
    email,
    password: testPassword,
    email_confirm: true,
  });
  if (createErr) throw createErr;

  const userId = created.user.id;
  createdUserIds.push(userId);

  await pool.query(
    `INSERT INTO public.profiles (id, full_name, email, role, department)
     VALUES ($1::UUID, $2, $3, $4, $5)
     ON CONFLICT (id) DO UPDATE SET role = EXCLUDED.role, full_name = EXCLUDED.full_name`,
    [userId, `Test ${key}`, email, role, department]
  );

  const { data: signedIn, error: signInErr } =
    await testAuthClient.auth.signInWithPassword({ email, password: testPassword });
  if (signInErr) throw signInErr;

  users[key] = {
    id: userId,
    email,
    role,
    token: signedIn.session.access_token,
  };
};

const api = async (path, { method = "GET", token = null, body = undefined, formData = undefined } = {}) => {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;

  let payload;
  if (formData) {
    payload = formData;
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: payload,
  });

  const data = await res.json().catch(() => null);
  return { status: res.status, data };
};

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;

  await createTestUser("admin", "admin");
  await createTestUser("manager1", "manager");
  await createTestUser("manager2", "manager");
  await createTestUser("emp1", "employee");
  await createTestUser("emp2", "employee");
  await createTestUser("student", "student");
});

after(async () => {
  try {
    if (createdStoragePaths.length > 0) {
      await supabase.storage
        .from("module3-attachments")
        .remove(createdStoragePaths);
    }

    if (createdTicketIds.length > 0) {
      await pool.query(`DELETE FROM public.tickets WHERE id = ANY($1::UUID[])`, [
        createdTicketIds,
      ]);
    }

    if (createdTaskIds.length > 0) {
      await pool.query(`DELETE FROM public.tasks WHERE id = ANY($1::UUID[])`, [
        createdTaskIds,
      ]);
    }

    if (createdProjectIds.length > 0) {
      await pool.query(`DELETE FROM public.projects WHERE id = ANY($1::UUID[])`, [
        createdProjectIds,
      ]);
    }

    for (const userId of createdUserIds) {
      await supabase.auth.admin.deleteUser(userId);
    }
  } finally {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await pool.end();
  }
});

test("Health & authentication & role gates", async () => {
  const health = await api("/api/health");
  assert.equal(health.status, 200);
  assert.equal(health.data.success, true);

  const missingToken = await api("/api/helpdesk/projects");
  assert.equal(missingToken.status, 401);

  const invalidToken = await api("/api/helpdesk/projects", {
    token: "invalid.jwt.token",
  });
  assert.equal(invalidToken.status, 401);

  const studentAccess = await api("/api/helpdesk/projects", {
    token: users.student.token,
  });
  assert.equal(studentAccess.status, 403);
});

test("Full Module 3 workflow: Projects, Members, Tickets, Tasks, Subtasks, Comments, Attachments, Kanban, Calendar", async () => {
  // 1. Employee cannot create project
  const empCreateProj = await api("/api/helpdesk/projects", {
    method: "POST",
    token: users.emp1.token,
    body: { project_name: `${runTag}_Blocked` },
  });
  assert.equal(empCreateProj.status, 403);

  // 2. Manager1 cannot create project for manager2
  const m1StealProj = await api("/api/helpdesk/projects", {
    method: "POST",
    token: users.manager1.token,
    body: { project_name: `${runTag}_Steal`, manager_id: users.manager2.id },
  });
  assert.equal(m1StealProj.status, 403);

  // 3. Invalid project date range rejected (400)
  const badDatesProj = await api("/api/helpdesk/projects", {
    method: "POST",
    token: users.manager1.token,
    body: {
      project_name: `${runTag}_BadDates`,
      start_date: "2026-12-30",
      end_date: "2026-12-01",
    },
  });
  assert.equal(badDatesProj.status, 400);

  // 4. Manager1 creates Project 1; Admin creates Project 2 for Manager2
  const p1Res = await api("/api/helpdesk/projects", {
    method: "POST",
    token: users.manager1.token,
    body: {
      project_name: `${runTag}_Project_1`,
      description: "Primary project",
      start_date: "2026-12-01",
      end_date: "2026-12-31",
    },
  });
  assert.equal(p1Res.status, 201);
  const project1Id = p1Res.data.data.id;
  createdProjectIds.push(project1Id);
  assert.equal(p1Res.data.data.manager_id, users.manager1.id);

  const p2Res = await api("/api/helpdesk/projects", {
    method: "POST",
    token: users.admin.token,
    body: {
      project_name: `${runTag}_Project_2`,
      manager_id: users.manager2.id,
    },
  });
  assert.equal(p2Res.status, 201);
  const project2Id = p2Res.data.data.id;
  createdProjectIds.push(project2Id);

  // 5. Invalid UUID -> 400
  const badUuid = await api("/api/helpdesk/projects/not-a-uuid", {
    token: users.admin.token,
  });
  assert.equal(badUuid.status, 400);

  // 6. Cross-manager access blocked (403)
  const m2GetP1 = await api(`/api/helpdesk/projects/${project1Id}`, {
    token: users.manager2.token,
  });
  assert.equal(m2GetP1.status, 403);

  // 7. Project membership: add emp1, duplicate 409, non-employee 400, employee blocked 403
  const addEmp1 = await api(`/api/helpdesk/projects/${project1Id}/members`, {
    method: "POST",
    token: users.manager1.token,
    body: { userId: users.emp1.id },
  });
  assert.equal(addEmp1.status, 201);

  const dupEmp1 = await api(`/api/helpdesk/projects/${project1Id}/members`, {
    method: "POST",
    token: users.manager1.token,
    body: { userId: users.emp1.id },
  });
  assert.equal(dupEmp1.status, 409);

  const addStudent = await api(`/api/helpdesk/projects/${project1Id}/members`, {
    method: "POST",
    token: users.manager1.token,
    body: { userId: users.student.id },
  });
  assert.equal(addStudent.status, 400);

  const empAddMember = await api(`/api/helpdesk/projects/${project1Id}/members`, {
    method: "POST",
    token: users.emp1.token,
    body: { userId: users.emp2.id },
  });
  assert.equal(empAddMember.status, 403);

  const emp2ViewP1 = await api(`/api/helpdesk/projects/${project1Id}`, {
    token: users.emp2.token,
  });
  assert.equal(emp2ViewP1.status, 403);

  // 8. Tickets: employee raises ticket in project1, cannot assign at creation
  const empAssignTicketCreate = await api("/api/helpdesk/tickets", {
    method: "POST",
    token: users.emp1.token,
    body: {
      title: "Bad ticket",
      description: "Attempt assign",
      project_id: project1Id,
      assigned_to: users.emp1.id,
    },
  });
  assert.equal(empAssignTicketCreate.status, 403);

  const tktCreate = await api("/api/helpdesk/tickets", {
    method: "POST",
    token: users.emp1.token,
    body: {
      title: `${runTag}_Ticket_1`,
      description: "VPN issue",
      project_id: project1Id,
      priority: "high",
    },
  });
  assert.equal(tktCreate.status, 201);
  const ticketId = tktCreate.data.data.id;
  createdTicketIds.push(ticketId);

  // Manager2 cannot view/assign ticket in project1
  const m2ViewTkt = await api(`/api/helpdesk/tickets/${ticketId}`, {
    token: users.manager2.token,
  });
  assert.equal(m2ViewTkt.status, 403);

  // Manager1 cannot assign ticket to non-member emp2
  const assignNonMemberTkt = await api(`/api/helpdesk/tickets/${ticketId}/assign`, {
    method: "PATCH",
    token: users.manager1.token,
    body: { assigned_to: users.emp2.id },
  });
  assert.equal(assignNonMemberTkt.status, 400);

  // Manager1 assigns ticket to emp1 -> status transitions open -> assigned + history recorded
  const assignTkt = await api(`/api/helpdesk/tickets/${ticketId}/assign`, {
    method: "PATCH",
    token: users.manager1.token,
    body: { assigned_to: users.emp1.id },
  });
  assert.equal(assignTkt.status, 200);
  assert.equal(assignTkt.data.data.status, "assigned");

  // Update ticket status -> resolved -> ticket_history records status change
  const tktStatusRes = await api(`/api/helpdesk/tickets/${ticketId}/status`, {
    method: "PATCH",
    token: users.emp1.token,
    body: { status: "resolved" },
  });
  assert.equal(tktStatusRes.status, 200);
  assert.ok(tktStatusRes.data.data.resolved_at);

  const tktHistory = await api(`/api/helpdesk/tickets/${ticketId}/history`, {
    token: users.manager1.token,
  });
  assert.equal(tktHistory.status, 200);
  assert.equal(tktHistory.data.count, 2);

  // Ticket comments (previously broken!)
  const addTktComment = await api(`/api/helpdesk/tickets/${ticketId}/comments`, {
    method: "POST",
    token: users.emp1.token,
    body: { comment: "Investigated and fixed." },
  });
  assert.equal(addTktComment.status, 201);

  const listTktComments = await api(`/api/helpdesk/tickets/${ticketId}/comments`, {
    token: users.manager1.token,
  });
  assert.equal(listTktComments.status, 200);
  assert.equal(listTktComments.data.count, 1);

  // Emp2 cannot comment on or change priority of ticket1
  const emp2TktComment = await api(`/api/helpdesk/tickets/${ticketId}/comments`, {
    method: "POST",
    token: users.emp2.token,
    body: { comment: "Unauthorized" },
  });
  assert.equal(emp2TktComment.status, 403);

  const emp1TktPriority = await api(`/api/helpdesk/tickets/${ticketId}/priority`, {
    method: "PATCH",
    token: users.emp1.token,
    body: { priority: "urgent" },
  });
  assert.equal(emp1TktPriority.status, 403);

  // 9. Tasks: Manager1 cannot create task in Project 2; Employee cannot create urgent task
  const m1WrongProjTask = await api("/api/helpdesk/tasks", {
    method: "POST",
    token: users.manager1.token,
    body: { project_id: project2Id, title: "Cross project" },
  });
  assert.equal(m1WrongProjTask.status, 403);

  const empUrgentTask = await api("/api/helpdesk/tasks", {
    method: "POST",
    token: users.emp1.token,
    body: { project_id: project1Id, title: "Urgent", priority: "urgent" },
  });
  assert.equal(empUrgentTask.status, 403);

  const taskCreate = await api("/api/helpdesk/tasks", {
    method: "POST",
    token: users.manager1.token,
    body: {
      project_id: project1Id,
      title: `${runTag}_Task_1`,
      description: "Build endpoint",
      priority: "high",
      start_date: "2026-12-10",
      due_date: "2026-12-20",
    },
  });
  assert.equal(taskCreate.status, 201);
  const taskId = taskCreate.data.data.id;
  createdTaskIds.push(taskId);

  // Assign task to non-member emp2 blocked (400), assign to member emp1 succeeds (200)
  const assignNonMemberTask = await api(`/api/helpdesk/tasks/${taskId}/assign`, {
    method: "PATCH",
    token: users.manager1.token,
    body: { assigned_to: users.emp2.id },
  });
  assert.equal(assignNonMemberTask.status, 400);

  const assignTask = await api(`/api/helpdesk/tasks/${taskId}/assign`, {
    method: "PATCH",
    token: users.manager1.token,
    body: { assigned_to: users.emp1.id },
  });
  assert.equal(assignTask.status, 200);

  // Emp2 cannot view task1; Emp1 can view task1 but cannot change priority or assignment
  const emp2GetTask = await api(`/api/helpdesk/tasks/${taskId}`, {
    token: users.emp2.token,
  });
  assert.equal(emp2GetTask.status, 403);

  const emp1ChangePriority = await api(`/api/helpdesk/tasks/${taskId}`, {
    method: "PATCH",
    token: users.emp1.token,
    body: { priority: "low" },
  });
  assert.equal(emp1ChangePriority.status, 403);

  const emp1UpdateTitle = await api(`/api/helpdesk/tasks/${taskId}`, {
    method: "PATCH",
    token: users.emp1.token,
    body: { title: `${runTag}_Task_1_Updated` },
  });
  assert.equal(emp1UpdateTitle.status, 200);

  // 10. Subtasks & Task Comments
  const empCreateSubtaskWithAssign = await api(
    `/api/helpdesk/tasks/${taskId}/subtasks`,
    {
      method: "POST",
      token: users.emp1.token,
      body: { title: "Sub 1", assigned_to: users.emp1.id },
    }
  );
  assert.equal(empCreateSubtaskWithAssign.status, 403);

  const subCreate = await api(`/api/helpdesk/tasks/${taskId}/subtasks`, {
    method: "POST",
    token: users.manager1.token,
    body: {
      title: "Subtask A",
      assigned_to: users.emp1.id,
      due_date: "2026-12-18",
    },
  });
  assert.equal(subCreate.status, 201);
  const subtaskId = subCreate.data.data.id;

  const empDelSub = await api(`/api/helpdesk/tasks/subtasks/${subtaskId}`, {
    method: "DELETE",
    token: users.emp1.token,
  });
  assert.equal(empDelSub.status, 403);

  const taskCommentRes = await api(`/api/helpdesk/tasks/${taskId}/comments`, {
    method: "POST",
    token: users.emp1.token,
    body: { comment: "Working on subtask A" },
  });
  assert.equal(taskCommentRes.status, 201);

  // 11. Kanban Board & Move (both legacy path and /tasks/:id/move + task_history recorded)
  const kanbanBoard = await api(`/api/helpdesk/projects/${project1Id}/kanban`, {
    token: users.emp1.token,
  });
  assert.equal(kanbanBoard.status, 200);
  assert.equal(kanbanBoard.data.data.todo.length, 1);

  const moveKanban = await api(
    `/api/helpdesk/projects/tasks/${taskId}/move`,
    {
      method: "PATCH",
      token: users.emp1.token,
      body: { status: "in_progress" },
    }
  );
  assert.equal(moveKanban.status, 200);
  assert.equal(moveKanban.data.data.status, "in_progress");

  const moveKanbanAlias = await api(`/api/helpdesk/tasks/${taskId}/move`, {
    method: "PATCH",
    token: users.emp1.token,
    body: { status: "review" },
  });
  assert.equal(moveKanbanAlias.status, 200);
  assert.equal(moveKanbanAlias.data.data.status, "review");

  const taskHist = await api(`/api/helpdesk/tasks/${taskId}/history`, {
    token: users.emp1.token,
  });
  assert.equal(taskHist.status, 200);
  assert.ok(
    taskHist.data.data.some(
      (h) => h.action === "status_changed" && h.remarks === "Task moved on Kanban board"
    )
  );

  // 12. Calendar: valid & invalid dates (including rollover date 2026-02-31)
  const calBadDate = await api(
    "/api/helpdesk/calendar/tasks?startDate=2026-02-01&endDate=2026-02-31",
    { token: users.emp1.token }
  );
  assert.equal(calBadDate.status, 400);

  const calEmp1 = await api(
    "/api/helpdesk/calendar/tasks?startDate=2026-12-01&endDate=2026-12-31",
    { token: users.emp1.token }
  );
  assert.equal(calEmp1.status, 200);
  assert.ok(calEmp1.data.data.some((t) => t.id === taskId));

  const calEmp2 = await api(
    "/api/helpdesk/calendar/tasks?startDate=2026-12-01&endDate=2026-12-31",
    { token: users.emp2.token }
  );
  assert.equal(calEmp2.status, 200);
  assert.equal(calEmp2.data.data.some((t) => t.id === taskId), false);

  // 13. Attachments: upload to task, list task attachments (new route), download signed URL, invalid type 400, missing file 400
  const missingFileForm = new FormData();
  const noFileRes = await api(`/api/helpdesk/tasks/${taskId}/attachments`, {
    method: "POST",
    token: users.emp1.token,
    formData: missingFileForm,
  });
  assert.equal(noFileRes.status, 400);

  const badTypeForm = new FormData();
  badTypeForm.append(
    "file",
    new Blob(["#!/bin/sh"], { type: "application/x-sh" }),
    "script.sh"
  );
  const badTypeRes = await api(`/api/helpdesk/tasks/${taskId}/attachments`, {
    method: "POST",
    token: users.emp1.token,
    formData: badTypeForm,
  });
  assert.equal(badTypeRes.status, 400);

  const validForm = new FormData();
  validForm.append(
    "file",
    new Blob(["Module 3 test attachment"], { type: "text/plain" }),
    "notes.txt"
  );
  const uploadRes = await api(`/api/helpdesk/tasks/${taskId}/attachments`, {
    method: "POST",
    token: users.emp1.token,
    formData: validForm,
  });
  assert.equal(uploadRes.status, 201);
  const attachmentId = uploadRes.data.data.id;
  createdStoragePaths.push(uploadRes.data.data.file_path);

  const listTaskAtt = await api(`/api/helpdesk/tasks/${taskId}/attachments`, {
    token: users.emp1.token,
  });
  assert.equal(listTaskAtt.status, 200);
  assert.equal(listTaskAtt.data.count, 1);

  const dlRes = await api(`/api/helpdesk/attachments/${attachmentId}/download`, {
    token: users.emp1.token,
  });
  assert.equal(dlRes.status, 200);
  assert.equal(dlRes.data.data.expiresIn, 600);
  assert.ok(dlRes.data.data.signedUrl.startsWith("https://"));

  const dlEmp2 = await api(`/api/helpdesk/attachments/${attachmentId}/download`, {
    token: users.emp2.token,
  });
  assert.equal(dlEmp2.status, 403);

  // 14. Soft delete & restore task, then soft delete project -> hides tasks & tickets
  const delTask = await api(`/api/helpdesk/tasks/${taskId}`, {
    method: "DELETE",
    token: users.manager1.token,
  });
  assert.equal(delTask.status, 200);

  const getDeletedTask = await api(`/api/helpdesk/tasks/${taskId}`, {
    token: users.manager1.token,
  });
  assert.equal(getDeletedTask.status, 404);

  const restoreTaskRes = await api(`/api/helpdesk/tasks/${taskId}/restore`, {
    method: "PATCH",
    token: users.manager1.token,
  });
  assert.equal(restoreTaskRes.status, 200);

  // Soft delete project1 -> child task and ticket are no longer accessible
  const delProj = await api(`/api/helpdesk/projects/${project1Id}`, {
    method: "DELETE",
    token: users.manager1.token,
  });
  assert.equal(delProj.status, 200);

  const taskAfterProjDel = await api(`/api/helpdesk/tasks/${taskId}`, {
    token: users.admin.token,
  });
  assert.equal(taskAfterProjDel.status, 404);

  const ticketAfterProjDel = await api(`/api/helpdesk/tickets/${ticketId}`, {
    token: users.admin.token,
  });
  assert.equal(ticketAfterProjDel.status, 404);

  const calAfterProjDel = await api(
    "/api/helpdesk/calendar/tasks?startDate=2026-12-01&endDate=2026-12-31",
    { token: users.admin.token }
  );
  assert.equal(calAfterProjDel.status, 200);
  assert.equal(calAfterProjDel.data.data.some((t) => t.id === taskId), false);
});
