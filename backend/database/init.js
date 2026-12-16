import 'dotenv/config';
import { getDb, initSchema } from './connection.js';
import { SEED_QUESTIONS, SEED_PHISHING_SCENARIOS } from './seedData.js';

/**
 * Seeds initial educational questions and phishing scenarios idempotently inside a transaction.
 */
export function seedDatabase(db = getDb()) {
  initSchema(db);

  const insertQuestion = db.prepare(`
    INSERT OR IGNORE INTO questions (
      category, difficulty, assessment_group, question_text,
      option_a, option_b, option_c, option_d, correct_option, explanation
    ) VALUES (
      @category, @difficulty, @assessment_group, @question_text,
      @option_a, @option_b, @option_c, @option_d, @correct_option, @explanation
    )
  `);

  const insertScenario = db.prepare(`
    INSERT OR IGNORE INTO phishing_scenarios (
      title, scenario_type, difficulty, sender_name, sender_address,
      subject, message_body, displayed_link, actual_destination,
      is_phishing, red_flags_json, highlighted_phrases_json,
      explanation, safe_action
    ) VALUES (
      @title, @scenario_type, @difficulty, @sender_name, @sender_address,
      @subject, @message_body, @displayed_link, @actual_destination,
      @is_phishing, @red_flags_json, @highlighted_phrases_json,
      @explanation, @safe_action
    )
  `);

  const runSeed = db.transaction(() => {
    for (const q of SEED_QUESTIONS) {
      insertQuestion.run(q);
    }
    for (const s of SEED_PHISHING_SCENARIOS) {
      insertScenario.run(s);
    }
  });

  runSeed();

  const questionCount = db.prepare('SELECT COUNT(*) AS count FROM questions').get().count;
  const scenarioCount = db.prepare('SELECT COUNT(*) AS count FROM phishing_scenarios').get().count;
  return { questionCount, scenarioCount };
}

// Allow direct CLI execution via `npm run init-db`
if (process.argv[1] && process.argv[1].endsWith('init.js')) {
  const result = seedDatabase();
  console.log(`CyberSafe database initialized: ${result.questionCount} questions, ${result.scenarioCount} phishing scenarios.`);
}
