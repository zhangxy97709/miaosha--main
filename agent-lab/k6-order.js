// 对独立测试环境发压；先准备用户与票档数据。每次迭代使用不同记录。
import http from 'k6/http';
import { check } from 'k6';
import { Counter } from 'k6/metrics';
import exec from 'k6/execution';
import { SharedArray } from 'k6/data';

const data = new SharedArray('orders', () => JSON.parse(open('./test-users.json')));
const businessOk = new Counter('business_ok');
const businessFail = new Counter('business_fail');
const transportFail = new Counter('transport_fail');
const rate = Number(__ENV.RATE || 10);
const seconds = Number(__ENV.SECONDS || 10);
const version = __ENV.VERSION || 'v1';
const base = __ENV.BASE_URL || 'http://127.0.0.1:6086';

export const options = {
  scenarios: { orders: { executor: 'constant-arrival-rate', rate, timeUnit: '1s', duration: `${seconds}s`, preAllocatedVUs: 30, maxVUs: 100 } },
};

export function setup() {
  if (!['v1', 'v2', 'v3', 'v4'].includes(version)) throw new Error('VERSION 必须为 v1、v2、v3 或 v4');
  if (!Number.isInteger(rate) || rate < 1 || !Number.isInteger(seconds) || seconds < 1) throw new Error('RATE 和 SECONDS 必须是正整数');
  if (data.length < rate * seconds) throw new Error(`测试数据不足：需要至少 ${rate * seconds} 条，实际 ${data.length} 条`);
  if (data.some(x => !x.programId || !x.userId || !x.ticketCategoryId || !Array.isArray(x.ticketUserIdList) || x.ticketUserIdList.length === 0)) throw new Error('测试记录缺少真实的节目、用户、票档或购票人 ID');
}

export default function () {
  const row = data[exec.scenario.iterationInTest];
  if (!row) throw new Error('本次迭代没有对应测试数据');
  const body = JSON.stringify({programId: row.programId, userId: row.userId, ticketUserIdList: row.ticketUserIdList, ticketCategoryId: row.ticketCategoryId, ticketCount: 1});
  const response = http.post(`${base}/program/order/create/${version}`, body, {headers: {'Content-Type': 'application/json'}, timeout: '10s'});
  if (response.status !== 200) { transportFail.add(1); return; }
  let json;
  try { json = response.json(); } catch (_) { transportFail.add(1); return; }
  const ok = json.code === 0;
  if (ok) businessOk.add(1); else businessFail.add(1);
  check(response, {'业务 code 为 0': () => ok});
}
