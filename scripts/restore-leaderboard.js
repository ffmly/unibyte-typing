import { initializeApp } from 'firebase/app';
import {
  getFirestore,
  doc,
  writeBatch,
  Timestamp
} from 'firebase/firestore';
import * as fs from 'fs';
import * as path from 'path';

// Load environment variables from .env if present
function loadEnv() {
  const envPath = path.resolve(process.cwd(), '.env');
  if (fs.existsSync(envPath)) {
    try {
      if (typeof process.loadEnvFile === 'function') {
        process.loadEnvFile(envPath);
        return;
      }
    } catch (_) {}

    const envContent = fs.readFileSync(envPath, 'utf-8');
    envContent.split(/\r?\n/).forEach(line => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) return;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx !== -1) {
        const key = trimmed.slice(0, eqIdx).trim();
        let val = trimmed.slice(eqIdx + 1).trim();
        val = val.replace(/^['"](.*)['"]$/, '$1');
        if (!process.env[key]) process.env[key] = val;
      }
    });
  }
}

loadEnv();

const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID,
  measurementId: process.env.VITE_FIREBASE_MEASUREMENT_ID
};

const args = process.argv.slice(2);
let targetFile = args[0];

if (!targetFile || targetFile === '-h' || targetFile === '--help') {
  console.log(`
=============================================================
             Unibyte Typing - Restore Leaderboard Tool
=============================================================

Usage:
  node scripts/restore-leaderboard.js <path-to-backup.json>
  npm run restore-leaderboard -- <path-to-backup.json>

Examples:
  node scripts/restore-leaderboard.js backups/scores-backup-2026-11-07...json
=============================================================
`);
  process.exit(0);
}

const resolvedPath = path.resolve(process.cwd(), targetFile);

if (!fs.existsSync(resolvedPath)) {
  console.error(`File not found: ${resolvedPath}`);
  process.exit(1);
}

async function restore() {
  if (!firebaseConfig.apiKey || !firebaseConfig.projectId) {
    console.error('❌ Error: Missing Firebase configuration in .env!');
    console.error('Please ensure VITE_FIREBASE_API_KEY and VITE_FIREBASE_PROJECT_ID are defined in your .env file.');
    process.exit(1);
  }

  // Initialize Firebase
  const app = initializeApp(firebaseConfig);
  const db = getFirestore(app);

  try {
    const rawData = fs.readFileSync(resolvedPath, 'utf-8');
    const records = JSON.parse(rawData);

    if (!Array.isArray(records) || records.length === 0) {
      console.log('No valid records found in backup file.');
      process.exit(0);
    }

    console.log(`\nRestoring ${records.length} score(s) to 'scores' collection from ${path.basename(resolvedPath)}...`);

    const batchSize = 500;
    for (let i = 0; i < records.length; i += batchSize) {
      const batch = writeBatch(db);
      const chunk = records.slice(i, i + batchSize);

      for (const item of chunk) {
        const { id, ...data } = item;
        let ts = Timestamp.now();
        if (data.timestamp) {
          const parsed = new Date(data.timestamp);
          if (!isNaN(parsed.getTime())) {
            ts = Timestamp.fromDate(parsed);
          }
        }

        const docRef = id ? doc(db, 'scores', id) : doc(db, 'scores');
        batch.set(docRef, {
          ...data,
          timestamp: ts
        });
      }

      await batch.commit();
      console.log(`  Restored ${Math.min(i + batchSize, records.length)} / ${records.length} scores...`);
    }

    console.log('\n SUCCESS: All records restored successfully!');
  } catch (error) {
    console.error('\n❌ ERROR restoring scores:', error);
    process.exit(1);
  }

  process.exit(0);
}

restore();
