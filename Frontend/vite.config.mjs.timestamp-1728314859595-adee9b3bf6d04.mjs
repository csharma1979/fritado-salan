// vite.config.mjs
import { defineConfig, loadEnv } from "file:///F:/Fritado%20-%20WEBSITE/Portal-platform/Frontend/node_modules/vite/dist/node/index.js";
import react from "file:///F:/Fritado%20-%20WEBSITE/Portal-platform/Frontend/node_modules/@vitejs/plugin-react/dist/index.mjs";
import path from "node:path";
import autoprefixer from "file:///F:/Fritado%20-%20WEBSITE/Portal-platform/Frontend/node_modules/autoprefixer/lib/autoprefixer.js";
var __vite_injected_original_dirname = "F:\\Fritado - WEBSITE\\Portal-platform\\Frontend";
var vite_config_default = defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  process.env = { ...process.env, ...env };
  return {
    base: "./",
    build: {
      outDir: "build"
    },
    css: {
      postcss: {
        plugins: [
          autoprefixer({})
        ]
      }
    },
    define: {
      // vitejs does not support process.env so we have to redefine it
      "process.env": process.env
    },
    esbuild: {
      loader: "jsx",
      include: /src\/.*\.jsx?$/,
      exclude: []
    },
    optimizeDeps: {
      force: true,
      esbuildOptions: {
        loader: {
          ".js": "jsx"
        }
      }
    },
    resolve: {
      alias: [
        {
          find: "src/",
          replacement: `${path.resolve(__vite_injected_original_dirname, "src")}/`
        }
      ],
      extensions: [".mjs", ".js", ".ts", ".jsx", ".tsx", ".json", ".scss"]
    },
    server: {
      host: "0.0.0.0",
      port: 30001,
      proxy: {
        "/api": {
          target: process.env.REACT_APP_BASE_URL,
          //https://server.fritado.com //http://localhost:4000
          changeOrigin: true
        }
      }
    },
    plugins: [react()]
  };
});
export {
  vite_config_default as default
};
