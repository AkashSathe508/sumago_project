import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";
import * as xlsx from "xlsx";

dotenv.config();

import app from "../src/app.js";
import pool from "../src/config/db.js";
import supabase from "../src/config/supabase.js";
import { setHelpdeskEmailSender } from "../src/utils/helpdeskMailer.js";
import {
  addDaysToDateStr,
  getTodayIST,
  runHelpdeskRemindersNow,
} from "../src/services/helpdeskReminder.service.js";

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

    if (createdTicketIds.length > 0 || createdTaskIds.length > 0) {
      await pool.query(
        `DELETE FROM public.helpdesk_email_log WHERE entity_id = ANY($1::UUID[])`,
        [[...createdTicketIds, ...createdTaskIds]]
      );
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

  // Update ticket status: assigned -> in_progress -> resolved -> ticket_history records changes
  const tktInProgress = await api(`/api/helpdesk/tickets/${ticketId}/status`, {
    method: "PATCH",
    token: users.emp1.token,
    body: { status: "in_progress" },
  });
  assert.equal(tktInProgress.status, 200);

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
  assert.equal(tktHistory.data.count, 3);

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

test("Phase 1 access: subtask assignee view/status-only & manager projectless tickets", async () => {
  // Setup project with both emp1 and emp2 as members
  const projRes = await api("/api/helpdesk/projects", {
    method: "POST",
    token: users.manager1.token,
    body: { project_name: `${runTag}_Phase1_Proj` },
  });
  assert.equal(projRes.status, 201);
  const pId = projRes.data.data.id;
  createdProjectIds.push(pId);

  for (const emp of [users.emp1, users.emp2]) {
    const addRes = await api(`/api/helpdesk/projects/${pId}/members`, {
      method: "POST",
      token: users.manager1.token,
      body: { userId: emp.id },
    });
    assert.equal(addRes.status, 201);
  }

  // Create task assigned to emp1
  const taskRes = await api("/api/helpdesk/tasks", {
    method: "POST",
    token: users.manager1.token,
    body: {
      project_id: pId,
      title: `${runTag}_Parent_Task`,
      assigned_to: users.emp1.id,
    },
  });
  assert.equal(taskRes.status, 201);
  const tId = taskRes.data.data.id;
  createdTaskIds.push(tId);

  // Create two subtasks: one assigned to emp1, one assigned to emp2
  const sub1Res = await api(`/api/helpdesk/tasks/${tId}/subtasks`, {
    method: "POST",
    token: users.manager1.token,
    body: { title: "Subtask for emp1", assigned_to: users.emp1.id },
  });
  assert.equal(sub1Res.status, 201);
  const sub1Id = sub1Res.data.data.id;

  const sub2Res = await api(`/api/helpdesk/tasks/${tId}/subtasks`, {
    method: "POST",
    token: users.manager1.token,
    body: { title: "Subtask for emp2", assigned_to: users.emp2.id },
  });
  assert.equal(sub2Res.status, 201);
  const sub2Id = sub2Res.data.data.id;

  // Subtask assignee (emp2) can view parent task by ID and in task list
  const emp2ViewParent = await api(`/api/helpdesk/tasks/${tId}`, {
    token: users.emp2.token,
  });
  assert.equal(emp2ViewParent.status, 200);

  const emp2ListTasks = await api("/api/helpdesk/tasks", {
    token: users.emp2.token,
  });
  assert.equal(emp2ListTasks.status, 200);
  assert.ok(emp2ListTasks.data.data.some((t) => t.id === tId));

  // Subtask assignee (emp2) views only their own subtask in GET /:taskId/subtasks
  const emp2ListSubs = await api(`/api/helpdesk/tasks/${tId}/subtasks`, {
    token: users.emp2.token,
  });
  assert.equal(emp2ListSubs.status, 200);
  assert.equal(emp2ListSubs.data.count, 1);
  assert.equal(emp2ListSubs.data.data[0].id, sub2Id);

  // Subtask assignee (emp2) can update their own subtask's status
  const emp2UpdateOwnStatus = await api(`/api/helpdesk/tasks/subtasks/${sub2Id}`, {
    method: "PATCH",
    token: users.emp2.token,
    body: { status: "in_progress" },
  });
  assert.equal(emp2UpdateOwnStatus.status, 200);
  assert.equal(emp2UpdateOwnStatus.data.data.status, "in_progress");

  // Validation failure on status update returns 400
  const emp2BadStatus = await api(`/api/helpdesk/tasks/subtasks/${sub2Id}`, {
    method: "PATCH",
    token: users.emp2.token,
    body: { status: "not_a_status" },
  });
  assert.equal(emp2BadStatus.status, 400);

  // Subtask assignee (emp2) must NOT edit title/other fields of their subtask (403)
  const emp2EditTitle = await api(`/api/helpdesk/tasks/subtasks/${sub2Id}`, {
    method: "PATCH",
    token: users.emp2.token,
    body: { title: "Renamed by emp2" },
  });
  assert.equal(emp2EditTitle.status, 403);

  // Subtask assignee (emp2) must NOT edit parent task or other subtasks (403)
  const emp2EditParent = await api(`/api/helpdesk/tasks/${tId}`, {
    method: "PATCH",
    token: users.emp2.token,
    body: { title: "Hacked parent" },
  });
  assert.equal(emp2EditParent.status, 403);

  const emp2EditParentStatus = await api(`/api/helpdesk/tasks/${tId}/status`, {
    method: "PATCH",
    token: users.emp2.token,
    body: { status: "in_progress" },
  });
  assert.equal(emp2EditParentStatus.status, 403);

  const emp2EditOtherSub = await api(`/api/helpdesk/tasks/subtasks/${sub1Id}`, {
    method: "PATCH",
    token: users.emp2.token,
    body: { status: "completed" },
  });
  assert.equal(emp2EditOtherSub.status, 403);

  // Manager projectless ticket: raised by manager1
  const m1TktRes = await api("/api/helpdesk/tickets", {
    method: "POST",
    token: users.manager1.token,
    body: {
      title: `${runTag}_M1_Projectless_Raised`,
      description: "No project ticket raised by manager1",
    },
  });
  assert.equal(m1TktRes.status, 201);
  const m1RaisedTktId = m1TktRes.data.data.id;
  createdTicketIds.push(m1RaisedTktId);

  // Admin creates projectless ticket assigned to manager1
  const admTktRes = await api("/api/helpdesk/tickets", {
    method: "POST",
    token: users.admin.token,
    body: {
      title: `${runTag}_M1_Projectless_Assigned`,
      description: "No project ticket assigned to manager1",
      assigned_to: users.manager1.id,
    },
  });
  assert.equal(admTktRes.status, 201);
  const m1AssignedTktId = admTktRes.data.data.id;
  createdTicketIds.push(m1AssignedTktId);

  // Manager1 lists and views both projectless tickets
  const m1ListTkts = await api("/api/helpdesk/tickets", {
    token: users.manager1.token,
  });
  assert.equal(m1ListTkts.status, 200);
  assert.ok(m1ListTkts.data.data.some((t) => t.id === m1RaisedTktId));
  assert.ok(m1ListTkts.data.data.some((t) => t.id === m1AssignedTktId));

  const m1GetRaised = await api(`/api/helpdesk/tickets/${m1RaisedTktId}`, {
    token: users.manager1.token,
  });
  assert.equal(m1GetRaised.status, 200);

  const m1GetAssigned = await api(`/api/helpdesk/tickets/${m1AssignedTktId}`, {
    token: users.manager1.token,
  });
  assert.equal(m1GetAssigned.status, 200);

  // Admin assigns m1RaisedTktId to manager1 so it moves assigned -> in_progress -> resolved -> open (reopen)
  const assignM1Raised = await api(`/api/helpdesk/tickets/${m1RaisedTktId}/assign`, {
    method: "PATCH",
    token: users.admin.token,
    body: { assigned_to: users.manager1.id },
  });
  assert.equal(assignM1Raised.status, 200);

  const m1InProg = await api(`/api/helpdesk/tickets/${m1RaisedTktId}/status`, {
    method: "PATCH",
    token: users.manager1.token,
    body: { status: "in_progress" },
  });
  assert.equal(m1InProg.status, 200);

  const m1Resolve = await api(`/api/helpdesk/tickets/${m1RaisedTktId}/status`, {
    method: "PATCH",
    token: users.manager1.token,
    body: { status: "resolved" },
  });
  assert.equal(m1Resolve.status, 200);

  const m1Reopen = await api(`/api/helpdesk/tickets/${m1RaisedTktId}/status`, {
    method: "PATCH",
    token: users.manager1.token,
    body: { status: "open" },
  });
  assert.equal(m1Reopen.status, 200);
  assert.equal(m1Reopen.data.data.status, "open");

  const m1AssignedInProg = await api(`/api/helpdesk/tickets/${m1AssignedTktId}/status`, {
    method: "PATCH",
    token: users.manager1.token,
    body: { status: "in_progress" },
  });
  assert.equal(m1AssignedInProg.status, 200);

  const m1AssignedResolve = await api(`/api/helpdesk/tickets/${m1AssignedTktId}/status`, {
    method: "PATCH",
    token: users.manager1.token,
    body: { status: "resolved" },
  });
  assert.equal(m1AssignedResolve.status, 200);

  const m1ReopenAssigned = await api(`/api/helpdesk/tickets/${m1AssignedTktId}/status`, {
    method: "PATCH",
    token: users.manager1.token,
    body: { status: "open" },
  });
  assert.equal(m1ReopenAssigned.status, 200);

  // Unrelated manager2 cannot view or reopen manager1's projectless ticket (403)
  const m2GetRaised = await api(`/api/helpdesk/tickets/${m1RaisedTktId}`, {
    token: users.manager2.token,
  });
  assert.equal(m2GetRaised.status, 403);

  const m2ReopenRaised = await api(`/api/helpdesk/tickets/${m1RaisedTktId}/status`, {
    method: "PATCH",
    token: users.manager2.token,
    body: { status: "open" },
  });
  assert.equal(m2ReopenRaised.status, 403);
});

test("Phase 2 tickets: TKT-XXXX codes, strict flow, role rules, SLA due_at, and is_overdue", async () => {
  // Setup project with emp1 (raiser) and emp2 (assignee)
  const projRes = await api("/api/helpdesk/projects", {
    method: "POST",
    token: users.manager1.token,
    body: { project_name: `${runTag}_Phase2_Proj` },
  });
  assert.equal(projRes.status, 201);
  const pId = projRes.data.data.id;
  createdProjectIds.push(pId);

  for (const emp of [users.emp1, users.emp2]) {
    const addRes = await api(`/api/helpdesk/projects/${pId}/members`, {
      method: "POST",
      token: users.manager1.token,
      body: { userId: emp.id },
    });
    assert.equal(addRes.status, 201);
  }

  // 1. Employee cannot set due_at manually (403)
  const empManualDue = await api("/api/helpdesk/tickets", {
    method: "POST",
    token: users.emp1.token,
    body: {
      title: `${runTag}_Emp_Manual_Due`,
      description: "Should be forbidden",
      project_id: pId,
      due_at: "2027-01-01T12:00:00Z",
    },
  });
  assert.equal(empManualDue.status, 403);

  // 2. Employee creates ticket with priority 'low' (72h SLA) -> gets unique TKT-XXXX code & auto due_at
  const tktRes = await api("/api/helpdesk/tickets", {
    method: "POST",
    token: users.emp1.token,
    body: {
      title: `${runTag}_Phase2_Ticket`,
      description: "Test Phase 2 ticket flow",
      project_id: pId,
      priority: "low",
    },
  });
  assert.equal(tktRes.status, 201);
  const tkt = tktRes.data.data;
  createdTicketIds.push(tkt.id);
  assert.match(tkt.ticket_code, /^TKT-\d{4,}$/);
  assert.equal(tkt.due_at_manual, false);
  assert.equal(tkt.is_overdue, false);

  const createdMs = Date.parse(tkt.created_at);
  const initialDueMs = Date.parse(tkt.due_at);
  const initialDiffHrs = Math.round((initialDueMs - createdMs) / 3600000);
  assert.equal(initialDiffHrs, 72);

  // 3. Priority change from low -> urgent recalculates due_at to created_at + 4h
  const prioRes = await api(`/api/helpdesk/tickets/${tkt.id}/priority`, {
    method: "PATCH",
    token: users.manager1.token,
    body: { priority: "urgent" },
  });
  assert.equal(prioRes.status, 200);
  const updatedDueMs = Date.parse(prioRes.data.data.due_at);
  assert.equal(Math.round((updatedDueMs - createdMs) / 3600000), 4);

  // 4. Manual due_at ticket by manager preserves due_at even when priority changes
  const manualDueStr = "2020-01-01T00:00:00.000Z";
  const manualTktRes = await api("/api/helpdesk/tickets", {
    method: "POST",
    token: users.manager1.token,
    body: {
      title: `${runTag}_Manual_Overdue_Ticket`,
      description: "Past due manual ticket",
      project_id: pId,
      priority: "medium",
      due_at: manualDueStr,
    },
  });
  assert.equal(manualTktRes.status, 201);
  const manualTkt = manualTktRes.data.data;
  createdTicketIds.push(manualTkt.id);
  assert.notEqual(manualTkt.ticket_code, tkt.ticket_code);
  assert.equal(manualTkt.due_at_manual, true);
  assert.equal(manualTkt.is_overdue, true);

  const manualPrioRes = await api(`/api/helpdesk/tickets/${manualTkt.id}/priority`, {
    method: "PATCH",
    token: users.manager1.token,
    body: { priority: "urgent" },
  });
  assert.equal(manualPrioRes.status, 200);
  assert.equal(
    new Date(manualPrioRes.data.data.due_at).toISOString(),
    manualDueStr
  );

  // Verify is_overdue appears on both list and detail endpoints
  const listRes = await api("/api/helpdesk/tickets", { token: users.manager1.token });
  assert.equal(listRes.status, 200);
  const foundManual = listRes.data.data.find((x) => x.id === manualTkt.id);
  assert.equal(foundManual.is_overdue, true);

  const detailRes = await api(`/api/helpdesk/tickets/${manualTkt.id}`, {
    token: users.manager1.token,
  });
  assert.equal(detailRes.status, 200);
  assert.equal(detailRes.data.data.is_overdue, true);

  // 5. Status jump rejection: open -> resolved (400)
  const badJump = await api(`/api/helpdesk/tickets/${tkt.id}/status`, {
    method: "PATCH",
    token: users.admin.token,
    body: { status: "resolved" },
  });
  assert.equal(badJump.status, 400);

  // Assign ticket to emp2 (open -> assigned)
  const assignRes = await api(`/api/helpdesk/tickets/${tkt.id}/assign`, {
    method: "PATCH",
    token: users.manager1.token,
    body: { assigned_to: users.emp2.id },
  });
  assert.equal(assignRes.status, 200);
  assert.equal(assignRes.data.data.status, "assigned");

  // assigned -> in_progress -> pending -> in_progress
  const toInProg = await api(`/api/helpdesk/tickets/${tkt.id}/status`, {
    method: "PATCH",
    token: users.emp2.token,
    body: { status: "in_progress" },
  });
  assert.equal(toInProg.status, 200);

  const toPending = await api(`/api/helpdesk/tickets/${tkt.id}/status`, {
    method: "PATCH",
    token: users.emp2.token,
    body: { status: "pending" },
  });
  assert.equal(toPending.status, 200);

  // Cannot jump pending -> resolved (400)
  const pendingToResolved = await api(`/api/helpdesk/tickets/${tkt.id}/status`, {
    method: "PATCH",
    token: users.emp2.token,
    body: { status: "resolved" },
  });
  assert.equal(pendingToResolved.status, 400);

  const resumeInProg = await api(`/api/helpdesk/tickets/${tkt.id}/status`, {
    method: "PATCH",
    token: users.emp2.token,
    body: { status: "in_progress" },
  });
  assert.equal(resumeInProg.status, 200);

  // Raiser (emp1, non-assignee) cannot resolve (403)
  const raiserResolve = await api(`/api/helpdesk/tickets/${tkt.id}/status`, {
    method: "PATCH",
    token: users.emp1.token,
    body: { status: "resolved" },
  });
  assert.equal(raiserResolve.status, 403);

  // Assignee (emp2) resolves
  const assigneeResolve = await api(`/api/helpdesk/tickets/${tkt.id}/status`, {
    method: "PATCH",
    token: users.emp2.token,
    body: { status: "resolved" },
  });
  assert.equal(assigneeResolve.status, 200);
  assert.equal(assigneeResolve.data.data.is_overdue, false);

  // Assignee (emp2) cannot close (403)
  const assigneeClose = await api(`/api/helpdesk/tickets/${tkt.id}/status`, {
    method: "PATCH",
    token: users.emp2.token,
    body: { status: "closed" },
  });
  assert.equal(assigneeClose.status, 403);

  // Raiser (emp1) closes
  const raiserClose = await api(`/api/helpdesk/tickets/${tkt.id}/status`, {
    method: "PATCH",
    token: users.emp1.token,
    body: { status: "closed" },
  });
  assert.equal(raiserClose.status, 200);
  assert.equal(raiserClose.data.data.status, "closed");

  // Assignee (emp2) cannot reopen closed ticket (403)
  const assigneeReopen = await api(`/api/helpdesk/tickets/${tkt.id}/status`, {
    method: "PATCH",
    token: users.emp2.token,
    body: { status: "open" },
  });
  assert.equal(assigneeReopen.status, 403);

  // Raiser (emp1) reopens closed ticket -> recorded in ticket_history
  const raiserReopen = await api(`/api/helpdesk/tickets/${tkt.id}/status`, {
    method: "PATCH",
    token: users.emp1.token,
    body: { status: "open" },
  });
  assert.equal(raiserReopen.status, 200);
  assert.equal(raiserReopen.data.data.status, "open");
  assert.equal(raiserReopen.data.data.resolved_at, null);

  const histRes = await api(`/api/helpdesk/tickets/${tkt.id}/history`, {
    token: users.emp1.token,
  });
  assert.equal(histRes.status, 200);
  assert.ok(
    histRes.data.data.some(
      (h) => h.old_status === "closed" && h.new_status === "open" && h.remarks === "Ticket reopened"
    )
  );
});

test("Phase 3: task estimated_hours/source, review->completed gate, links, progress_percent, and expanded calendar", async () => {
  // Setup project with emp1 as member
  const projRes = await api("/api/helpdesk/projects", {
    method: "POST",
    token: users.manager1.token,
    body: { project_name: `${runTag}_Phase3_Proj` },
  });
  assert.equal(projRes.status, 201);
  const pId = projRes.data.data.id;
  createdProjectIds.push(pId);

  const addMember = await api(`/api/helpdesk/projects/${pId}/members`, {
    method: "POST",
    token: users.manager1.token,
    body: { userId: users.emp1.id },
  });
  assert.equal(addMember.status, 201);

  // Initially 0% progress
  const pDetail0 = await api(`/api/helpdesk/projects/${pId}`, {
    token: users.manager1.token,
  });
  assert.equal(pDetail0.status, 200);
  assert.equal(pDetail0.data.data.progress_percent, 0);

  // Validation failures on estimated_hours & source
  const badEstTask = await api("/api/helpdesk/tasks", {
    method: "POST",
    token: users.manager1.token,
    body: { project_id: pId, title: "Neg hours", estimated_hours: -2 },
  });
  assert.equal(badEstTask.status, 400);

  const badSrcTask = await api("/api/helpdesk/tasks", {
    method: "POST",
    token: users.manager1.token,
    body: { project_id: pId, title: "Bad source", source: "email" },
  });
  assert.equal(badSrcTask.status, 400);

  // Create task 1 (default source=manual) and task 2 (source=meeting, estimated_hours=5.5)
  const t1Res = await api("/api/helpdesk/tasks", {
    method: "POST",
    token: users.manager1.token,
    body: {
      project_id: pId,
      title: `${runTag}_P3_Task1`,
      assigned_to: users.emp1.id,
      status: "review",
      due_date: "2026-12-26",
      estimated_hours: 4,
    },
  });
  assert.equal(t1Res.status, 201);
  assert.equal(t1Res.data.data.source, "manual");
  assert.equal(Number(t1Res.data.data.estimated_hours), 4);
  const t1Id = t1Res.data.data.id;
  createdTaskIds.push(t1Id);

  const t2Res = await api("/api/helpdesk/tasks", {
    method: "POST",
    token: users.manager1.token,
    body: {
      project_id: pId,
      title: `${runTag}_P3_Task2`,
      assigned_to: users.emp1.id,
      source: "meeting",
      estimated_hours: 5.5,
      due_date: "2026-12-27",
    },
  });
  assert.equal(t2Res.status, 201);
  assert.equal(t2Res.data.data.source, "meeting");
  const t2Id = t2Res.data.data.id;
  createdTaskIds.push(t2Id);

  // Subtask with due_date under t1
  const subRes = await api(`/api/helpdesk/tasks/${t1Id}/subtasks`, {
    method: "POST",
    token: users.manager1.token,
    body: {
      title: `${runTag}_P3_Subtask`,
      assigned_to: users.emp1.id,
      due_date: "2026-12-26",
    },
  });
  assert.equal(subRes.status, 201);
  const subId = subRes.data.data.id;

  // Admin creates projectless task assigned to emp1 with source=field
  const projectlessTaskRes = await api("/api/helpdesk/tasks", {
    method: "POST",
    token: users.admin.token,
    body: {
      title: `${runTag}_P3_Projectless_Task`,
      assigned_to: users.emp1.id,
      source: "field",
      due_date: "2026-12-26",
    },
  });
  assert.equal(projectlessTaskRes.status, 201);
  assert.equal(projectlessTaskRes.data.data.source, "field");
  const projectlessTaskId = projectlessTaskRes.data.data.id;
  createdTaskIds.push(projectlessTaskId);

  // Employee CANNOT move task from review -> completed on ANY status-changing endpoint
  for (const [method, path] of [
    ["PATCH", `/api/helpdesk/tasks/${t1Id}`],
    ["PATCH", `/api/helpdesk/tasks/${t1Id}/status`],
    ["PATCH", `/api/helpdesk/tasks/${t1Id}/move`],
    ["PATCH", `/api/helpdesk/projects/tasks/${t1Id}/move`],
  ]) {
    const res = await api(path, {
      method,
      token: users.emp1.token,
      body: { status: "completed" },
    });
    assert.equal(res.status, 403);
  }

  // Manager CAN move review -> completed
  const mgrComplete = await api(`/api/helpdesk/tasks/${t1Id}/status`, {
    method: "PATCH",
    token: users.manager1.token,
    body: { status: "completed" },
  });
  assert.equal(mgrComplete.status, 200);
  assert.equal(mgrComplete.data.data.status, "completed");

  // Progress percent is now 50% (1 completed / 2 active tasks) on both detail and list
  const pDetail50 = await api(`/api/helpdesk/projects/${pId}`, {
    token: users.manager1.token,
  });
  assert.equal(pDetail50.status, 200);
  assert.equal(pDetail50.data.data.progress_percent, 50);

  const pList = await api("/api/helpdesk/projects", {
    token: users.emp1.token,
  });
  assert.equal(pList.status, 200);
  const foundP = pList.data.data.find((p) => p.id === pId);
  assert.equal(foundP.progress_percent, 50);

  // Soft deleting t2 makes t1 (completed) 100% of remaining non-deleted tasks
  const delT2 = await api(`/api/helpdesk/tasks/${t2Id}`, {
    method: "DELETE",
    token: users.manager1.token,
  });
  assert.equal(delT2.status, 200);

  const pDetail100 = await api(`/api/helpdesk/projects/${pId}`, {
    token: users.manager1.token,
  });
  assert.equal(pDetail100.data.data.progress_percent, 100);

  // Web links on tasks & tickets + listing together with files
  const badLink = await api(`/api/helpdesk/tasks/${t1Id}/links`, {
    method: "POST",
    token: users.emp1.token,
    body: { url: "javascript:alert(1)", title: "XSS" },
  });
  assert.equal(badLink.status, 400);

  const emp2LinkForbidden = await api(`/api/helpdesk/tasks/${t1Id}/links`, {
    method: "POST",
    token: users.emp2.token,
    body: { url: "https://example.com" },
  });
  assert.equal(emp2LinkForbidden.status, 403);

  const taskLinkRes = await api(`/api/helpdesk/tasks/${t1Id}/links`, {
    method: "POST",
    token: users.emp1.token,
    body: { url: "https://example.com/spec", title: "Spec Doc" },
  });
  assert.equal(taskLinkRes.status, 201);
  assert.equal(taskLinkRes.data.data.attachment_type, "link");
  assert.equal(taskLinkRes.data.data.link_url, "https://example.com/spec");

  // Downloading a web link returns 400
  const dlLink = await api(
    `/api/helpdesk/attachments/${taskLinkRes.data.data.id}/download`,
    { token: users.emp1.token }
  );
  assert.equal(dlLink.status, 400);

  // Upload a file to t1 too, then list both together
  const t1FileForm = new FormData();
  t1FileForm.append(
    "file",
    new Blob(["phase 3 file"], { type: "text/plain" }),
    "p3.txt"
  );
  const t1FileRes = await api(`/api/helpdesk/tasks/${t1Id}/attachments`, {
    method: "POST",
    token: users.emp1.token,
    formData: t1FileForm,
  });
  assert.equal(t1FileRes.status, 201);
  createdStoragePaths.push(t1FileRes.data.data.file_path);

  const t1ListAtt = await api(`/api/helpdesk/tasks/${t1Id}/attachments`, {
    token: users.emp1.token,
  });
  assert.equal(t1ListAtt.status, 200);
  assert.equal(t1ListAtt.data.count, 2);
  assert.ok(t1ListAtt.data.data.some((a) => a.attachment_type === "link"));
  assert.ok(t1ListAtt.data.data.some((a) => a.attachment_type === "file"));

  // Ticket with due_at on 2026-12-26 IST + web link
  const calTicketRes = await api("/api/helpdesk/tickets", {
    method: "POST",
    token: users.manager1.token,
    body: {
      title: `${runTag}_P3_Cal_Ticket`,
      description: "Calendar ticket",
      project_id: pId,
      assigned_to: users.emp1.id,
      due_at: "2026-12-26T10:00:00+05:30",
    },
  });
  assert.equal(calTicketRes.status, 201);
  const calTicketId = calTicketRes.data.data.id;
  createdTicketIds.push(calTicketId);

  const tktLinkRes = await api(`/api/helpdesk/tickets/${calTicketId}/links`, {
    method: "POST",
    token: users.emp1.token,
    body: { url: "https://example.com/runbook" },
  });
  assert.equal(tktLinkRes.status, 201);

  const tktListAtt = await api(`/api/helpdesk/tickets/${calTicketId}/attachments`, {
    token: users.emp1.token,
  });
  assert.equal(tktListAtt.status, 200);
  assert.equal(tktListAtt.data.count, 1);
  assert.equal(tktListAtt.data.data[0].attachment_type, "link");

  // Calendar for emp1 includes task (project), projectless task, subtask, and ticket, each with 'type'
  const calEmp1 = await api(
    "/api/helpdesk/calendar/tasks?startDate=2026-12-26&endDate=2026-12-26",
    { token: users.emp1.token }
  );
  assert.equal(calEmp1.status, 200);
  assert.ok(calEmp1.data.data.some((i) => i.type === "task" && i.id === t1Id));
  assert.ok(
    calEmp1.data.data.some((i) => i.type === "task" && i.id === projectlessTaskId)
  );
  assert.ok(calEmp1.data.data.some((i) => i.type === "subtask" && i.id === subId));
  assert.ok(
    calEmp1.data.data.some((i) => i.type === "ticket" && i.id === calTicketId)
  );

  // Calendar for emp2 excludes emp1's project task, projectless task, subtask, and ticket
  const calEmp2 = await api(
    "/api/helpdesk/calendar/tasks?startDate=2026-12-26&endDate=2026-12-26",
    { token: users.emp2.token }
  );
  assert.equal(calEmp2.status, 200);
  assert.equal(calEmp2.data.data.some((i) => i.id === t1Id), false);
  assert.equal(calEmp2.data.data.some((i) => i.id === projectlessTaskId), false);
  assert.equal(calEmp2.data.data.some((i) => i.id === subId), false);
  assert.equal(calEmp2.data.data.some((i) => i.id === calTicketId), false);
});

test("Phase 4 time tracking: single running timer per user, manual logs, and task detail actual_hours", async () => {
  const projRes = await api("/api/helpdesk/projects", {
    method: "POST",
    token: users.manager1.token,
    body: { project_name: `${runTag}_Phase4_Proj` },
  });
  assert.equal(projRes.status, 201);
  const pId = projRes.data.data.id;
  createdProjectIds.push(pId);

  const addEmp1 = await api(`/api/helpdesk/projects/${pId}/members`, {
    method: "POST",
    token: users.manager1.token,
    body: { userId: users.emp1.id },
  });
  assert.equal(addEmp1.status, 201);

  const t1Res = await api("/api/helpdesk/tasks", {
    method: "POST",
    token: users.manager1.token,
    body: {
      project_id: pId,
      title: `${runTag}_P4_Task1`,
      assigned_to: users.emp1.id,
      estimated_hours: 3,
    },
  });
  assert.equal(t1Res.status, 201);
  const t1Id = t1Res.data.data.id;
  createdTaskIds.push(t1Id);

  const t2Res = await api("/api/helpdesk/tasks", {
    method: "POST",
    token: users.manager1.token,
    body: {
      project_id: pId,
      title: `${runTag}_P4_Task2`,
      assigned_to: users.emp1.id,
      estimated_hours: 1,
    },
  });
  assert.equal(t2Res.status, 201);
  const t2Id = t2Res.data.data.id;
  createdTaskIds.push(t2Id);

  // Invalid timer action -> 400; unauthorized emp2 -> 403
  const badAction = await api(`/api/helpdesk/tasks/${t1Id}/timer`, {
    method: "POST",
    token: users.emp1.token,
    body: { action: "pause" },
  });
  assert.equal(badAction.status, 400);

  const emp2Timer = await api(`/api/helpdesk/tasks/${t1Id}/timer`, {
    method: "POST",
    token: users.emp2.token,
    body: { action: "start" },
  });
  assert.equal(emp2Timer.status, 403);

  // Start timer on t1 -> 201
  const start1 = await api(`/api/helpdesk/tasks/${t1Id}/timer`, {
    method: "POST",
    token: users.emp1.token,
    body: { action: "start" },
  });
  assert.equal(start1.status, 201);
  assert.equal(start1.data.data.end_time, null);

  // Second concurrent timer on t2 for same user -> 409 Conflict (DB partial unique index)
  const start2 = await api(`/api/helpdesk/tasks/${t2Id}/timer`, {
    method: "POST",
    token: users.emp1.token,
    body: { action: "start" },
  });
  assert.equal(start2.status, 409);

  // Stopping timer on t2 (not running there) -> 404
  const stopWrong = await api(`/api/helpdesk/tasks/${t2Id}/timer`, {
    method: "POST",
    token: users.emp1.token,
    body: { action: "stop" },
  });
  assert.equal(stopWrong.status, 404);

  // Stop timer on t1 -> 200
  const stop1 = await api(`/api/helpdesk/tasks/${t1Id}/timer`, {
    method: "POST",
    token: users.emp1.token,
    body: { action: "stop" },
  });
  assert.equal(stop1.status, 200);
  assert.ok(stop1.data.data.end_time);

  // Manual time entry validation failure -> 400; unauthorized -> 403
  const badManual = await api(`/api/helpdesk/tasks/${t1Id}/time-logs`, {
    method: "POST",
    token: users.emp1.token,
    body: { minutes: -5 },
  });
  assert.equal(badManual.status, 400);

  const emp2Manual = await api(`/api/helpdesk/tasks/${t1Id}/time-logs`, {
    method: "POST",
    token: users.emp2.token,
    body: { minutes: 30 },
  });
  assert.equal(emp2Manual.status, 403);

  // Log 90 minutes manually -> 1.50 hours
  const manualLog = await api(`/api/helpdesk/tasks/${t1Id}/time-logs`, {
    method: "POST",
    token: users.emp1.token,
    body: { minutes: 90 },
  });
  assert.equal(manualLog.status, 201);
  assert.equal(Number(manualLog.data.data.minutes), 90);

  // List time logs
  const listLogs = await api(`/api/helpdesk/tasks/${t1Id}/time-logs`, {
    token: users.emp1.token,
  });
  assert.equal(listLogs.status, 200);
  assert.equal(listLogs.data.count, 2);
  assert.ok(listLogs.data.actual_hours >= 1.5);

  // Task detail returns estimated_hours and actual_hours
  const detail = await api(`/api/helpdesk/tasks/${t1Id}`, {
    token: users.emp1.token,
  });
  assert.equal(detail.status, 200);
  assert.equal(Number(detail.data.data.estimated_hours), 3);
  assert.ok(detail.data.data.actual_hours >= 1.5);
});

test("Phase 5: mentions, notifications, mailer resilience, reminders, and ticket escalation", async () => {
  const sentEmails = [];
  setHelpdeskEmailSender(async (mail) => {
    sentEmails.push(mail);
    return { messageId: `mock-${sentEmails.length}` };
  });

  try {
    // Setup project with only emp1 as member (emp2 has NO access to project)
    const projRes = await api("/api/helpdesk/projects", {
      method: "POST",
      token: users.manager1.token,
      body: { project_name: `${runTag}_Phase5_Proj` },
    });
    assert.equal(projRes.status, 201);
    const pId = projRes.data.data.id;
    createdProjectIds.push(pId);

    const addEmp1 = await api(`/api/helpdesk/projects/${pId}/members`, {
      method: "POST",
      token: users.manager1.token,
      body: { userId: users.emp1.id },
    });
    assert.equal(addEmp1.status, 201);

    const todayIST = getTodayIST();
    const tomorrowIST = addDaysToDateStr(todayIST, 1);
    const yesterdayIST = addDaysToDateStr(todayIST, -1);

    // 1. Assign task -> sends task_assigned notification & email
    const taskRes = await api("/api/helpdesk/tasks", {
      method: "POST",
      token: users.manager1.token,
      body: {
        project_id: pId,
        title: `${runTag}_P5_Task_Tomorrow`,
        assigned_to: users.emp1.id,
        due_date: tomorrowIST,
      },
    });
    assert.equal(taskRes.status, 201);
    const taskTomorrowId = taskRes.data.data.id;
    createdTaskIds.push(taskTomorrowId);

    assert.ok(
      sentEmails.some(
        (m) => m.to === users.emp1.email && m.subject.includes("Task Assigned")
      )
    );

    const overdueTaskRes = await api("/api/helpdesk/tasks", {
      method: "POST",
      token: users.manager1.token,
      body: {
        project_id: pId,
        title: `${runTag}_P5_Task_Overdue`,
        assigned_to: users.emp1.id,
        due_date: yesterdayIST,
      },
    });
    assert.equal(overdueTaskRes.status, 201);
    const taskOverdueId = overdueTaskRes.data.data.id;
    createdTaskIds.push(taskOverdueId);

    // 2. Assign ticket -> sends ticket_assigned notification & email
    const tktRes = await api("/api/helpdesk/tickets", {
      method: "POST",
      token: users.manager1.token,
      body: {
        title: `${runTag}_P5_Overdue_Ticket`,
        description: "Test Phase 5 ticket",
        project_id: pId,
        assigned_to: users.emp1.id,
        due_at: "2020-01-01T00:00:00.000Z",
      },
    });
    assert.equal(tktRes.status, 201);
    const tktId = tktRes.data.data.id;
    createdTicketIds.push(tktId);

    assert.ok(
      sentEmails.some(
        (m) => m.to === users.emp1.email && m.subject.includes("Ticket Assigned")
      )
    );

    // 3. Comment with @Full Name mention:
    // emp1 mentions @Test manager1 (accessible) AND @Test emp2 (NOT accessible)
    const emailCountBeforeComment = sentEmails.length;
    const commentRes = await api(`/api/helpdesk/tasks/${taskTomorrowId}/comments`, {
      method: "POST",
      token: users.emp1.token,
      body: {
        comment: "Hello @Test manager1 please check. Also @Test emp2 should not be notified.",
      },
    });
    assert.equal(commentRes.status, 201);

    const commentEmails = sentEmails.slice(emailCountBeforeComment);
    assert.ok(
      commentEmails.some(
        (m) => m.to === users.manager1.email && m.subject.includes("mentioned you")
      )
    );
    assert.equal(
      commentEmails.some((m) => m.to === users.emp2.email),
      false
    );

    // Verify emp2 got ZERO notifications
    const emp2Notifs = await api("/api/helpdesk/notifications", {
      token: users.emp2.token,
    });
    assert.equal(emp2Notifs.status, 200);
    assert.equal(
      emp2Notifs.data.data.some((n) => n.entity_id === taskTomorrowId),
      false
    );

    // 4. Ticket comment triggers mention & comment emails
    const tktCommentRes = await api(`/api/helpdesk/tickets/${tktId}/comments`, {
      method: "POST",
      token: users.emp1.token,
      body: { comment: "Update for @Test manager1 on ticket." },
    });
    assert.equal(tktCommentRes.status, 201);

    // 5. Email failure must NOT fail API request
    const origConsoleError = console.error;
    console.error = () => {};
    setHelpdeskEmailSender(async () => {
      throw new Error("Simulated SMTP outage");
    });
    try {
      const resilientRes = await api(`/api/helpdesk/tickets/${tktId}/comments`, {
        method: "POST",
        token: users.emp1.token,
        body: { comment: "Comment during SMTP outage" },
      });
      assert.equal(resilientRes.status, 201);
    } finally {
      console.error = origConsoleError;
      setHelpdeskEmailSender(async (mail) => {
        sentEmails.push(mail);
        return { messageId: `mock-${sentEmails.length}` };
      });
    }

    // 6. Notifications list, validation (400), forbidden cross-user read (403), and mark-as-read (200)
    const mgrNotifs = await api("/api/helpdesk/notifications", {
      token: users.manager1.token,
    });
    assert.equal(mgrNotifs.status, 200);
    assert.ok(mgrNotifs.data.unread_count >= 1);
    const mgrNotifId = mgrNotifs.data.data[0].id;

    const badNotifUuid = await api("/api/helpdesk/notifications/not-a-uuid/read", {
      method: "PATCH",
      token: users.manager1.token,
    });
    assert.equal(badNotifUuid.status, 400);

    const emp2ReadMgrNotif = await api(
      `/api/helpdesk/notifications/${mgrNotifId}/read`,
      {
        method: "PATCH",
        token: users.emp2.token,
      }
    );
    assert.equal(emp2ReadMgrNotif.status, 403);

    const mgrReadNotif = await api(
      `/api/helpdesk/notifications/${mgrNotifId}/read`,
      {
        method: "PATCH",
        token: users.manager1.token,
      }
    );
    assert.equal(mgrReadNotif.status, 200);
    assert.equal(mgrReadNotif.data.data.is_read, true);

    const mgrReadAll = await api("/api/helpdesk/notifications/read-all", {
      method: "PATCH",
      token: users.manager1.token,
    });
    assert.equal(mgrReadAll.status, 200);

    // 7. Scheduled reminders & escalation (task due tomorrow, task overdue, ticket escalation) + no duplicate send
    const reminderRun1 = await runHelpdeskRemindersNow(todayIST);
    assert.ok(reminderRun1.tasksDueTomorrowSent >= 1);
    assert.ok(reminderRun1.tasksOverdueSent >= 1);
    assert.ok(reminderRun1.ticketEscalationsSent >= 1);

    assert.ok(
      sentEmails.some(
        (m) =>
          m.to === users.emp1.email &&
          m.subject.includes(`${runTag}_P5_Task_Tomorrow`)
      )
    );
    assert.ok(
      sentEmails.some(
        (m) =>
          m.to === users.emp1.email &&
          m.subject.includes(`${runTag}_P5_Task_Overdue`)
      )
    );
    assert.ok(
      sentEmails.some(
        (m) =>
          m.to === users.manager1.email &&
          m.subject.includes(`${runTag}_P5_Overdue_Ticket`)
      )
    );

    // Second run on same date must send 0 duplicates for these items
    const emailsBeforeSecondRun = sentEmails.length;
    const reminderRun2 = await runHelpdeskRemindersNow(todayIST);
    assert.equal(reminderRun2.tasksDueTomorrowSent, 0);
    assert.equal(reminderRun2.tasksOverdueSent, 0);
    assert.equal(reminderRun2.ticketEscalationsSent, 0);
    assert.equal(sentEmails.length, emailsBeforeSecondRun);
  } finally {
    setHelpdeskEmailSender(null);
  }
});

test("Phase 6: my-work, reports summary/export (.xlsx), and authenticated calendar .ics", async () => {
  // Setup two projects: p1 (manager1) and p2 (manager2)
  const p1Res = await api("/api/helpdesk/projects", {
    method: "POST",
    token: users.manager1.token,
    body: { project_name: `${runTag}_P6_Proj1` },
  });
  assert.equal(p1Res.status, 201);
  const p1Id = p1Res.data.data.id;
  createdProjectIds.push(p1Id);

  const p2Res = await api("/api/helpdesk/projects", {
    method: "POST",
    token: users.manager2.token,
    body: { project_name: `${runTag}_P6_Proj2` },
  });
  assert.equal(p2Res.status, 201);
  const p2Id = p2Res.data.data.id;
  createdProjectIds.push(p2Id);

  const addEmp1 = await api(`/api/helpdesk/projects/${p1Id}/members`, {
    method: "POST",
    token: users.manager1.token,
    body: { userId: users.emp1.id },
  });
  assert.equal(addEmp1.status, 201);

  const todayIST = getTodayIST();
  const yesterdayIST = addDaysToDateStr(todayIST, -1);
  const inThreeDaysIST = addDaysToDateStr(todayIST, 3);

  // Tasks for emp1 in p1: overdue + due_this_week, and due_today subtask
  const tOverdueRes = await api("/api/helpdesk/tasks", {
    method: "POST",
    token: users.manager1.token,
    body: {
      project_id: p1Id,
      title: `${runTag}_P6_Overdue_Task`,
      assigned_to: users.emp1.id,
      due_date: yesterdayIST,
    },
  });
  assert.equal(tOverdueRes.status, 201);
  const tOverdueId = tOverdueRes.data.data.id;
  createdTaskIds.push(tOverdueId);

  const tWeekRes = await api("/api/helpdesk/tasks", {
    method: "POST",
    token: users.manager1.token,
    body: {
      project_id: p1Id,
      title: `${runTag}_P6_Week_Task`,
      assigned_to: users.emp1.id,
      due_date: inThreeDaysIST,
    },
  });
  assert.equal(tWeekRes.status, 201);
  const tWeekId = tWeekRes.data.data.id;
  createdTaskIds.push(tWeekId);

  const subTodayRes = await api(`/api/helpdesk/tasks/${tWeekId}/subtasks`, {
    method: "POST",
    token: users.manager1.token,
    body: {
      title: `${runTag}_P6_Today_Subtask`,
      assigned_to: users.emp1.id,
      due_date: todayIST,
    },
  });
  assert.equal(subTodayRes.status, 201);
  const subTodayId = subTodayRes.data.data.id;

  // Log 120 minutes (2h) by emp1 on tOverdue
  const logRes = await api(`/api/helpdesk/tasks/${tOverdueId}/time-logs`, {
    method: "POST",
    token: users.emp1.token,
    body: { minutes: 120 },
  });
  assert.equal(logRes.status, 201);

  // Task in p2 (manager2) so we can verify manager1 report isolation
  const tP2Res = await api("/api/helpdesk/tasks", {
    method: "POST",
    token: users.manager2.token,
    body: {
      project_id: p2Id,
      title: `${runTag}_P6_Proj2_Task`,
      assigned_to: users.manager2.id,
      due_date: yesterdayIST,
    },
  });
  assert.equal(tP2Res.status, 201);
  const tP2Id = tP2Res.data.data.id;
  createdTaskIds.push(tP2Id);

  // Ticket for emp1 in p1 (overdue)
  const tktP1Res = await api("/api/helpdesk/tickets", {
    method: "POST",
    token: users.manager1.token,
    body: {
      title: `${runTag}_P6_Ticket_P1`,
      description: "My work ticket",
      project_id: p1Id,
      assigned_to: users.emp1.id,
      due_at: "2020-01-01T00:00:00.000Z",
    },
  });
  assert.equal(tktP1Res.status, 201);
  const tktP1Id = tktP1Res.data.data.id;
  createdTicketIds.push(tktP1Id);

  // 1. GET /api/helpdesk/my-work for emp1
  const myWorkRes = await api("/api/helpdesk/my-work", {
    token: users.emp1.token,
  });
  assert.equal(myWorkRes.status, 200);
  assert.equal(myWorkRes.data.timezone, "Asia/Kolkata");
  assert.ok(
    myWorkRes.data.data.overdue.some((i) => i.type === "task" && i.id === tOverdueId)
  );
  assert.ok(
    myWorkRes.data.data.overdue.some((i) => i.type === "ticket" && i.id === tktP1Id)
  );
  assert.ok(
    myWorkRes.data.data.due_today.some((i) => i.type === "subtask" && i.id === subTodayId)
  );
  assert.ok(
    myWorkRes.data.data.due_this_week.some((i) => i.type === "task" && i.id === tWeekId)
  );
  assert.equal(
    myWorkRes.data.data.overdue.some((i) => i.id === tP2Id),
    false
  );

  // 2. Reports RBAC & validation
  const empReport = await api("/api/helpdesk/reports/summary", {
    token: users.emp1.token,
  });
  assert.equal(empReport.status, 403);

  const empExport = await api("/api/helpdesk/reports/export", {
    token: users.emp1.token,
  });
  assert.equal(empExport.status, 403);

  const badReportProj = await api(
    "/api/helpdesk/reports/summary?projectId=not-a-uuid",
    { token: users.admin.token }
  );
  assert.equal(badReportProj.status, 400);

  const m1OtherProjReport = await api(
    `/api/helpdesk/reports/summary?projectId=${p2Id}`,
    { token: users.manager1.token }
  );
  assert.equal(m1OtherProjReport.status, 403);

  // 3. Manager1 summary sees p1 data and excludes p2 data
  const m1Summary = await api("/api/helpdesk/reports/summary", {
    token: users.manager1.token,
  });
  assert.equal(m1Summary.status, 200);
  assert.ok(m1Summary.data.data.tickets.open >= 1);
  assert.ok(
    m1Summary.data.data.overdue_tasks.items.some((t) => t.id === tOverdueId)
  );
  assert.equal(
    m1Summary.data.data.overdue_tasks.items.some((t) => t.id === tP2Id),
    false
  );
  assert.ok(
    m1Summary.data.data.hours_by_person.some(
      (p) => p.user_id === users.emp1.id && p.total_hours >= 2
    )
  );
  assert.ok(
    m1Summary.data.data.hours_by_project.some(
      (pr) => pr.project_id === p1Id && pr.total_hours >= 2
    )
  );

  // Admin summary sees both p1 and p2 overdue tasks
  const adminSummary = await api("/api/helpdesk/reports/summary", {
    token: users.admin.token,
  });
  assert.equal(adminSummary.status, 200);
  assert.ok(
    adminSummary.data.data.overdue_tasks.items.some((t) => t.id === tOverdueId)
  );
  assert.ok(
    adminSummary.data.data.overdue_tasks.items.some((t) => t.id === tP2Id)
  );

  // 4. Reports export (.xlsx)
  const exportRaw = await fetch(`${baseUrl}/api/helpdesk/reports/export`, {
    headers: { Authorization: `Bearer ${users.manager1.token}` },
  });
  assert.equal(exportRaw.status, 200);
  assert.ok(
    exportRaw.headers
      .get("content-type")
      .includes("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
  );
  const xlsxBuf = Buffer.from(await exportRaw.arrayBuffer());
  const wb = xlsx.read(xlsxBuf, { type: "buffer" });
  assert.deepEqual(wb.SheetNames, [
    "Summary",
    "Overdue Tasks",
    "Hours By Person",
    "Hours By Project",
  ]);
  const exportedOverdue = xlsx.utils.sheet_to_json(wb.Sheets["Overdue Tasks"]);
  assert.ok(exportedOverdue.some((r) => r.TaskID === tOverdueId));
  assert.equal(
    exportedOverdue.some((r) => r.TaskID === tP2Id),
    false
  );

  // 5. Authenticated .ics calendar download
  const unauthIcs = await fetch(`${baseUrl}/api/helpdesk/calendar/tasks.ics`);
  assert.equal(unauthIcs.status, 401);

  const badIcsRange = await api(
    "/api/helpdesk/calendar/tasks.ics?startDate=2026-12-31&endDate=2026-12-01",
    { token: users.emp1.token }
  );
  assert.equal(badIcsRange.status, 400);

  const emp1IcsRes = await fetch(`${baseUrl}/api/helpdesk/calendar/tasks.ics`, {
    headers: { Authorization: `Bearer ${users.emp1.token}` },
  });
  assert.equal(emp1IcsRes.status, 200);
  assert.ok(emp1IcsRes.headers.get("content-type").includes("text/calendar"));
  const icsBody = await emp1IcsRes.text();
  assert.ok(icsBody.includes("BEGIN:VCALENDAR"));
  assert.ok(icsBody.includes(`UID:task-${tOverdueId}@helpdesk.local`));
  assert.ok(icsBody.includes(`UID:subtask-${subTodayId}@helpdesk.local`));
  assert.ok(icsBody.includes(`UID:ticket-${tktP1Id}@helpdesk.local`));
  assert.equal(icsBody.includes(`UID:task-${tP2Id}@helpdesk.local`), false);
});

test("Targeted fixes: employee task completion block, reminder retry when email skipped, and subtask assignee parent comments/attachments", async () => {
  const projRes = await api("/api/helpdesk/projects", {
    method: "POST",
    token: users.manager1.token,
    body: { project_name: `${runTag}_Fixes_Proj` },
  });
  assert.equal(projRes.status, 201);
  const pId = projRes.data.data.id;
  createdProjectIds.push(pId);

  for (const emp of [users.emp1, users.emp2]) {
    const addRes = await api(`/api/helpdesk/projects/${pId}/members`, {
      method: "POST",
      token: users.manager1.token,
      body: { userId: emp.id },
    });
    assert.equal(addRes.status, 201);
  }

  // Fix 1: Employee cannot create a task with status "completed"
  const empCreateCompleted = await api("/api/helpdesk/tasks", {
    method: "POST",
    token: users.emp1.token,
    body: {
      project_id: pId,
      title: `${runTag}_Emp_Completed_Create`,
      status: "completed",
    },
  });
  assert.equal(empCreateCompleted.status, 403);

  // Employee creates task in "todo" and moves to "in_progress", but CANNOT set "completed" via update, status, or Kanban move
  const empCreateTodo = await api("/api/helpdesk/tasks", {
    method: "POST",
    token: users.emp1.token,
    body: {
      project_id: pId,
      title: `${runTag}_Emp_Task`,
      status: "todo",
    },
  });
  assert.equal(empCreateTodo.status, 201);
  const empTaskId = empCreateTodo.data.data.id;
  createdTaskIds.push(empTaskId);

  for (const [path, status] of [
    [`/api/helpdesk/tasks/${empTaskId}`, "completed"],
    [`/api/helpdesk/tasks/${empTaskId}/status`, "completed"],
    [`/api/helpdesk/tasks/${empTaskId}/move`, "completed"],
    [`/api/helpdesk/projects/tasks/${empTaskId}/move`, "completed"],
  ]) {
    const res = await api(path, {
      method: "PATCH",
      token: users.emp1.token,
      body: { status },
    });
    assert.equal(res.status, 403);
  }

  // Manager CAN set task to completed from todo
  const mgrComplete = await api(`/api/helpdesk/tasks/${empTaskId}/status`, {
    method: "PATCH",
    token: users.manager1.token,
    body: { status: "completed" },
  });
  assert.equal(mgrComplete.status, 200);
  assert.equal(mgrComplete.data.data.status, "completed");

  // Fix 3: Subtask assignee (emp2 on emp1's task) can read/post comments and view/download attachments,
  // but cannot edit parent task, upload files, or add links.
  const parentTaskRes = await api("/api/helpdesk/tasks", {
    method: "POST",
    token: users.manager1.token,
    body: {
      project_id: pId,
      title: `${runTag}_Fix3_Parent_Task`,
      assigned_to: users.emp1.id,
    },
  });
  assert.equal(parentTaskRes.status, 201);
  const parentId = parentTaskRes.data.data.id;
  createdTaskIds.push(parentId);

  // Manager uploads a file on parent task
  const fileForm = new FormData();
  fileForm.append(
    "file",
    new Blob(["parent attachment"], { type: "text/plain" }),
    "parent.txt"
  );
  const uploadRes = await api(`/api/helpdesk/tasks/${parentId}/attachments`, {
    method: "POST",
    token: users.manager1.token,
    formData: fileForm,
  });
  assert.equal(uploadRes.status, 201);
  const parentAttId = uploadRes.data.data.id;
  createdStoragePaths.push(uploadRes.data.data.file_path);

  const subRes = await api(`/api/helpdesk/tasks/${parentId}/subtasks`, {
    method: "POST",
    token: users.manager1.token,
    body: {
      title: `${runTag}_Fix3_Subtask_Emp2`,
      assigned_to: users.emp2.id,
    },
  });
  assert.equal(subRes.status, 201);

  // Subtask assignee (emp2) CAN complete their own subtask (subtask rules unchanged)
  const emp2CompleteSub = await api(
    `/api/helpdesk/tasks/subtasks/${subRes.data.data.id}`,
    {
      method: "PATCH",
      token: users.emp2.token,
      body: { status: "completed" },
    }
  );
  assert.equal(emp2CompleteSub.status, 200);

  // Subtask assignee (emp2) CAN post and read comments on parent task
  const emp2PostComment = await api(`/api/helpdesk/tasks/${parentId}/comments`, {
    method: "POST",
    token: users.emp2.token,
    body: { comment: "Subtask assignee update" },
  });
  assert.equal(emp2PostComment.status, 201);

  const emp2GetComments = await api(`/api/helpdesk/tasks/${parentId}/comments`, {
    token: users.emp2.token,
  });
  assert.equal(emp2GetComments.status, 200);
  assert.equal(emp2GetComments.data.count, 1);

  // Subtask assignee (emp2) CAN view and download parent task attachments
  const emp2ListAtt = await api(`/api/helpdesk/tasks/${parentId}/attachments`, {
    token: users.emp2.token,
  });
  assert.equal(emp2ListAtt.status, 200);
  assert.equal(emp2ListAtt.data.count, 1);

  const emp2DownloadAtt = await api(
    `/api/helpdesk/attachments/${parentAttId}/download`,
    { token: users.emp2.token }
  );
  assert.equal(emp2DownloadAtt.status, 200);
  assert.ok(emp2DownloadAtt.data.data.signedUrl);

  // Subtask assignee (emp2) CANNOT upload files, add links, or edit parent task
  const emp2UploadForm = new FormData();
  emp2UploadForm.append(
    "file",
    new Blob(["blocked"], { type: "text/plain" }),
    "blocked.txt"
  );
  const emp2Upload = await api(`/api/helpdesk/tasks/${parentId}/attachments`, {
    method: "POST",
    token: users.emp2.token,
    formData: emp2UploadForm,
  });
  assert.equal(emp2Upload.status, 403);

  const emp2AddLink = await api(`/api/helpdesk/tasks/${parentId}/links`, {
    method: "POST",
    token: users.emp2.token,
    body: { url: "https://example.com/blocked" },
  });
  assert.equal(emp2AddLink.status, 403);

  const emp2EditParent = await api(`/api/helpdesk/tasks/${parentId}`, {
    method: "PATCH",
    token: users.emp2.token,
    body: { description: "Should fail" },
  });
  assert.equal(emp2EditParent.status, 403);

  // Fix 2: Reminder skipped email does NOT keep helpdesk_email_log row; retries when SMTP configured without duplicating notification
  const todayIST = getTodayIST();
  const tomorrowIST = addDaysToDateStr(todayIST, 1);

  const remTaskRes = await api("/api/helpdesk/tasks", {
    method: "POST",
    token: users.manager1.token,
    body: {
      project_id: pId,
      title: `${runTag}_Fix2_Skipped_Retry_Task`,
      assigned_to: users.emp2.id,
      due_date: tomorrowIST,
    },
  });
  assert.equal(remTaskRes.status, 201);
  const remTaskId = remTaskRes.data.data.id;
  createdTaskIds.push(remTaskId);

  try {
    // Simulate unconfigured/disabled SMTP returning { skipped: true }
    setHelpdeskEmailSender(async () => ({ skipped: true }));
    await runHelpdeskRemindersNow(todayIST);
    await runHelpdeskRemindersNow(todayIST);

    const logAfterSkip = await pool.query(
      `SELECT id FROM public.helpdesk_email_log WHERE entity_id = $1::UUID`,
      [remTaskId]
    );
    assert.equal(logAfterSkip.rowCount, 0);

    const notifsAfterSkip = await pool.query(
      `SELECT id FROM public.notifications
       WHERE user_id = $1::UUID AND entity_id = $2::UUID AND type = 'task_due_tomorrow'`,
      [users.emp2.id, remTaskId]
    );
    assert.equal(notifsAfterSkip.rowCount, 1);

    // Now simulate SMTP configured -> email succeeds on retry, log row saved, still only 1 notification
    const retriedEmails = [];
    setHelpdeskEmailSender(async (mail) => {
      retriedEmails.push(mail);
      return { messageId: "retried-1" };
    });

    await runHelpdeskRemindersNow(todayIST);
    assert.ok(
      retriedEmails.some(
        (m) =>
          m.to === users.emp2.email &&
          m.subject.includes(`${runTag}_Fix2_Skipped_Retry_Task`)
      )
    );

    const logAfterSend = await pool.query(
      `SELECT id FROM public.helpdesk_email_log WHERE entity_id = $1::UUID`,
      [remTaskId]
    );
    assert.equal(logAfterSend.rowCount, 1);

    const notifsAfterRetry = await pool.query(
      `SELECT id FROM public.notifications
       WHERE user_id = $1::UUID AND entity_id = $2::UUID AND type = 'task_due_tomorrow'`,
      [users.emp2.id, remTaskId]
    );
    assert.equal(notifsAfterRetry.rowCount, 1);

    // Subsequent run does not re-send email
    const countBeforeNext = retriedEmails.length;
    await runHelpdeskRemindersNow(todayIST);
    assert.equal(retriedEmails.length, countBeforeNext);
  } finally {
    setHelpdeskEmailSender(null);
  }
});
