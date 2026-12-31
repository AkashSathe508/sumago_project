/**
 * Module 4 (Spardha Pariksha) — Sample Data Seed Script
 *
 * All records are prefixed with "[SAMPLE]" and inserted as drafts (where status exists).
 * Dates use synthetic placeholder dates (year 2099) so NO real exam dates are invented.
 *
 * Usage:
 *   Dry run (default, no DB writes): node scripts/seedModule4Sample.js
 *   Apply writes:                    node scripts/seedModule4Sample.js --apply
 *
 * DO NOT run against the shared database without explicit approval.
 */
import dotenv from "dotenv";
dotenv.config();

import pool from "../src/config/db.js";

export const SAMPLE_PREFIX = "[SAMPLE]";
const APPLY = process.argv.includes("--apply");

export const SAMPLE_EXAMS = [
  { name: "[SAMPLE] Maharashtra State Services", name_mr: "[SAMPLE] महाराष्ट्र राज्य सेवा", short_name: "MPSC-S", category: "State", conducted_by: "MPSC", official_link: "https://mpsc.gov.in" },
  { name: "[SAMPLE] Maharashtra Combined Group B", name_mr: "[SAMPLE] महाराष्ट्र संयुक्त गट ब", short_name: "MPSC-B", category: "State", conducted_by: "MPSC", official_link: "https://mpsc.gov.in" },
  { name: "[SAMPLE] SSC Combined Graduate Level", name_mr: "[SAMPLE] एसएससी सीजीएल", short_name: "SSC-CGL", category: "Central", conducted_by: "SSC", official_link: "https://ssc.gov.in" },
  { name: "[SAMPLE] UPSC Civil Services", name_mr: "[SAMPLE] यूपीएससी नागरी सेवा", short_name: "UPSC-CSE", category: "Central", conducted_by: "UPSC", official_link: "https://upsc.gov.in" },
  { name: "[SAMPLE] IBPS Probationary Officer", name_mr: "[SAMPLE] आयबीपीएस पीओ", short_name: "IBPS-PO", category: "Banking", conducted_by: "IBPS", official_link: "https://www.ibps.in" },
  { name: "[SAMPLE] SBI Junior Associate", name_mr: "[SAMPLE] एसबीआय क्लर्क", short_name: "SBI-CLK", category: "Banking", conducted_by: "SBI", official_link: "https://sbi.co.in" },
  { name: "[SAMPLE] RRB NTPC", name_mr: "[SAMPLE] आरआरबी एनटीपीसी", short_name: "RRB-NTPC", category: "Railway", conducted_by: "RRB", official_link: "https://indianrailways.gov.in" },
  { name: "[SAMPLE] RRB Group D", name_mr: "[SAMPLE] आरआरबी ग्रुप डी", short_name: "RRB-GRPD", category: "Railway", conducted_by: "RRB", official_link: "https://indianrailways.gov.in" },
  { name: "[SAMPLE] Maharashtra Police Constable", name_mr: "[SAMPLE] महाराष्ट्र पोलीस शिपाई", short_name: "MH-POL", category: "Police", conducted_by: "Maharashtra Police", official_link: "https://www.mahapolice.gov.in" },
  { name: "[SAMPLE] Maharashtra Police Sub-Inspector", name_mr: "[SAMPLE] महाराष्ट्र पोलीस उपनिरीक्षक", short_name: "MH-PSI", category: "Police", conducted_by: "MPSC", official_link: "https://mpsc.gov.in" },
  { name: "[SAMPLE] MAHA TET", name_mr: "[SAMPLE] महा टीईटी", short_name: "MAHA-TET", category: "Teaching", conducted_by: "MSCE Pune", official_link: "https://mahatet.in" },
  { name: "[SAMPLE] CTET", name_mr: "[SAMPLE] सीटीईटी", short_name: "CTET", category: "Teaching", conducted_by: "CBSE", official_link: "https://ctet.nic.in" },
];

export const buildSampleQuestions = () => {
  const topics = ["Polity", "Geography", "History", "Economy", "Science", "Aptitude"];
  const difficulties = ["easy", "medium", "hard"];
  const rows = [];

  for (let i = 1; i <= 30; i += 1) {
    const topic = topics[(i - 1) % topics.length];
    const difficulty = difficulties[(i - 1) % difficulties.length];
    rows.push({
      topic,
      difficulty,
      question: `[SAMPLE] Q${i}: Sample ${topic} question #${i}?`,
      question_mr: `[SAMPLE] प्र${i}: नमुना ${topic} प्रश्न #${i}?`,
      option_a: `Option A (${i})`,
      option_b: `Option B (${i})`,
      option_c: `Option C (${i})`,
      option_d: `Option D (${i})`,
      option_a_mr: `पर्याय अ (${i})`,
      option_b_mr: `पर्याय ब (${i})`,
      option_c_mr: `पर्याय क (${i})`,
      option_d_mr: `पर्याय ड (${i})`,
      correct_option: ["A", "B", "C", "D"][(i - 1) % 4],
      explanation: `[SAMPLE] Explanation for question #${i}.`,
      explanation_mr: `[SAMPLE] प्रश्न #${i} चे नमुना स्पष्टीकरण.`,
    });
  }
  return rows;
};

