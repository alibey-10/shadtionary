import { Link } from "@tanstack/react-router";
import * as React from "react";
import { Arrow } from "@/components/arrow";
import { Synonyms } from "@/components/synonyms";
import comparisons from "@/contstants/comparisons.json";
import { urls } from "@/contstants/urls";
import type { Article, Section as Part } from "@/lib/content.parse";
import { akaOf, inSentence, titleOf } from "@/lib/words";
import { type Comparison, isWide, subjectsOf } from "./comparisons";
import { Cut, CutSource } from "./cut";
import { Blocks } from "./prose";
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
 * Pictures of what is compared: next to each other, or under each other if one
 * of them is wide. Every wide one is marked, as it needs less height.
 */
const layoutOf = (comparison: Comparison) =>
	comparison.entries.some(isWide) ? "rows" : "columns";

function Picture({ slug }: { slug: string }) {
	return (
		<Cut slug={slug} most={2} className={isWide(slug) ? "cmp-wide" : ""} />
	);
}

export function ComparisonIndex() {
	return (
		<CutSource className="ent" slugs={comparisons.flatMap((c) => c.entries)}>
			<header className="ent-head ent-wrap cmp-head">
				<h1>UI component comparisons</h1>
				<p className="ent-def">
					These look alike but do different jobs. See them side by side, then
					ask for the one you mean.
				</p>
			</header>
			<ul className="cmp-all ent-wrap">
				{comparisons.map((comparison) => (
					<li key={comparison.slug}>
						<Link to="/comparison/$slug" params={{ slug: comparison.slug }}>
							<div className="cmp-frame" data-layout={layoutOf(comparison)}>
								{comparison.entries.map((slug) => (
									<Picture key={slug} slug={slug} />
								))}
							</div>
							<h2 className="cmp-name">
								<Versus title={comparison.title} />
							</h2>
							<p>
								{subjectsOf(comparison).map(({ slug, name, line }) => {
									const aka = akaOf(slug);
									return (
										<span key={slug} className="cmp-line">
											<b>{name}</b>
											{aka.length ? (
												<span className="cmp-inline-aka">
													{" "}
													({aka.slice(0, 2).join(", ")})
												</span>
											) : null}
											: {line}
										</span>
									);
								})}
							</p>
						</Link>
					</li>
				))}
			</ul>
		</CutSource>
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
	const next = comparisons[(at + 1) % comparisons.length];

	return (
		<CutSource
			key={comparison.slug}
			className="ent cmp-page"
			slugs={comparison.entries}
		>
			<div
				className="cmp-body"
				data-cols={subjects.length}
				style={{ "--cmp-cols": subjects.length } as React.CSSProperties}
			>
				<header className="cmp-page-head ent-wrap">
					<div className="ent-crumb">
						<Link to="/comparison" className="ent-back">
							<Arrow flip />
							All comparisons
						</Link>
					</div>
					<h1>
						<Versus title={comparison.title} />
					</h1>
					<div className="cmp-intro">
						<Blocks blocks={article.intro} />
					</div>
				</header>

				<section className="ent-wrap cmp-section cmp-visual">
					<ul className="cmp-names">
						{subjects.map(({ slug, name, line }) => {
							const aka = akaOf(slug);
							return (
								<li key={slug}>
									<Cut slug={slug} most={2} />
									<h2 className="cmp-name">{name}</h2>
									<div className="cmp-aka-slot">
										<Synonyms items={aka} variant="chips" className="cmp-aka" />
									</div>
									<p className="cmp-line">{line}</p>
									<div className="cmp-card-foot">
										<Link
											to="/content/$slug"
											params={{ slug }}
											className="ent-btn"
										>
											See its parts
											<span className="sr-only">: {name}</span>
										</Link>
									</div>
								</li>
							);
						})}
					</ul>
				</section>

				<article className="ent-wrap cmp-article">
					{article.sections
						.filter((section) => !about(section))
						.map((section) => (
							<section key={section.title} className="cmp-section">
								<h2 className="cmp-section-title">{section.title}</h2>
								<div className="cmp-section-body">
									<Blocks blocks={section.blocks} />
								</div>
							</section>
						))}
					{perSubject.length ? (
						<section className="cmp-section">
							<h2 className="cmp-section-title">When to use each</h2>
							<div className="cmp-uses">
								{perSubject.map((section) => {
									const name = about(section)?.name ?? "";
									return (
										<section key={section.title} className="cmp-use-col">
											<h3 className="cmp-use-title">
												{section.title.startsWith("Common use cases for ")
													? `Use ${inSentence(name)} for`
													: section.title}
											</h3>
											<Blocks blocks={section.blocks} />
										</section>
									);
								})}
							</div>
						</section>
					) : null}
				</article>

				{next && next !== comparison ? (
					<nav className="ent-turn ent-wrap" aria-label="More comparisons">
						<Link to="/comparison">
							<span className="ent-aside">Back to</span>
							<b className="ent-word">All comparisons</b>
						</Link>
						<Link to="/comparison/$slug" params={{ slug: next.slug }}>
							<span className="ent-aside">Next comparison</span>
							<b className="ent-word">{next.title}</b>
						</Link>
					</nav>
				) : null}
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
