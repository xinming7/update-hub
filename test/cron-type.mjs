import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';

const script = new URL('../scripts/cron-type.sh', import.meta.url).pathname;
const typeOf = (schedule, dow) => execFileSync('bash', [script, schedule, dow], { encoding: 'utf8' }).trim();

const cases = [
  ['0 3 * * *', '1', 'health', '11:00 工作日只做健康度刷新'],
  ['0 3 * * *', '5', 'health', '11:00 周五也不得触发周报'],
  ['0 12 * * *', '1', 'daily', '20:00 非周五推日报'],
  ['0 12 * * *', '5', 'weekly', '20:00 周五切周报'],
  ['', '1', 'daily', '手动触发默认日报'],
  ['', '5', 'weekly', '手动触发在周五为周报'],
];

for (const [schedule, dow, expected, desc] of cases) {
  assert.equal(typeOf(schedule, dow), expected, desc);
}

console.log(`定时触发类型：${cases.length} 个场景通过`);
