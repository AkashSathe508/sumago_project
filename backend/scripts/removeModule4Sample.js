/**
 * Module 4 (Spardha Pariksha) — Sample Data Removal Script
 *
 * Removes ONLY records prefixed with "[SAMPLE]" created by seedModule4Sample.js.
 *
 * Usage:
 *   Dry run (default, no DB writes): node scripts/removeModule4Sample.js
 *   Apply deletes:                   node scripts/removeModule4Sample.js --apply
 *
 * DO NOT run against the shared database without explicit approval.
 */
import dotenv from "dotenv";
dotenv.config();

import pool from "../src/config/db.js";

const SAMPLE_LIKE = "[SAMPLE]%";
const APPLY = process.argv.includes("--apply");

const main = async () => {
  const client = await pool.connect();
  try {
    const countRows = async () => ({
      exams: (await client.query(`SELECT COUNT(*)::int AS c FROM public.exams WHERE name LIKE $1;`, [SAMPLE_LIKE])).rows[0].c,
      notes: (await client.query(`SELECT COUNT(*)::int AS c FROM public.notes WHERE title LIKE $1;`, [SAMPLE_LIKE])).rows[0].c,
      videos: (await client.query(`SELECT COUNT(*)::int AS c FROM public.videos WHERE title LIKE $1;`, [SAMPLE_LIKE])).rows[0].c,
      questions: (await client.query(`SELECT COUNT(*)::int AS c FROM public.questions WHERE question LIKE $1;`, [SAMPLE_LIKE])).rows[0].c,
      tests: (await client.query(`SELECT COUNT(*)::int AS c FROM public.tests WHERE title LIKE $1;`, [SAMPLE_LIKE])).rows[0].c,
      gk_posts: (await client.query(`SELECT COUNT(*)::int AS c FROM public.gk_posts WHERE title LIKE $1;`, [SAMPLE_LIKE])).rows[0].c,
      blogs: (await client.query(`SELECT COUNT(*)::int AS c FROM public.blogs WHERE title LIKE $1;`, [SAMPLE_LIKE])).rows[0].c,
    });

    const before = await countRows();
    if (!APPLY) {
      console.log("DRY RUN — no database changes made. Pass --apply to delete.");
      console.log("Would remove:", before);
      return;
    }

    await client.query("BEGIN");
    await client.query(
      `DELETE FROM public.test_questions
       WHERE test_id IN (SELECT id FROM public.tests WHERE title LIKE $1)
          OR question_id IN (SELECT id FROM public.questions WHERE question LIKE $1);`,
      [SAMPLE_LIKE]
    );
    await client.query(`DELETE FROM public.tests WHERE title LIKE $1;`, [SAMPLE_LIKE]);
    await client.query(`DELETE FROM public.questions WHERE question LIKE $1;`, [SAMPLE_LIKE]);
    await client.query(`DELETE FROM public.notes WHERE title LIKE $1;`, [SAMPLE_LIKE]);
    await client.query(`DELETE FROM public.videos WHERE title LIKE $1;`, [SAMPLE_LIKE]);
    await client.query(
      `DELETE FROM public.exam_dates
       WHERE exam_id IN (SELECT id FROM public.exams WHERE name LIKE $1);`,
      [SAMPLE_LIKE]
    );
    await client.query(`DELETE FROM public.exams WHERE name LIKE $1;`, [SAMPLE_LIKE]);
    await client.query(`DELETE FROM public.gk_posts WHERE title LIKE $1;`, [SAMPLE_LIKE]);
    await client.query(`DELETE FROM public.blogs WHERE title LIKE $1;`, [SAMPLE_LIKE]);
    await client.query("COMMIT");

    const after = await countRows();
    console.log("BEFORE:", before);
    console.log("AFTER: ", after);
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
};

main().catch((err) => {
  console.error("Removal failed:", err.message);
  process.exit(1);
});