export const SAMPLE_GK = [
  { date: "2099-01-10", category: "national", title: "[SAMPLE] National Current Affairs Digest", title_mr: "[SAMPLE] राष्ट्रीय चालू घडामोडी", content: "<p>Sample national GK post.</p>", content_mr: "<p>नमुना राष्ट्रीय चालू घडामोडी.</p>" },
  { date: "2099-01-10", category: "state", title: "[SAMPLE] Maharashtra State Update", title_mr: "[SAMPLE] महाराष्ट्र राज्य घडामोडी", content: "<p>Sample state GK post.</p>", content_mr: "<p>नमुना राज्य घडामोडी.</p>" },
  { date: "2099-01-10", category: "sports", title: "[SAMPLE] Sports Roundup", title_mr: "[SAMPLE] क्रीडा घडामोडी", content: "<p>Sample sports GK post.</p>", content_mr: "<p>नमुना क्रीडा घडामोडी.</p>" },
  { date: "2099-01-10", category: "science", title: "[SAMPLE] Science & Tech Brief", title_mr: "[SAMPLE] विज्ञान व तंत्रज्ञान", content: "<p>Sample science GK post.</p>", content_mr: "<p>नमुना विज्ञान व तंत्रज्ञान.</p>" },
  { date: "2099-01-10", category: "economy", title: "[SAMPLE] Economy Highlights", title_mr: "[SAMPLE] अर्थशास्त्र घडामोडी", content: "<p>Sample economy GK post.</p>", content_mr: "<p>नमुना अर्थशास्त्र घडामोडी.</p>" },
];

export const SAMPLE_BLOGS = [
  {
    title: "[SAMPLE] How to Plan Your Exam Study Schedule",
    title_mr: "[SAMPLE] परीक्षेचे अभ्यासाचे वेळापत्रक कसे बनवावे",
    content: "<p>Sample draft article about building a realistic weekly study schedule.</p>",
    content_mr: "<p>नमुना मसुदा लेख: आठवड्याचे अभ्यासाचे वेळापत्रक.</p>",
    status: "draft",
  },
  {
    title: "[SAMPLE] Tips for Effective Mock Test Revision",
    title_mr: "[SAMPLE] सराव चाचणीच्या प्रभावी पुनरावृत्तीसाठी टिप्स",
    content: "<p>Sample draft article about reviewing wrong answers and weak topics.</p>",
    content_mr: "<p>नमुना मसुदा लेख: चुकीच्या उत्तरांचे विश्लेषण.</p>",
    status: "draft",
  },
];

