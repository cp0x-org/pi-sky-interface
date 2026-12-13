import { readFileSync } from 'node:fs';
import { defineConfig, loadEnv, type Connect } from 'vite';
import react from '@vitejs/plugin-react';
import tsconfigPaths from 'vite-tsconfig-paths';
import svgr from 'vite-plugin-svgr';

function safeResources({ middlewares }: { middlewares: Connect.Server }) {
  middlewares.use((req, res, next) => {
    if (/^\/(manifest\.json|favicon\.png)(?:\?|$)/.test(req.url ?? '')) res.setHeader('Access-Control-Allow-Origin', '*');
    next();
  });
}

export default defineConfig(({ mode }) => {
  // depending on your application, base can also be "/"
  const env = loadEnv(mode, process.cwd(), '');
  // const API_URL = `${env.VITE_APP_BASE_NAME}`;
  const API_URL = '/';
  const PORT = 3000;

  return {
    server: {
      // this ensures that the browser opens upon server start
      open: true,
      // this sets a default port to 3000
      port: PORT,
      host: true
    },
    build: {
      chunkSizeWarningLimit: 1600
    },
    preview: {
      open: true,
      host: true
    },
    define: {
      global: 'window'
    },
    resolve: {
      alias: {
        // { find: '', replacement: path.resolve(__dirname, 'src') },
        // {
        //   find: /^~(.+)/,
        //   replacement: path.join(process.cwd(), 'node_modules/$1')
        // },
        // {
        //   find: /^src(.+)/,
        //   replacement: path.join(process.cwd(), 'src/$1')
        // }
        // {
        //   find: 'assets',
        //   replacement: path.join(process.cwd(), 'src/assets')
        // },
        '@tabler/icons-react': '@tabler/icons-react/dist/esm/icons/index.mjs'
      }
    },
    base: API_URL,
    plugins: [
      react(),
      {
        name: 'safe-app-resources',
        configureServer: safeResources,
        configurePreviewServer: safeResources,
        generateBundle() {
          this.emitFile({ type: 'asset', fileName: 'favicon.png', source: readFileSync('favicon.png') });
        }
      },
      tsconfigPaths(),
      svgr({
        svgrOptions: {
          icon: true,
          exportType: 'named',
        },
        include: '**/*.svg',
      })
    ]
  };
});
