import { Link } from "@tanstack/react-router";
import * as React from "react";
import { Arrow } from "@/components/arrow";
import { ComparisonSky } from "@/components/comparison-sky";
import { Crumbs } from "@/components/crumbs";
import { Synonyms } from "@/components/synonyms";
import comparisons from "@/contstants/comparisons.json";
import { urls } from "@/contstants/urls";
import type { Article, Block, Section as Part } from "@/lib/content.parse";
import { akaOf, inSentence, titleOf } from "@/lib/words";
import {
	type Comparison,
	categories,
	categoryOf,
	isWide,
	moreLike,
	subjectsOf,
} from "./comparisons";
import { Cut, CutSource } from "./cut";
import { Blocks, Inline } from "./prose";
import "@/components/lifted.css";
import "@/components/lifted-card.css";
import "@/components/motion-gallery.css";
import "./entry.css";
import "./comparison.css";

/** "Drawer vs Sheet", with the names carrying the weight. */
function Versus({ title }: { title: string }) {
	return title.split(/\s+vs\.?\s+/i).map((name, i) => (
		// biome-ignore lint/suspicious/noArrayIndexKey: a title never reorders
		<React.Fragment key={i}>
			{i ? <i className="cmp-vs"> vs </i> : null}
			{name}
		</React.Fragment>
	));
}

/**
 * One comparison in a list: its pictures in one frame, its name, and a line for
 * each thing it compares. The pictures are next to each other, or under each
 * other if one of them is wide. Every wide one is marked, as it needs less
 * height.
 */
function ComparisonCard({
	comparison,
	lines = true,
}: {
	comparison: Comparison;
	lines?: boolean;
}) {
	const { slug, title, entries } = comparison;
	return (
		<li
			className="lcard lifted cmp-card"
			data-of={entries.length}
			data-lines={lines}
		>
			<div
				className="lcard-shot cmp-frame"
				data-layout={entries.some(isWide) ? "rows" : "columns"}
			>
				{entries.map((entry) => (
					<Cut
						key={entry}
						slug={entry}
						whole
						most={1.6}
						className={isWide(entry) ? "cmp-wide" : ""}
					/>
				))}
			</div>
			<h3 className="lcard-name">
				<Link to="/comparison/$slug" params={{ slug }}>
					<Versus title={title} />
				</Link>
			</h3>
			{lines ? (
				<dl className="cmp-lines">
					{subjectsOf(comparison).map(({ slug: entry, name, line }) => (
						<div key={entry}>
							<dt>{name}</dt>
							<dd>{line}</dd>
						</div>
					))}
				</dl>
			) : null}
		</li>
	);
}

export function ComparisonIndex() {
	return (
		<CutSource className="gal" slugs={comparisons.flatMap((c) => c.entries)}>
			<header className="ghead">
				<ComparisonSky />
				<h1>UI components people mix up</h1>
				<p>
					Drawer or sheet? Tooltip or popover? See what sets them apart, and
					call each one by its right name.
				</p>
			</header>
			{categories.map(({ id, name, note }) => (
				<section key={id} id={id} className="ggroup">
					<div className="gname">
						<h2>{name}</h2>
						<p>{note}</p>
					</div>
					<ul className="cmp-all">
						{comparisons
							.filter(({ category }) => category === id)
							.map((comparison) => (
								<ComparisonCard key={comparison.slug} comparison={comparison} />
							))}
					</ul>
				</section>
			))}
		</CutSource>
	);
}

/**
 * The first sentence says what the difference is, so it goes under the title.
 * What follows it is background, for further down.
 */
function splitIntro([first, ...others]: Block[]) {
	if (first?.kind !== "p")
		return { lead: "", background: first ? [first, ...others] : [] };
	const lead = /^.+?[.!?](?=\s|$)/s.exec(first.md)?.[0] ?? first.md;
	const rest = first.md.slice(lead.length).trim();
	return {
		lead,
		background: rest ? [{ ...first, md: rest }, ...others] : others,
	};
}

/**
 * Part of the article, its heading above it: what is compared has columns of its
 * own, in line with the cards at the top.
 */
function Stacked({
	title,
	children,
}: {
	title: string;
	children: React.ReactNode;
}) {
	return (
		<section className="cmp-section">
			<h2 className="ent-title">{title}</h2>
			{children}
		</section>
	);
}

