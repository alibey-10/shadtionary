import { cloudflare } from "@cloudflare/vite-plugin";
import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact, { reactCompilerPreset } from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const config = defineConfig({
	resolve: { tsconfigPaths: true },
	optimizeDeps: {
		include: ["streamdown"],
	},
	environments: {
		ssr: {
			optimizeDeps: {
				// Vite finds these by scanning the source. If the scan fails, such as
				// on conflict markers during a rebase, it finds them while a page
				// renders and swaps React halfway: "Cannot read properties of null
				// (reading 'useContext')". Named here, they are ready from the start.
				include: [
					"@hugeicons/core-free-icons",
					"@hugeicons/react",
					"@tanstack/react-devtools",
					"@tanstack/react-hotkeys",
					"cnfast",
					"zod",
				],
			},
		},
	},
	plugins: [
		devtools(),
		cloudflare({ viteEnvironment: { name: "ssr" } }),
		tailwindcss(),
		tanstackStart(),
		viteReact(),
		babel({ presets: [reactCompilerPreset()] }),
	],
});

export default config;
