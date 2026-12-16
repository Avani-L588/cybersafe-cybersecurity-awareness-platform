import 'dotenv/config';
import { createApp } from './app.js';
import { seedDatabase } from './database/init.js';
import { closeDb } from './database/connection.js';

const PORT = Number(process.env.PORT || 5000);

const seedSummary = seedDatabase();
console.log(
  `[CyberSafe DB] Ready (${seedSummary.questionCount} questions, ${seedSummary.scenarioCount} phishing scenarios).`
);

const app = createApp();

const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`[CyberSafe API] Listening on http://0.0.0.0:${PORT}`);
});

function shutdown(signal) {
  console.log(`[CyberSafe API] Received ${signal}, shutting down gracefully...`);
  server.close(() => {
    closeDb();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
