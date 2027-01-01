// 仅对本地 Java 教学桩发压，学习 k6，结果不代表真实购票性能。
import http from 'k6/http';
import { check } from 'k6';

export const options = {
  scenarios: {
    demo: {
      // 根据设置的速率，持续启动测试迭代
      // 初始目标：每秒 2 次迭代
      executor: 'ramping-arrival-rate', startRate: 2, timeUnit: '1s',
      // 预先准备 10 个虚拟用户，最多扩展到 30 个
      preAllocatedVUs: 10, maxVUs: 30,
      stages: [{ target: 2, duration: '3s' }, { target: 20, duration: '1s' }, { target: 20, duration: '5s' }, { target: 2, duration: '1s' }],
    },
  },
};

export default function () {
  const response = http.post('http://127.0.0.1:18086/program/detail/v2', JSON.stringify({id: '1001'}), {headers: {'Content-Type': 'application/json'}});
  check(response, {'HTTP 200': r => r.status === 200, '业务成功': r => { try { return r.json().code === 0; } catch (_) { return false; } }});
}
