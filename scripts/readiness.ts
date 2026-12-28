/** Lists what must be settled before the live site can be built. Usage: npm run check:live */
import { findLaunchGaps, findLaunchProblems, loadContent } from '../src/lib/content.ts';

const content = loadContent();
const gaps = findLaunchGaps(content);
if (gaps.length) console.log(`Not shown to guests, because it is not filled in yet:\n- ${gaps.join('\n- ')}\n`);
const problems = findLaunchProblems(content);
if (problems.length) {
  console.error(`Not ready to go live. ${problems.length} to settle:\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log('Ready to go live.');
