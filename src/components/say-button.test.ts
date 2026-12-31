import { readdirSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { styles } from "@/contstants/styles.json";

it("can say the name of every style, and nothing else", () => {
	// If one is missing: `bun run generate` in scripts/pronounce.
	const clips = readdirSync(join(process.cwd(), "public/say/styles"));
	expect(clips.sort()).toEqual(styles.map(({ slug }) => `${slug}.mp3`).sort());
});