export function ComparisonPage({
	comparison,
	article,
}: {
	comparison: Comparison;
	article: Article;
}) {
	const subjects = subjectsOf(comparison);
	/** Which of the compared things a section is about, going by its heading. */
	const about = (section: Part) =>
		subjects.find(({ slug, name }) =>
			[name, titleOf(slug)].some((n) =>
				section.title.toLowerCase().endsWith(` ${n.toLowerCase()}`),
			),
		);
	const perSubject = article.sections.filter(about);
	const at = comparisons.findIndex((c) => c.slug === comparison.slug);
	const previous = comparisons[at - 1];
	const next = comparisons[at + 1];
	const more = moreLike(comparison);
	const { lead, background } = splitIntro(article.intro);

	return (
		<CutSource
			key={comparison.slug}
			className="ent cmp"
			slugs={[...comparison.entries, ...more.flatMap((c) => c.entries)]}
		>
			<div
				className="cmp-body"
				data-cols={subjects.length}
				style={{ "--cmp-cols": subjects.length } as React.CSSProperties}
			>
				<div className="cmp-top ent-wrap">
					<header className="cmp-id">
						<Crumbs
							to="/comparison"
							title="Comparisons"
							category={categoryOf(comparison)}
						/>
						<h1>
							<Versus title={comparison.title} />
						</h1>
						<p>
							<Inline md={lead} />
						</p>
					</header>
					<ul className="cmp-subjects">
						{subjects.map(({ slug, name, line }) => (
							<li key={slug} className="lcard lifted">
								<div className="lcard-shot">
									<Cut slug={slug} whole most={2} />
								</div>
								<h2 className="lcard-name">
									<Link to="/content/$slug" params={{ slug }}>
										{name}
									</Link>
								</h2>
								<p className="cmp-parts" aria-hidden="true">
									<span>See its parts</span>
									<Arrow />
								</p>
								<p className="cmp-line">{line}</p>
								<div className="cmp-aka">
									<Synonyms items={akaOf(slug)} />
								</div>
							</li>
						))}
					</ul>
				</div>

				<article className="ent-wrap">
					{article.sections
						.filter((section) => !about(section))
						.map((section) => (
							<Stacked key={section.title} title={section.title}>
								<Blocks blocks={section.blocks} />
							</Stacked>
						))}
					{perSubject.length ? (
						<Stacked title="When to use each">
							<div className="cmp-uses">
								{perSubject.map((section) => (
									<section key={section.title} className="cmp-use">
										<h3>
											{section.title.startsWith("Common use cases for ")
												? `Use ${inSentence(about(section)?.name ?? "")} for`
												: section.title}
										</h3>
										<Blocks blocks={section.blocks} />
									</section>
								))}
							</div>
						</Stacked>
					) : null}
					{background.length ? (
						<Stacked title="Good to know">
							<div className="cmp-know">
								<Blocks blocks={background} />
							</div>
						</Stacked>
					) : null}
					<section className="cmp-more">
						<h2 className="ent-title">More comparisons</h2>
						<Link to="/comparison" className="ent-link">
							See all {comparisons.length}
						</Link>
						<ul>
							{more.map((other) => (
								<ComparisonCard
									key={other.slug}
									comparison={other}
									lines={false}
								/>
							))}
						</ul>
					</section>
				</article>

				<nav className="ent-turn ent-wrap" aria-label="Next comparisons">
					{previous ? (
						<Link
							to="/comparison/$slug"
							params={{ slug: previous.slug }}
							rel="prev"
							state={{ turn: "back" }}
						>
							<span className="ent-aside">Previous comparison</span>
							<b className="ent-word">{previous.title}</b>
						</Link>
					) : (
						<i />
					)}
					{next ? (
						<Link
							to="/comparison/$slug"
							params={{ slug: next.slug }}
							rel="next"
						>
							<span className="ent-aside">Next comparison</span>
							<b className="ent-word">{next.title}</b>
						</Link>
					) : null}
				</nav>
				<p className="ent-edit ent-wrap">
					Something wrong or missing?{" "}
					<a
						href={urls.comparisonEdit(comparison.slug)}
						className="ent-link"
						target="_blank"
						rel="noopener noreferrer"
					>
						Edit on GitHub
					</a>
				</p>
			</div>
		</CutSource>
	);
}
