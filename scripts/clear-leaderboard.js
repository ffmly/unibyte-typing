import { initializeApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  getDocs,
  doc,
  writeBatch,
  query,
  where,
  Timestamp
} from 'firebase/firestore';
import * as fs from 'fs';
import * as path from 'path';
import * as readline from 'readline/promises';
import { stdin as input, stdout as output } from 'process';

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

function printHelp() {
  console.log(`
=============================================================
             Unibyte Typing - Clear Leaderboard Tool
=============================================================

Usage:
  node scripts/clear-leaderboard.js [options]
  npm run clear-leaderboard [-- options]

Options:
  --dry-run             Preview which scores would be deleted without deleting anything
  --force, -y           Skip the interactive confirmation prompt
  --mode <seconds>      Only delete scores for a specific test mode (e.g., --mode 120)
  --user <username>     Only delete scores for a specific username
  --include-profiles    Also clear the 'userProfiles' collection
  --no-backup           Do not create a JSON backup before deleting
  -h, --help            Show this help message

Examples:
  npm run clear-leaderboard
  npm run clear-leaderboard -- --dry-run
  npm run clear-leaderboard -- --force
  npm run clear-leaderboard -- --user testuser
  npm run clear-leaderboard -- --mode 120
=============================================================
`);
}

// Parse CLI arguments
const args = process.argv.slice(2);

if (args.includes('-h') || args.includes('--help')) {
  printHelp();
  process.exit(0);
}

const isDryRun = args.includes('--dry-run');
const isForce = args.includes('--force') || args.includes('-y');
const noBackup = args.includes('--no-backup');
const includeProfiles = args.includes('--include-profiles');

let filterMode = null;
const modeIndex = args.indexOf('--mode');
if (modeIndex !== -1 && args[modeIndex + 1]) {
  filterMode = parseInt(args[modeIndex + 1], 10);
}

let filterUser = null;
const userIndex = args.indexOf('--user');
if (userIndex !== -1 && args[userIndex + 1]) {
  filterUser = args[userIndex + 1];
}

