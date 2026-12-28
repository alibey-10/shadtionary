import { Link } from "@tanstack/react-router";
import { Arrow } from "@/components/arrow";
import { ExamplesLink } from "@/components/examples-link";
import { PlateStage } from "@/components/plate/plate-stage";
import { namesOn, sceneFor } from "@/components/plate/scenes";
import { PromptButton } from "@/components/prompt-button";
import { Synonyms } from "@/components/synonyms";
import entries from "@/contstants/data.json";
import { urls } from "@/contstants/urls";
import type { EntryArticle } from "@/lib/content.parse";
import {
	akaOf,
	partFor,
	plainName,
	promptFor,
	titleOf,
	toWord,
	type WordBody,
} from "@/lib/words";
import { comparisonsWith, subjectsOf } from "./comparisons";
import { Cut, CutSource } from "./cut";
import { Inline, Rows, Section } from "./prose";
import "./entry.css";

type Entry = (typeof entries)[number];

const byTitle = [...entries].sort((a, b) => a.title.localeCompare(b.title));

/** Up to six other components from the page this one is drawn on. */
function neighboursOf(slug: string) {
	const scene = sceneFor(slug);
	const all = scene ? namesOn(scene) : [];
	const at = all.indexOf(slug);
	return [...all.slice(at + 1), ...all.slice(0, Math.max(0, at))].slice(0, 6);
}

const moreFromLabel = (name: string) =>
	name.toLowerCase().endsWith(" page")
		? `More from the ${name}`
		: `More from the ${name} page`;

export function EntryPage({
	entry,
	article,
	body,
	drawn,
}: {
	entry: Entry;
	article: EntryArticle;
	body: WordBody;
	/** Names of the parts that the drawing points at. */
	drawn: string[];
}) {
	const { slug } = entry;
	const title = titleOf(slug);
	const scene = sceneFor(slug);
	const word = toWord(body);
	const prompt = promptFor(word);
	const confused = comparisonsWith(slug);
	const others = confused.flatMap((c) => c.entries).filter((s) => s !== slug);
	const near = neighboursOf(slug);
	const at = byTitle.findIndex((e) => e.slug === slug);
	const previous = byTitle[at - 1];
	const next = byTitle[at + 1];

	return (
		<CutSource
			key={slug}
			className="ent"
			slugs={[slug, ...near, ...others]}
			shown={slug}
		>
			<div className="ent-fold">
				<header className="ent-head ent-wrap">
					{scene ? (
						<div className="ent-crumb">
							<Link
								to="/"
								search={{ page: scene.id, at: slug }}
								className="ent-back"
							>
								<Arrow flip />
								Back to {scene.name}
							</Link>
						</div>
					) : null}
					<div className="ent-hero">
						<div className="ent-id">
							<h1>{title}</h1>
							<p className="ent-def">
								<Inline md={article.defMd} />
							</p>
							<Synonyms items={word.aka} className="ent-aka" />
						</div>
						<div className="ent-actions">
							<ExamplesLink slug={slug} />
							<PromptButton key={slug} text={prompt} />
						</div>
					</div>
				</header>
				{scene ? (
					<PlateStage
						locked
						scene={scene}
						open={slug}
						onOpen={() => {}}
						parts={word.parts}
						drawn={drawn}
					/>
				) : null}
			</div>

			<article className="ent-wrap ent-article">
				<Article title={title} article={article} drawn={drawn} />

				<Section title="Other names">
					<OtherNames names={article.names} aka={word.aka} tags={entry.tags} />
				</Section>

				{confused.length ? (
					<Section title="Easily confused with">
						<ul className="ent-confused">
							{confused.map((comparison) => {
								const [other] = comparison.entries.filter((s) => s !== slug);
								return (
									<li key={comparison.slug}>
										<Link
											to="/comparison/$slug"
											params={{ slug: comparison.slug }}
										>
											<Cut slug={other} />
											<span className="ent-about">
												<b>{comparison.title}</b>
												{subjectsOf(comparison).map(
													({ slug: s, name, line }) => (
														<span key={s}>
															{name}: {line}
														</span>
													),
												)}
											</span>
										</Link>
									</li>
								);
							})}
						</ul>
					</Section>
				) : null}

				{near.length ? (
					<Section title={scene ? moreFromLabel(scene.name) : "More"}>
						<ul className="ent-near">
							{near.map((s) => {
								const aka = akaOf(s).slice(0, 2);
								return (
									<li key={s}>
										<Link to="/content/$slug" params={{ slug: s }}>
											<Cut slug={s} most={1} />
											<b className="ent-word">{titleOf(s)}</b>
											{aka.length ? (
												<span className="ent-near-aka">{aka.join(", ")}</span>
											) : null}
										</Link>
									</li>
								);
							})}
						</ul>
					</Section>
				) : null}
			</article>

			<nav className="ent-turn ent-wrap" aria-label="Next words">
				{previous ? (
					<Link to="/content/$slug" params={{ slug: previous.slug }} rel="prev">
						<span className="ent-aside">Previous word</span>
						<b className="ent-word">{titleOf(previous.slug)}</b>
					</Link>
				) : (
					<i />
				)}
				{next ? (
					<Link to="/content/$slug" params={{ slug: next.slug }} rel="next">
						<span className="ent-aside">Next word</span>
						<b className="ent-word">{titleOf(next.slug)}</b>
					</Link>
				) : null}
			</nav>
			<p className="ent-edit ent-wrap">
				Something wrong or missing?{" "}
				<a
					href={urls.contentEdit(slug)}
					className="ent-link"
					target="_blank"
					rel="noopener noreferrer"
				>
					Edit on GitHub
				</a>
			</p>
		</CutSource>
	);
}

