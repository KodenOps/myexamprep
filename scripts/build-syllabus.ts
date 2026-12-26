// Official JAMB IBASS syllabus PDFs live in public/syllabus unchanged.
// The download buttons serve those exact files, so this script only checks that every
// syllabus entry has its PDF present. It never generates a modified PDF from app data.
// Run with: npm run syllabus
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { SYLLABUS } from '../src/data/syllabus';

const missing = SYLLABUS.filter((entry) => !existsSync(join('public', 'syllabus', entry.file)));

if (missing.length > 0) {
  for (const entry of missing) {
    console.error(`Missing official syllabus PDF: public/syllabus/${entry.file}`);
  }
  process.exit(1);
}

console.log(`All ${SYLLABUS.length} official syllabus PDFs are present in public/syllabus.`);
