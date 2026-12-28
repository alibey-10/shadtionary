import { Link } from "@tanstack/react-router";
import type * as React from "react";
import { Arrow } from "@/components/arrow";
import { ExamplesLink } from "@/components/examples-link";
import { PromptButton } from "@/components/prompt-button";
import { Synonyms } from "@/components/synonyms";
import comparisons from "@/contstants/comparisons.json";
import { inSentence, promptFor, titleOf, type Word } from "@/lib/words";

export function WordHeader({
	word,
	def = word.def,
	corner,
	live = false,
	focusableTitle = false,
	back,
	onBack,
}: {
	word: Word;
	def?: React.ReactNode;
	corner?: React.ReactNode;
	live?: boolean;
	focusableTitle?: boolean;
	back?: string;
	onBack?: () => void;
}) {
	return (
		<div className="entry">
			{back && onBack ? (
				<button type="button" className="textbtn entry-back" onClick={onBack}>
					<Arrow />
					{back}
				</button>
			) : null}
			<div className="entry-info" key={word.slug}>
				<h1 tabIndex={focusableTitle ? -1 : undefined}>{word.title}</h1>
				<p className="def">{def}</p>
			</div>
			<div className="entry-actions">
				<div className="entry-tools">
					<PromptButton key={word.slug} text={promptFor(word)} />
					<ExamplesLink slug={word.slug} />
				</div>
				{corner}
			</div>
			{live ? (
				<p className="sr-only" aria-live="polite">
					{word.title}
				</p>
			) : null}
		</div>
	);
}

/** What else it is called, and what it is easily confused with. */
export function WordNames({ word }: { word: Word }) {
	const compare = comparisons.filter((c) => c.entries.includes(word.slug));
	const others = (entries: string[]) =>
		entries.filter((slug) => slug !== word.slug);
	if (!word.aka.length && !compare.length) return null;
	return (
		<div className="entry-names" key={word.slug}>
			<Synonyms items={word.aka} />
			{compare.map((c) => (
				<Link
					key={c.slug}
					to="/comparison/$slug"
					params={{ slug: c.slug }}
					className="entry-compare"
				>
					<span className="sr-only">
						How it differs from{" "}
						{others(c.entries)
							.map((slug) => inSentence(titleOf(slug)))
							.join(" or ")}
					</span>
					<span aria-hidden="true">
						Compare with {others(c.entries).map(titleOf).join(" or ")}
					</span>
				</Link>
			))}
		</div>
	);
}
