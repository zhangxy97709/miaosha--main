# Damai Ticketing Frontend

Vue 3 frontend built with Vite, Element Plus and Pinia. See the [project README](../README.md) for backend setup, project origins and licensing.

## Development

Run from this directory:

```shell
npm install
npm run dev
```

Check the proxy settings in `vite.config.js` and `.env.development`. Set `VITE_APP_URL` to the running backend gateway. Its configured default port is 6085; use the address of your actual environment. Use local development values for secrets.

## Build and preview

```shell
npm run build
npm run preview
```

Build output is written to `dist`. Configure an API reverse proxy for production hosting. The preview server is for inspecting the build locally. Dependency versions and scripts are defined in `package.json`.