const main = async () => {
  const questions = buildSampleQuestions();

  if (!APPLY) {
    console.log("DRY RUN — no database changes made. Pass --apply to insert.");
    console.log({
      exams: SAMPLE_EXAMS.length,
      exam_dates: SAMPLE_EXAMS.length * 2,
      notes: 6,
      videos: 6,
      questions: questions.length,
      tests: 1,
      mini_test_questions: 12,
      gk_posts: SAMPLE_GK.length,
      blogs: SAMPLE_BLOGS.length,
    });
    await pool.end();
    return;
  }

  const client = await pool.connect();
  try {
    const existing = await client.query(
      `SELECT COUNT(*)::int AS cnt FROM public.exams WHERE name LIKE $1;`,
      [`${SAMPLE_PREFIX}%`]
    );
    if (existing.rows[0].cnt > 0) {
      console.log(`Found ${existing.rows[0].cnt} existing ${SAMPLE_PREFIX} exam(s). Aborting to avoid duplicates.`);
      return;
    }

    await client.query("BEGIN");

    const examIds = [];
    for (const exam of SAMPLE_EXAMS) {
      const res = await client.query(
        `INSERT INTO public.exams (
          name, name_mr, short_name, category, conducted_by,
          eligibility, pattern, syllabus, selection_process, fees,
          official_link, status
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'draft')
        RETURNING id;`,
        [
          exam.name,
          exam.name_mr,
          exam.short_name,
          exam.category,
          exam.conducted_by,
          "[SAMPLE] Refer to official notification for eligibility.",
          "[SAMPLE] Refer to official notification for exam pattern.",
          "[SAMPLE] Refer to official notification for syllabus.",
          "[SAMPLE] Refer to official notification for selection process.",
          "[SAMPLE] Refer to official notification for fees.",
          exam.official_link,
        ]
      );
      const examId = res.rows[0].id;
      examIds.push(examId);

      // Synthetic placeholder dates (year 2099 — NOT real exam dates)
      await client.query(
        `INSERT INTO public.exam_dates (exam_id, date_type, date, official_link)
         VALUES
           ($1::UUID, 'notification', '2099-01-15'::DATE, $2),
           ($1::UUID, 'last_date', '2099-02-15'::DATE, $2);`,
        [examId, exam.official_link]
      );
    }

    for (let i = 0; i < 6; i += 1) {
      await client.query(
        `INSERT INTO public.notes (exam_id, subject, topic, title, title_mr, content, content_mr)
         VALUES ($1::UUID, $2, $3, $4, $5, $6, $7);`,
        [
          examIds[i * 2],
          "General Studies",
          `${SAMPLE_PREFIX} Topic ${i + 1}`,
          `${SAMPLE_PREFIX} Study Note ${i + 1}`,
          `${SAMPLE_PREFIX} अभ्यास नोंद ${i + 1}`,
          "<p>Sample study note content.</p>",
          "<p>नमुना अभ्यास नोंद मजकूर.</p>",
        ]
      );
      await client.query(
        `INSERT INTO public.videos (exam_id, subject, topic, title, title_mr, youtube_url, youtube_id)
         VALUES ($1::UUID, $2, $3, $4, $5, $6, $7);`,
        [
          examIds[i * 2],
          "General Studies",
          `${SAMPLE_PREFIX} Topic ${i + 1}`,
          `${SAMPLE_PREFIX} Video Lecture ${i + 1}`,
          `${SAMPLE_PREFIX} व्हिडिओ व्याख्यान ${i + 1}`,
          "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
          "dQw4w9WgXcQ",
        ]
      );
    }

    const questionIds = [];
    for (const q of questions) {
      const res = await client.query(
        `INSERT INTO public.questions (
          exam_id, topic, question, question_mr,
          option_a, option_b, option_c, option_d,
          option_a_mr, option_b_mr, option_c_mr, option_d_mr,
          correct_option, explanation, explanation_mr, difficulty
        ) VALUES (
          $1::UUID, $2, $3, $4,
          $5, $6, $7, $8,
          $9, $10, $11, $12,
          $13, $14, $15, $16
        ) RETURNING id;`,
        [
          examIds[0],
          q.topic,
          q.question,
          q.question_mr,
          q.option_a,
          q.option_b,
          q.option_c,
          q.option_d,
          q.option_a_mr,
          q.option_b_mr,
          q.option_c_mr,
          q.option_d_mr,
          q.correct_option,
          q.explanation,
          q.explanation_mr,
          q.difficulty,
        ]
      );
      questionIds.push(res.rows[0].id);
    }

    const testRes = await client.query(
      `INSERT INTO public.tests (exam_id, title, title_mr, type, minutes, negative_mark)
       VALUES ($1::UUID, $2, $3, 'mini', 15, 0.25)
       RETURNING id;`,
      [examIds[0], `${SAMPLE_PREFIX} Mini Practice Test`, `${SAMPLE_PREFIX} मिनी सराव चाचणी`]
    );
    const testId = testRes.rows[0].id;
    for (let i = 0; i < 12; i += 1) {
      await client.query(
        `INSERT INTO public.test_questions (test_id, question_id, section)
         VALUES ($1::UUID, $2::UUID, $3);`,
        [testId, questionIds[i], i < 6 ? "Part A" : "Part B"]
      );
    }

    for (const gk of SAMPLE_GK) {
      await client.query(
        `INSERT INTO public.gk_posts (date, category, title, title_mr, content, content_mr)
         VALUES ($1::DATE, $2, $3, $4, $5, $6);`,
        [gk.date, gk.category, gk.title, gk.title_mr, gk.content, gk.content_mr]
      );
    }

    for (const blog of SAMPLE_BLOGS) {
      await client.query(
        `INSERT INTO public.blogs (title, title_mr, content, content_mr, status)
         VALUES ($1, $2, $3, $4, 'draft');`,
        [blog.title, blog.title_mr, blog.content, blog.content_mr]
      );
    }

    await client.query("COMMIT");
    console.log("Sample data inserted as drafts successfully.");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
};

const isDirectRun = process.argv[1] && process.argv[1].endsWith("seedModule4Sample.js");
if (isDirectRun) {
  main().catch((err) => {
    console.error("Seed failed:", err.message);
    process.exit(1);
  });
}
