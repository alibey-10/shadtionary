import * as React from "react";
import { Cut, CutSource } from "@/components/entry/cut";
import comparisons from "@/contstants/comparisons.json";
import type { SearchKind } from "@/lib/search";
import { MotionPreview } from "./motion-preview";
import "./word-picture.css";

/**
 * What a word looks like: a component cut out of its labelled page, or a
 * moving style or transition. Decorative, so always put the word next to it.
 */
export function WordPicture({
	kind,
	slug,
}: {
	kind: SearchKind;
	slug: string;
}) {
	const wanted =
		kind === "component"
			? [slug]
			: kind === "comparison"
				? (comparisons.find((c) => c.slug === slug)?.entries ?? [])
				: [];
	// Pages that were needed once stay, so going back to a word is instant.
	const [slugs, setSlugs] = React.useState(wanted);
	const missing = wanted.filter((word) => !slugs.includes(word));
	if (missing.length) setSlugs([...slugs, ...missing]);

	return (
		<CutSource className="wpic" slugs={slugs}>
			{kind === "style" || kind === "transition" ? (
				<MotionPreview
					kind={kind === "style" ? "styles" : "transitions"}
					slug={slug}
				/>
			) : (
				wanted.map((word) => <Cut key={word} slug={word} least={0.45} />)
			)}
		</CutSource>
	);
}
