/** Lists what must be settled before the live site can be built. Usage: npm run check:live */
import { findLaunchProblems, loadContent } from '../src/lib/content.ts';

const problems = findLaunchProblems(loadContent());
if (problems.length) {
  console.error(`Not ready to go live. ${problems.length} to settle:\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log('Ready to go live.');
