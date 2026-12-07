import * as NodePath from "node:path";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

// Astro loads env with an empty prefix, and under `vp run` Vite+'s loadEnv then reports every
// variable to the task cache. Any env difference (TERM, VP_RAW_SUBCOMMAND, an agent's session
// vars) would rerun `astro check`. Without the runner client, loadEnv reads process.env directly;
// file tracking does not use this client.
delete process.env.VP_RUN_NODE_CLIENT_PATH;

const marketingRoot = NodePath.resolve(import.meta.dirname);
const webSrcRoot = NodePath.resolve(marketingRoot, "../web/src");
const nm = NodePath.resolve(marketingRoot, "node_modules");

export default defineConfig({
  site: "https://kodocode.app",
  trailingSlash: "never",
  server: {
    port: Number(process.env.PORT ?? 4173),
  },
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      dedupe: ["react", "react-dom", "effect"],
      alias: [
        {
          find: "~/lib/utils",
          replacement: NodePath.resolve(marketingRoot, "src/lib/webUtilsShim.ts"),
        },
        {
          find: /^\.\.\/branding$/,
          replacement: NodePath.resolve(marketingRoot, "src/lib/webBrandingShim.ts"),
        },
        {
          find: "~",
          replacement: webSrcRoot,
        },
        {
          find: /^@t3tools\/contracts$/,
          replacement: NodePath.resolve(marketingRoot, "../../packages/contracts/src/index.ts"),
        },
        {
          find: /^@t3tools\/shared\/(.*)$/,
          replacement: NodePath.resolve(marketingRoot, "../../packages/shared/src/$1.ts"),
        },
        { find: "lucide-react", replacement: NodePath.resolve(nm, "lucide-react") },
        { find: "@base-ui/react", replacement: NodePath.resolve(nm, "@base-ui/react") },
        {
          find: "class-variance-authority",
          replacement: NodePath.resolve(nm, "class-variance-authority"),
        },
        { find: "tailwind-merge", replacement: NodePath.resolve(nm, "tailwind-merge") },
      ],
    },
    server: {
      fs: {
        allow: [NodePath.resolve(marketingRoot, "../..")],
      },
    },
  },
});