function Article({
	title,
	article,
	drawn,
}: {
	title: string;
	article: EntryArticle;
	drawn: string[];
}) {
	// The drawing names the others, and says what they do.
	const named = new Set(drawn.map((name) => partFor(article.parts, name)));
	const rest = article.parts.filter((part) => !named.has(part));
	// Then the line above the list of uses would only repeat it.
	const saysWhen = article.purposeMd.some((md) =>
		/^(Use (it|one|them) (when|for|to|if)|The pattern is) /.test(md),
	);

	return (
		<>
			{rest.length ? (
				<Section title="Other parts">
					<Rows
						rows={rest.map(({ name, role }) => ({
							termMd: plainName(name, title),
							textMd: role,
						}))}
					/>
					{article.partNotes.map((md) => (
						<p key={md}>
							<Inline md={md} />
						</p>
					))}
				</Section>
			) : null}

			<Section title="When to use it">
				{article.purposeMd.map((md) => (
					<p key={md} className="ent-lead">
						<Inline md={md} />
					</p>
				))}
				{saysWhen ? null : (
					<p>
						<Inline md={article.useWhenMd} />
					</p>
				)}
				<Rows rows={article.uses} />
			</Section>

			{article.instead.length || article.insteadNotes.length ? (
				<Section title="When to use something else">
					{article.instead.length ? <Rows rows={article.instead} /> : null}
					{article.insteadNotes.length ? (
						<p>
							<Inline md={article.insteadNotes.join(" ")} />
						</p>
					) : null}
				</Section>
			) : null}

			{article.goodToKnow.length ? (
				<Section title="Good to know">
					<ul className="ent-list">
						{article.goodToKnow.map((md) => (
							<li key={md}>
								<Inline md={md} />
							</li>
						))}
					</ul>
				</Section>
			) : null}
		</>
	);
}

function OtherNames({
	names,
	aka,
	tags,
}: {
	names: EntryArticle["names"];
	aka: string[];
	tags: string[];
}) {
	const noted = names.filter((n) => n.textMd);
	const same = names.filter((n) => !n.textMd).map((n) => n.termMd);
	for (const name of aka)
		if (!names.some((n) => n.termMd.toLowerCase() === name.toLowerCase()))
			same.push(name.charAt(0).toUpperCase() + name.slice(1));
	return (
		<Rows
			rows={[
				...noted,
				...(same.length
					? [
							{
								termMd: same.join(", "),
								textMd: noted.length
									? same.length > 1
										? "Other words for the same thing"
										: "Another word for the same thing"
									: same.length > 1
										? "Different words for the same thing"
										: "Another word for the same thing",
							},
						]
					: []),
				...(tags.length
					? [
							{
								termMd: tags.map((tag) => `\`${tag}\``).join(" "),
								textMd: "How it is written in code",
							},
						]
					: []),
			]}
		/>
	);
}
