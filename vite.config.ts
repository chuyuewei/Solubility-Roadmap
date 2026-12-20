import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],

  resolve: {
    alias: {
      "@": fileURLToPath(
        new URL("./src", import.meta.url),
      ),
    },
  },

  server: {
    host: "0.0.0.0",
    // Arena preview uses a generated *.e2b.app subdomain; keep the allowlist scoped.
    allowedHosts: [".e2b.app"],
  },

  preview: {
    host: "0.0.0.0",
    allowedHosts: [".e2b.app"],
  },

  build: {
    sourcemap: false,
    target: "es2022",
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return;
          if (id.includes("@xyflow") || id.includes("d3-")) return "roadmap-canvas";
          if (id.includes("@radix-ui")) return "radix-ui";
          if (id.includes("lucide-react")) return "icons";
          if (id.includes("react-dom") || id.includes("scheduler") || id.includes("/react/")) return "react-vendor";
        },
      },
    },
  },
});
