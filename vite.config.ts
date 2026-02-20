import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";
import { visualizer } from "rollup-plugin-visualizer";

export default defineConfig({
  plugins: [
    react({
      jsxRuntime: "automatic",
    }),
    runtimeErrorOverlay(),
    visualizer({ open: true }), // bundle analyzer
  ],

  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets"),
    },
  },

  root: path.resolve(import.meta.dirname, "client"),

  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,

    // Production optimizations
    minify: "esbuild",
    cssMinify: true,
    sourcemap: false,

    assetsInlineLimit: 4096,
    chunkSizeWarningLimit: 1000,

    rollupOptions: {
      output: {
        // ENABLE CODE SPLITTING
        manualChunks(id) {
          if (id.includes("node_modules")) {
            return "vendor";
          }
        },

        chunkFileNames: "assets/js/[name]-[hash].js",
        entryFileNames: "assets/js/[name]-[hash].js",
        assetFileNames: "assets/[ext]/[name]-[hash].[ext]",
      },
    },
  },

  optimizeDeps: {
    include: [
      "react",
      "react-dom",
      "react/jsx-runtime",
      "wouter",
      "react-redux",
      "@tanstack/react-query",
      "react-hook-form",
      "@radix-ui/react-dialog",
      "@radix-ui/react-dropdown-menu",
      "@radix-ui/react-toast",
    ],
    esbuildOptions: {
      define: {
        global: "globalThis",
      },
    },
  },
});
