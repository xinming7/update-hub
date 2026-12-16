/**
 * 解析允许的 CORS Origin：默认仅允许同源，CORS_ORIGIN 可追加逗号分隔白名单。
 * 独立成零依赖叶子模块，便于 Node 直接单测。
 */
export function resolveCorsOrigin(
  origin: string | undefined,
  host: string | undefined,
  extraOrigins: string | undefined
): string {
  if (!origin) return '';
  if (host && (origin === `https://${host}` || origin === `http://${host}`)) return origin;

  const extra = String(extraOrigins || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return extra.includes(origin) ? origin : '';
}