async function main() {
  if (!firebaseConfig.apiKey || !firebaseConfig.projectId) {
    console.error('❌ Error: Missing Firebase configuration in .env!');
    console.error('Please ensure VITE_FIREBASE_API_KEY and VITE_FIREBASE_PROJECT_ID are defined in your .env file.');
    process.exit(1);
  }

  console.log(`\n[Leaderboard Tool] Connecting to Firebase Firestore (Project: ${firebaseConfig.projectId})...`);

  // Initialize Firebase
  const app = initializeApp(firebaseConfig);
  const db = getFirestore(app);

  try {
    // 1. Fetch scores based on filters
    let scoresQuery = collection(db, 'scores');
    if (filterUser && filterMode !== null) {
      scoresQuery = query(scoresQuery, where('username', '==', filterUser), where('mode', '==', filterMode));
    } else if (filterUser) {
      scoresQuery = query(scoresQuery, where('username', '==', filterUser));
    } else if (filterMode !== null) {
      scoresQuery = query(scoresQuery, where('mode', '==', filterMode));
    }

    const scoresSnapshot = await getDocs(scoresQuery);
    const totalScores = scoresSnapshot.size;

    console.log(`\nFound ${totalScores} score record(s) in 'scores' collection matching your criteria.`);
    if (filterUser) console.log(` - Filtered by username: "${filterUser}"`);
    if (filterMode !== null) console.log(` - Filtered by mode: ${filterMode}s`);

    let profilesSnapshot = null;
    if (includeProfiles) {
      profilesSnapshot = await getDocs(collection(db, 'userProfiles'));
      console.log(`Found ${profilesSnapshot.size} user profile(s) in 'userProfiles' collection.`);
    }

    if (totalScores === 0 && (!includeProfiles || profilesSnapshot.size === 0)) {
      console.log('\nNothing to delete. Leaderboard is already empty for the specified criteria.');
      process.exit(0);
    }

    // 2. Dry run preview
    if (isDryRun) {
      console.log('\n--- [DRY RUN PREVIEW] ---');
      console.log(`Total scores that WOULD be deleted: ${totalScores}`);
      if (includeProfiles && profilesSnapshot) {
        console.log(`Total user profiles that WOULD be deleted: ${profilesSnapshot.size}`);
      }
      console.log('\nSample records that would be removed:');
      scoresSnapshot.docs.slice(0, 5).forEach((docSnap, idx) => {
        const d = docSnap.data();
        console.log(`  ${idx + 1}. [${docSnap.id}] User: "${d.username}" | Mode: ${d.mode}s | WPM: ${d.wpm} | Score: ${d.score}`);
      });
      if (totalScores > 5) {
        console.log(`  ... and ${totalScores - 5} more score(s).`);
      }
      console.log('\nDry run complete. No records were modified.');
      process.exit(0);
    }

    // 3. Create automatic backup
    if (!noBackup && totalScores > 0) {
      const backupDir = path.resolve(process.cwd(), 'backups');
      if (!fs.existsSync(backupDir)) {
        fs.mkdirSync(backupDir, { recursive: true });
      }

      const backupData = scoresSnapshot.docs.map(docSnap => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          ...data,
          timestamp: data.timestamp instanceof Timestamp ? data.timestamp.toDate().toISOString() : data.timestamp
        };
      });

      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const backupFile = path.join(backupDir, `scores-backup-${timestamp}.json`);
      fs.writeFileSync(backupFile, JSON.stringify(backupData, null, 2), 'utf-8');
      console.log(`\n[Backup] Saved ${totalScores} record(s) to: ${backupFile}`);
    }

    // 4. Confirmation prompt
    if (!isForce) {
      const rl = readline.createInterface({ input, output });
      const answer = await rl.question(
        `\n⚠️  WARNING: You are about to permanently DELETE ${totalScores} score record(s)${includeProfiles ? ` and ${profilesSnapshot.size} user profile(s)` : ''}.\nAre you sure you want to proceed? [y/N]: `
      );
      rl.close();

      if (answer.trim().toLowerCase() !== 'y' && answer.trim().toLowerCase() !== 'yes') {
        console.log('\nOperation cancelled by user. No data was deleted.');
        process.exit(0);
      }
    }

    // 5. Batch delete scores
    console.log('\n[Deleting] Deleting scores in batches of 500...');
    const batchSize = 500;
    const scoreDocs = scoresSnapshot.docs;

    for (let i = 0; i < scoreDocs.length; i += batchSize) {
      const batch = writeBatch(db);
      const chunk = scoreDocs.slice(i, i + batchSize);
      chunk.forEach(docSnap => {
        batch.delete(doc(db, 'scores', docSnap.id));
      });
      await batch.commit();
      console.log(`  Deleted ${Math.min(i + batchSize, scoreDocs.length)} / ${scoreDocs.length} scores...`);
    }

    // 6. Batch delete user profiles if requested
    if (includeProfiles && profilesSnapshot && profilesSnapshot.size > 0) {
      console.log('\n[Deleting] Deleting userProfiles in batches of 500...');
      const profileDocs = profilesSnapshot.docs;
      for (let i = 0; i < profileDocs.length; i += batchSize) {
        const batch = writeBatch(db);
        const chunk = profileDocs.slice(i, i + batchSize);
        chunk.forEach(docSnap => {
          batch.delete(doc(db, 'userProfiles', docSnap.id));
        });
        await batch.commit();
        console.log(`  Deleted ${Math.min(i + batchSize, profileDocs.length)} / ${profileDocs.length} user profiles...`);
      }
    }

    console.log('\n SUCCESS: Leaderboard has been cleared successfully!');
  } catch (error) {
    console.error('\n❌ ERROR while clearing leaderboard:', error);
    process.exit(1);
  }

  process.exit(0);
}

main();
