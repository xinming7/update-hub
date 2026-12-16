import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');

// ── wrangler / Cloudflare 资源约束 ───────────────────────────
const wrangler = read('../wrangler.toml');
assert.doesNotMatch(wrangler, /^\s*\[triggers\]/m, '不要在 wrangler.toml 配置 Cloudflare triggers');
assert.doesNotMatch(wrangler, /^\s*crons\s*=/m, '不要在 wrangler.toml 配置 crons');
for (const binding of ['kv_namespaces', 'r2_buckets', 'durable_objects', 'queues']) {
  assert.doesNotMatch(
    wrangler,
    new RegExp(`^\\s*\\[\\[?${binding}\\b`, 'm'),
    `项目约定只使用 D1，不应新增 ${binding}`
  );
}
assert.match(wrangler, /\[\[d1_databases\]\]/, '必须保留 D1 绑定');
assert.match(wrangler, /^\s*binding\s*=\s*"DB"\s*$/m, 'D1 绑定名必须为 DB');
assert.match(wrangler, /^\s*database_name\s*=\s*"update-hub-db"\s*$/m, '数据库名必须为 update-hub-db');
const databaseId = wrangler.match(/^\s*database_id\s*=\s*"([^"]+)"\s*$/m)?.[1] ?? '';
assert.match(
  databaseId,
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
  `database_id 必须是真实 UUID，当前为 ${databaseId || '(缺失)'}`
);
console.log('✓ wrangler: 仅 D1、无 triggers、database_id 有效');

// ── Worker 导出形状：只有 fetch，没有 scheduled ────────────────
const indexSrc = read('../src/index.ts');
const sourceFile = ts.createSourceFile('src/index.ts', indexSrc, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
const exportAssignment = sourceFile.statements.find(ts.isExportAssignment);
assert.ok(exportAssignment && !exportAssignment.isExportEquals, 'src/index.ts 必须有 export default');
assert.ok(ts.isObjectLiteralExpression(exportAssignment.expression), 'default export 必须是对象字面量');
const exportKeys = exportAssignment.expression.properties.map((prop) => {
  if (ts.isPropertyAssignment(prop) || ts.isShorthandPropertyAssignment(prop) || ts.isMethodDeclaration(prop)) {
    return prop.name.getText(sourceFile);
  }
  return prop.getText(sourceFile);
});
assert.deepEqual(exportKeys, ['fetch'], `Worker 只应导出 fetch，实际: ${exportKeys.join(', ')}`);
assert.doesNotMatch(indexSrc, /\b(?:async\s+)?scheduled\s*\(/, '不应新增 Cloudflare scheduled handler');
console.log('✓ Worker: 只导出 fetch，无 scheduled handler');

// ── Cron workflow：两条 schedule、无周五重复、逻辑走可测脚本 ────
const cronWorkflow = read('../.github/workflows/cron.yml');
const schedules = [...cronWorkflow.matchAll(/^\s*-\s*cron:\s*'([^']+)'/gm)].map((m) => m[1]);
assert.deepEqual(
  schedules,
  ['0 3 * * *', '0 12 * * *'],
  `cron schedule 只能是 11:00 健康度与 20:00 摘要两条，实际: ${schedules.join(', ')}`
);
assert.match(cronWorkflow, /scripts\/cron-type\.sh/, 'cron workflow 必须调用可单测的 cron-type.sh');
assert.match(cronWorkflow, /workflow_dispatch:/, 'cron workflow 必须保留手动触发');
console.log('✓ cron.yml: 两条 schedule，周五不会重复触发，类型逻辑可单测');

// ── CI / package / 忽略规则 ─────────────────────────────────
const ci = read('../.github/workflows/ci.yml');
assert.match(ci, /npm run check/, 'CI 必须运行 npm run check（typecheck + unit + invariants）');
assert.match(ci, /npm run test:smoke/, 'CI 必须运行冒烟测试');
assert.match(ci, /migrations\/001_schema_sync\.sql/, 'CI 必须校验旧 schema 迁移');

const pkg = JSON.parse(read('../package.json'));
for (const script of ['typecheck', 'check', 'test:unit', 'test:invariants', 'test:smoke']) {
  assert.ok(pkg.scripts?.[script], `package.json 缺少脚本 ${script}`);
}
assert.match(read('../.gitignore'), /^\.dev\.vars$/m, '.dev.vars 必须被 .gitignore 忽略');
console.log('✓ package / CI: 检查脚本与迁移校验已接入');

// ── AI 上下文预算：AGENTS.md 只保留高价值、不可推导规则 ─────────
const agents = read('../AGENTS.md');
const agentBytes = Buffer.byteLength(agents, 'utf8');
assert.ok(agentBytes <= 4096, `AGENTS.md 为 ${agentBytes} 字节，超过 4096 预算；请把可推导内容移入代码/测试`);
assert.doesNotMatch(agents, /第\s*\d+\s*行/, 'AGENTS.md 不要写死源码行号');
assert.doesNotMatch(agents, /\b(?:49|55)\s*(?:个|项)/, 'AGENTS.md 不要写死冒烟用例数量');
console.log(`✓ AGENTS.md: ${agentBytes} bytes，无易漂移行号/用例数，预算 <= 4096`);

console.log('\n全部仓库不变量通过');
