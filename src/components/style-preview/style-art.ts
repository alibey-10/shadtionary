import type { Art } from "./style-parts";

const files = import.meta.glob<Art>("./styles/*/art.tsx", {
	eager: true,
	import: "art",
});

/** What each style draws, by slug. A style that is missing here is only CSS. */
export const STYLE_ART: Record<string, Art> = Object.fromEntries(
	Object.entries(files).map(([file, art]) => [file.split("/")[2], art]),
);
