import test from "node:test";
import assert from "node:assert/strict";
import * as xlsx from "xlsx";

import { buildIcsCalendar } from "../src/services/calendar.service.js";
import { buildReportWorkbookBuffer } from "../src/services/report.service.js";

test("buildIcsCalendar emits valid RFC 5545 VCALENDAR with tasks, subtasks, and tickets", () => {
  const ics = buildIcsCalendar(
    [
      {
        type: "task",
        id: "t1",
        title: "Prepare report, sprint; review",
        status: "in_progress",
        priority: "high",
        due_date: "2026-12-26",
        project_name: "Alpha",
      },
      {
        type: "ticket",
        id: "tk1",
        ticket_code: "TKT-0009",
        title: "VPN down",
        status: "open",
        priority: "urgent",
        due_at: "2026-12-26T12:00:00.000Z",
        project_name: null,
      },
    ],
    new Date("2026-12-26T00:00:00.000Z")
  );

  assert.ok(ics.startsWith("BEGIN:VCALENDAR\r\n"));
  assert.ok(ics.includes("UID:task-t1@helpdesk.local\r\n"));
  assert.ok(ics.includes("DTSTART;VALUE=DATE:20261226\r\n"));
  assert.ok(ics.includes("SUMMARY:[TASK] Prepare report\\, sprint\\; review\r\n"));
  assert.ok(ics.includes("UID:ticket-tk1@helpdesk.local\r\n"));
  assert.ok(ics.includes("DTSTART:20261226T120000Z\r\n"));
  assert.ok(ics.includes("SUMMARY:[TKT-0009] VPN down\r\n"));
  assert.ok(ics.endsWith("END:VCALENDAR\r\n"));
});

test("buildReportWorkbookBuffer generates a readable multi-sheet XLSX workbook", () => {
  const buf = buildReportWorkbookBuffer({
    reference_date: "2026-12-26",
    tickets: { total: 4, open: 3, closed: 1, overdue: 1 },
    overdue_tasks: {
      count: 1,
      items: [
        {
          id: "task-1",
          title: "Fix API",
          project_name: "Alpha",
          assigned_to_name: "Emp 1",
          priority: "high",
          status: "in_progress",
          due_date: "2026-12-25",
        },
      ],
    },
    hours_by_person: [
      {
        user_id: "u1",
        full_name: "Emp 1",
        email: "emp1@example.com",
        role: "employee",
        total_minutes: 90,
        total_hours: 1.5,
      },
    ],
    hours_by_project: [
      {
        project_id: "p1",
        project_name: "Alpha",
        total_minutes: 90,
        total_hours: 1.5,
      },
    ],
  });

  const wb = xlsx.read(buf, { type: "buffer" });
  assert.deepEqual(wb.SheetNames, [
    "Summary",
    "Overdue Tasks",
    "Hours By Person",
    "Hours By Project",
  ]);
  const summarySheet = xlsx.utils.sheet_to_json(wb.Sheets.Summary);
  assert.ok(summarySheet.some((r) => r.Metric === "Total Tickets" && r.Value === 4));
});
