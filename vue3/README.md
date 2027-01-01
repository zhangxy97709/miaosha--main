# 大麦订票系统前端

使用 Vue 3、Vite、Element Plus 和 Pinia，提供订票系统的前端页面。项目结构和来源见[主项目说明](../README.md)。

## 开发

在本目录执行：

```shell
npm install
npm run dev
```

开发前检查 `vite.config.js` 与 `.env.development` 中的接口代理设置，将 `VITE_APP_URL` 指向实际运行的网关。后端网关默认端口为 6085，实际地址以部署环境为准。环境配置中的密钥应使用本地开发值。

## 构建与预览

```shell
npm run build
npm run preview
```

构建产物位于 `dist`。生产部署需为 API 配置对应的反向代理，预览服务仅用于检查构建产物。依赖版本与脚本以 `package.json` 为准。