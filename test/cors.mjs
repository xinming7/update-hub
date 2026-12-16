import assert from 'node:assert/strict';
import { resolveCorsOrigin } from '../src/cors.ts';

const HOST = 'hub.example.com';

assert.equal(resolveCorsOrigin(undefined, HOST, undefined), '', '无 Origin 不应返回 CORS 头');
assert.equal(resolveCorsOrigin(`https://${HOST}`, HOST, undefined), `https://${HOST}`, '默认应允许同源 https');
assert.equal(resolveCorsOrigin(`http://${HOST}`, HOST, undefined), `http://${HOST}`, '默认应允许同源 http');
assert.equal(resolveCorsOrigin('https://evil.example', HOST, undefined), '', '默认不得放行跨域');
assert.equal(
  resolveCorsOrigin('https://dash.example', HOST, 'https://dash.example, https://other.example'),
  'https://dash.example',
  'CORS_ORIGIN 逗号白名单应生效'
);
assert.equal(resolveCorsOrigin('https://other.example', HOST, 'https://dash.example'), '', '不在白名单的跨域应拒绝');
assert.equal(resolveCorsOrigin(`https://${HOST}:8443`, HOST, undefined), '', '端口不同不是同源');

console.log('CORS 默认同源与白名单：全部断言通过');
