import { WordPicture } from "@/components/plate/word-picture";
import { Synonyms } from "@/components/synonyms";
import { type SearchKind, searchIndex } from "@/lib/search";

/** A picture and one line about a word, next to the search results. */
export default function SearchPreview({
	kind,
	slug,
}: {
	kind: SearchKind;
	slug: string;
}) {
	const item = searchIndex.find((i) => i.kind === kind && i.slug === slug);
	if (!item) return null;
	return (
		<>
			<WordPicture kind={kind} slug={slug} />
			<div className="finder-about">
				<b>{item.title}</b>
				<Synonyms
					items={item.aliases}
					variant="chips"
					label={false}
					max={4}
					className="finder-preview-aka"
				/>
				<p className="finder-preview-desc">{item.body[0]}</p>
			</div>
		</>
	);
}
