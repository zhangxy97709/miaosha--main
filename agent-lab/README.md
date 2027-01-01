# Java + Python Agent 与压测入门

本目录是 2026-12-09 为学习新增的独立示例。`MockTradeServer` 是 Java 模拟桩，不是项目已有交易服务；Python 用 LangGraph 的规则节点演示流程，不调用大模型，没有真实 Function Calling 或 LLM-as-Judge。示例只查询，不会创建订单。运行过程中请勿将模拟结果表述为原系统压测结果或已有历史成果。

## 一、先体验 Java 和 Python 通信

在 PowerShell 中进入本目录：

```powershell
cd 'E:\agent\秒杀\damai--main\agent-lab'
python -m pip install -r requirements.txt
javac -encoding UTF-8 MockTradeServer.java
```

终端 1：`java MockTradeServer`，这会在 127.0.0.1:18086 启动 Java 假交易服务。终端 2：`python -m uvicorn agent_app:app --host 127.0.0.1 --port 18080`。打开 `http://127.0.0.1:18080/docs`，展开 POST `/agent/chat`，点击 Try it out，填写：

```json
{"question":"查询节目 1001"}
```

执行后路径为：浏览器 → FastAPI → LangGraph 路由 → Python HTTP 请求 → Java 模拟节目接口 → JSON → 回答。再试“帮我下单购买节目 1001”，只返回需要确认，不执行任何写操作。

终端 3 执行 `python evaluate.py`。评测器逐条调用 Agent，评分包含答案、预期轨迹和未执行下单，最终输出 `PASS 4/4`。断开 Java 服务时，查询类用例应失败；重启后恢复。评测依赖教学桩固定数据。

接真实 Java 时，启动实际节目服务、准备真实节目数据，再在启动 Python 前设置 `$env:TRADE_BASE_URL='http://127.0.0.1:6086'`。目前 Java 真实接口的鉴权、字段、错误码、调用方式及网络策略需在运行环境验证；Agent 当前只调用节目详情，不支持真实订单或活动查询，也没有鉴权、用户上下文或确认状态持久化。不要将它直接对外开放。

## 二、先用 k6 对 Java 模拟桩演练

本次已将独立版 k6 下载到 `k6-bin\k6-v2.4.0-windows-amd64\k6.exe`，无需配置 PATH。也可以参考 [k6 官方安装文档](https://grafana.com/docs/k6/latest/set-up/install-k6/)。保证 Java 教学桩在 18086 运行，在本目录执行：

```powershell
& '.\k6-bin\k6-v2.4.0-windows-amd64\k6.exe' version
& '.\k6-bin\k6-v2.4.0-windows-amd64\k6.exe' run k6-demo.js --summary-export k6-demo-result.json
```

脚本使用 ramping-arrival-rate 从 2 次/秒升到 20 次/秒再下降，请求模拟节目详情。记录 `http_reqs`、`http_req_duration` 的 p(95)/p(99)、checks、失败数和 `dropped_iterations`。工具设置的目标是迭代到达速率，不一定实际达成；压测工具资源不足或响应变慢会导致 dropped iterations。只针对本机教学桩压测。

## 三、准备对真实 V1～V4 测试

1. 首先完整启动 Nacos、MySQL、Redis、项目所需服务和中间件；V4 需要 Kafka 与订单消费端。确认节目服务 6086 及订单服务真实可用、具备消费能力，单笔请求返回 code=0，并确认订单最终落库；现阶段构建未完成、服务尚未验证。
2. 准备独立测试库、活动、演出时间、票档、可售座位、购票用户与购票人。每位用户/购票人要合法对应。不要修改或清空已有数据。使用相同规模的独立测试活动或可验证恢复方式；仅改库存数字不一定能恢复座位、Redis 缓存、订单、延迟取消任务和 Kafka 状态。
3. 先准备真实数据 `test-users.json`，格式参照 `test-users.example.json`；ID 采用字符串避免 JS 精度丢失，必须是真实存在且符合当前场次和规则的数据。每条包含 `programId`、`userId`、`ticketUserIdList`、`ticketCategoryId`。一个迭代只使用一条记录，每条按一张票测试；至少准备 `RATE × SECONDS` 条记录。重复账号会触发重复请求控制或限购，不应拿这种结果当吞吐量。
4. 本脚本直连本地节目服务，不经过网关，适合比较服务内路径，不覆盖网关的鉴权、签名与限流。禁止在非可信网络暴露或照搬此调用；端到端测试需要使用项目实际网关地址、请求封装、签名、JWT 和用户上下文。
5. 低负载跑单个版本，例如 `& '.\k6-bin\k6-v2.4.0-windows-amd64\k6.exe' run -e VERSION=v1 -e RATE=1 -e SECONDS=5 k6-order.js`。从 V1 依次到 V4，每次切换独立等价测试数据并确保状态一致；记录预热、冷/热缓存和用户数据。
6. 指标分开记：输入请求数、HTTP/网络失败、业务成功和失败、限流、售罄、P95/P99、实际请求速率与丢弃迭代。脚本中业务失败计数不自动分类，需结合响应码与日志进一步细分。下单接口返回不等于已支付；V4 消费异步时，必须对订单最终落库、库存与座位状态、消费延迟和取消回补做对账。
7. 每轮先确认一致性，再提高到 5、10、20 次/秒等可控档位；同时观察 CPU、内存、GC、Redis/MySQL/Kafka 和 k6 本身。若发压机和被测系统同机，数字是本机实验结果，不能推断生产性能。

项目中 V1 以节目为锁粒度，V2 按节目和票档获取本地锁和分布式锁；V3 用本地锁并调用 Lua 处理缓存，之后同步 RPC 建单；V4 同样通过 Lua 处理缓存，但 Kafka 发消息后等待发送回调，再异步消费落单。详见策略与 ProgramOrderService 源码。不同版本的吞吐、可靠性和最终结果必须实测，不能先假定 V4 一定更好。
