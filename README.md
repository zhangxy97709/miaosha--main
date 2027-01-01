# 大麦订票系统

基于开源大麦项目进行整理和二次开发的微服务订票系统，覆盖用户、节目、座位、订单及支付流程。本仓库的注释维护者为 zxy，示例日期统一整理为 2026 年；示例年份不代表上游代码的首次开发时间。

## 功能与结构

- 用户注册、登录、观演人管理与验证码校验。
- 节目检索、场次查询、座位与票档管理。
- 订单创建、支付及超时取消。
- Redis 缓存与分布式锁、Kafka 消息、Elasticsearch 检索和分库分表支持。

| 目录 | 内容 |
| --- | --- |
| `damai-server` | 网关、用户、节目、订单、支付等业务服务 |
| `damai-server-client` | 服务调用接口及请求、响应对象 |
| `damai-common` | 通用工具、异常和基础类型 |
| `damai-*-framework` | Redis、ID、线程池、验证码等基础组件 |
| `vue3` | Vue 3 前端 |
| `sql/cloud` | 建库及初始化数据 |
| `agent-lab` | 独立的 Java 与 Python Agent 学习示例，见其 README |

## 技术栈

后端使用 Java 17、Spring Boot 3.3.0、Spring Cloud 2023.0.2 和 Spring Cloud Alibaba 2023.0.1.0；前端使用 Vue 3、Vite、Element Plus 和 Pinia。完整依赖以根目录 `pom.xml` 和 `vue3/package.json` 为准。

## 本地运行

1. 准备 JDK 17、Maven 和 Node.js/npm。
2. 根据所启动服务的配置准备 MySQL、Redis、Nacos，以及 Kafka、Elasticsearch 等依赖。
3. 在独立的开发数据库中先执行 `sql/cloud/1_damai_cloud_create_database.sql`，再按业务需要导入其余 SQL。导入前检查脚本中的建表和数据重置语句。
4. 检查各服务的 `src/main/resources/application*.yml`，配置数据库连接、中间件地址及本地 profile。各服务默认 profile 不完全相同，启动前应确认实际加载的配置。
5. 在仓库根目录执行：

   ```shell
   mvn -DskipTests package
   ```

6. 通过 IDE 启动所需业务服务和网关。网关配置端口为 `6085`，实际端口以运行配置为准。
7. 按 [前端说明](vue3/README.md) 安装依赖并启动开发服务器。

需要的数据库配置和中间件服务未就绪时，上述构建命令不代表系统已能完整启动。真实支付、消息链路和服务间调用需要在配置完成后分别验证。

## 日期与 ID 配置

示例数据使用 2026 年日期，演出描述中的星期应与对应日期保持一致。示例数据属于静态数据，演示时应按实际业务日期准备可售场次。

UID 生成器的默认起始日期与 XML 示例配置统一为 `2026-05-20`，起始秒数由同一日期解析方法计算。已有数据库中的 ID 不会随 SQL 日期修改而重新生成。已有运行环境变更起始日期前，应确认历史 ID、解析方式和唯一性要求，避免在同一 ID 空间内直接切换。

## 来源与许可

本项目基于开源大麦项目进行二次开发，上游项目资料见 [JavaUp 大麦项目介绍](https://www.javaup.chat/pages/83cf22/)。UID 组件包含百度 UID Generator 代码，验证码组件包含 anji-plus 代码；相应版权和许可证声明保留在源文件中。

本仓库包含 [Apache License 2.0](LICENSE)。项目功能、第三方基础代码与个人新增工作应按实际提交和验证结果区分，性能结论以可复现的测试结果为准。