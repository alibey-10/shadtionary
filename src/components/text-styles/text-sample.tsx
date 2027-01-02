import { LiveTextSample } from "@/components/text-styles/text-sample-live";
import type { TextChange } from "@/components/text-styles/use-card-motion";

/** The drawings, by slug. Made by scripts/text-styles/generate.mjs. */
const drawings = import.meta.glob<string>("./samples/*.svg", {
	query: "?raw",
	import: "default",
	eager: true,
});

/**
 * The drawing with its ids renamed, for a second one on the same page. With the
 * same ids, both would take their gradients and masks from whichever is first.
 */
export const withOwnIds = (svg: string, slug: string) =>
	svg.replaceAll(`id="${slug}-`, `id="big-${slug}-`).replaceAll(
		// url(#…) and href="#…"
		`#${slug}-`,
		`#big-${slug}-`,
	);

/**
 * One word in a text style, in the colors of text-gallery.css. Renders the
 * pre-baked SVG specimen when no custom text is provided, or a live adaptive
 * SVG when the user types their own text. Hidden from screen readers, as the
 * name and description next to it say what it shows.
 */
export function TextSample({
	slug,
	big,
	text,
	change,
}: {
	slug: string;
	big?: boolean;
	text?: string;
	change?: TextChange | null;
}) {
	if (text) {
		return (
			<span className="tsample" aria-hidden="true">
				<LiveTextSample
					slug={slug}
					text={text}
					big={big}
					change={big ? null : change}
				/>
			</span>
		);
	}
	const svg = drawings[`./samples/${slug}.svg`];
	return (
		// A span, as it also stands in a button.
		<span
			className="tsample"
			aria-hidden="true"
			// biome-ignore lint/security/noDangerouslySetInnerHtml: our own drawings
			dangerouslySetInnerHTML={{ __html: big ? withOwnIds(svg, slug) : svg }}
		/>
	);
}
