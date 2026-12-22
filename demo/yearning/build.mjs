// Bundles Yearning's own screen components for the browser. Point YEARNING at
// the app's repo if it isn't next to this one.
import { build } from "esbuild";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = process.env.YEARNING ?? path.resolve(here, "../../../yearning");
const mobile = path.join(repo, "apps/mobile");
const feature = path.join(mobile, "src/features/yearning");
const fromApp = createRequire(path.join(mobile, "package.json"));
const shim = (name) => path.join(here, "shims", name);

const swaps = {
  "react-native": shim("react-native.jsx"),
  "react-native-reanimated": shim("reanimated.jsx"),
  "react-native-gesture-handler": shim("gesture-handler.jsx"),
  "react-native-gesture-handler/ReanimatedSwipeable": shim("swipeable.jsx"),
  "react-native-svg": shim("svg.jsx"),
  "@react-native-vector-icons/ionicons": shim("ionicons.jsx"),
  "@react-native-vector-icons/lucide": shim("lucide.jsx"),
};
for (const name of [
  "react-native-worklets", "react-native-safe-area-context", "react-native-keyboard-controller",
  "expo-router", "expo-image", "expo-image-picker", "convex/react", "@yearning/backend",
  "@/lib/purchases", "@/lib/storage", "@/components/icon", "../ocr", "../chat-timing",
]) swaps[name] = shim("app.jsx");

await build({
  entryPoints: [path.join(here, "app.jsx")],
  outfile: path.join(here, "dist/app.js"),
  bundle: true,
  jsx: "automatic",
  loader: { ".js": "jsx" },
  define: { "process.env.NODE_ENV": '"production"', __DEV__: "false", global: "window" },
  nodePaths: [path.join(mobile, "node_modules")],
  logLevel: "warning",
  plugins: [{
    name: "yearning",
    setup(b) {
      b.onResolve({ filter: /.*/ }, (args) => {
        // The app's store holds more than one React; everything must share one.
        if (/^react(-dom)?(\/|$)/.test(args.path)) return { path: fromApp.resolve(args.path) };
        if (swaps[args.path]) return { path: swaps[args.path] };
        if (args.path.startsWith("@app/")) {
          const base = path.join(feature, args.path.slice(5));
          return { path: [".tsx", ".ts"].map((e) => base + e).find((f) => fs.existsSync(f)) };
        }
      });
    },
  }],
});

for (const font of ["ionicons/fonts/Ionicons.ttf", "lucide/fonts/Lucide.ttf"]) {
  fs.copyFileSync(path.join(mobile, "node_modules/@react-native-vector-icons", font), path.join(here, "dist", path.basename(font)));
}
fs.copyFileSync(path.join(here, "index.html"), path.join(here, "dist/index.html"));
console.log("built from", feature);
