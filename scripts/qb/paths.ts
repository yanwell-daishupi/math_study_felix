import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const ROOT_DIR = path.resolve(__dirname, '../..');
export const CONTENT_DIR = path.join(ROOT_DIR, 'content');
export const QUESTIONS_DIR = path.join(CONTENT_DIR, 'questions');
export const PAPERS_DIR = path.join(CONTENT_DIR, 'papers');
export const ASSETS_DIR = path.join(CONTENT_DIR, 'assets');
export const TAXONOMY_FILE = path.join(CONTENT_DIR, 'taxonomy.yaml');

/** Server distribution output (ready to upload to self-hosted Nginx/server) */
export const DIST_QB_DIR = path.join(ROOT_DIR, 'dist-qb');
export const SNAPSHOTS_DIR = path.join(DIST_QB_DIR, '.snapshots');

/** Pre-bundled offline seed DB shipped inside the Web/Capacitor iPad app */
export const SEED_DIR = path.join(ROOT_DIR, 'public', 'seed');
