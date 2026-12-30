import { Cancel01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Link } from "@tanstack/react-router";
import * as React from "react";
import { Section } from "@/components/entry/prose";
import { BrowserChrome } from "@/components/plate/browser-chrome";
import {
	MOTION,
	type MotionItem,
	MotionPreview,
	shotOf,
	usePlayback,
} from "@/components/plate/motion-preview";
import { PromptButton } from "@/components/prompt-button";
import { Synonyms } from "@/components/synonyms";
import { useNear } from "@/hooks/use-near";
import { motionUrlSlug } from "@/lib/motion-urls";
import { isShot } from "@/lib/page-motion";
import type { StyleNotes } from "@/lib/style-notes.functions";
import { splitAka } from "@/lib/words";
import "@/components/entry/entry.css";
import "./style-detail.css";

const { items, categories } = MOTION.styles;

/**
 * The styles that follow in the same category, going round at its end, so that
 * every page is linked from as many others. One or two full rows of four.
 */
function neighboursOf(item: MotionItem) {
	const all = items.filter((other) => other.category === item.category);
	const at = all.indexOf(item);
	const rest = [...all.slice(at + 1), ...all.slice(0, at)];
	return rest.slice(0, rest.length >= 8 ? 8 : 4);
}

/** `/styles/{slug}`: one style, with the words that ask for it. */
export function StyleDetail({
	slug,
	notes,
}: {
	slug: string;
	notes: StyleNotes;
}) {
	const at = items.findIndex((entry) => entry.slug === slug);
	const item = items[at];

	if (!item) return null;

	// "Cel-shaded / anime": no line begins with the slash.
	const name = item.name.replace(" / ", "\u00a0/ ");
	const category = categories.find((entry) => entry.id === item.category);
	const size = items.filter((i) => i.category === item.category).length;
	const previous = items[at - 1];
	const next = items[at + 1];

	return (
		<div className="ent sdet">
			<div className="sdet-top">
				<div className="sdet-words">
					<nav className="sdet-crumbs" aria-label="Breadcrumbs">
						<ol>
							<li>
								<Link to="/styles">Styles</Link>
							</li>
							{category ? (
								<li>
									<Link to="/styles" hash={category.id}>
										{category.name}
									</Link>
								</li>
							) : null}
						</ol>
					</nav>

					<header className="sdet-id">
						<h1>{name} Style</h1>
						<p className="sdet-def">{item.desc}</p>
						<Synonyms items={splitAka(item.aka)} className="sdet-aka" />
					</header>

					<PromptButton
						align="start"
						className="sdet-prompt"
						text={[
							{ label: "For a web page", text: item.pagePrompt ?? item.prompt },
							{ label: "For a video or animation", text: item.prompt },
						]}
					/>
				</div>

				{/* The words in the picture are the same for every style, so they do
				    not belong in what a search engine quotes. */}
				<div className="sdet-shot" data-nosnippet="">
					<div className="bw-window">
						<BrowserChrome name={item.name} path="" />
						<MotionPreview kind="styles" slug={slug} />
					</div>
				</div>
			</div>

			<article className="ent-wrap ent-article">
				<Section
					title={
						<>
							How to recognize <span className="sdet-name">{name}</span>
						</>
					}
				>
					<dl className="ent-rows">
						{notes.signs.map((sign) => (
							<div key={sign.name}>
								<dt>{sign.name}</dt>
								<dd>{sign.text}</dd>
							</div>
						))}
					</dl>
				</Section>

				<Section
					title={
						<>
							When to use <span className="sdet-name">{name}</span>
						</>
					}
				>
					<div className="sdet-fit">
						<Fit title="Good for" icon={Tick02Icon} list={notes.uses} />
						<Fit title="Less good for" icon={Cancel01Icon} list={notes.avoid} />
					</div>
				</Section>

				<Section title="Easily confused with">
					<ul className="sdet-confused">
						{notes.confused.map(({ slug: other, text }) => (
							<li key={other}>
								<StyleLink slug={other}>{text}</StyleLink>
							</li>
						))}
					</ul>
				</Section>

				{category ? (
					<section className="sdet-more">
						<h2 className="ent-title">{`More in ${category.name}`}</h2>
						<Link to="/styles" hash={category.id} className="ent-link">
							See all {size}
						</Link>
						<ul>
							{neighboursOf(item).map((other) => (
								<li key={other.slug}>
									<StyleLink slug={other.slug} />
								</li>
							))}
						</ul>
					</section>
				) : null}
			</article>

			<nav className="ent-turn ent-wrap" aria-label="Next styles">
				{previous ? (
					<Link
						to="/styles/$slug"
						params={{ slug: motionUrlSlug("styles", previous) }}
						rel="prev"
						state={{ turn: "back" }}
					>
						<span className="ent-aside">Previous style</span>
						<b className="ent-word">{previous.name}</b>
					</Link>
				) : (
					<i />
				)}
				{next ? (
					<Link
						to="/styles/$slug"
						params={{ slug: motionUrlSlug("styles", next) }}
						rel="next"
					>
						<span className="ent-aside">Next style</span>
						<b className="ent-word">{next.name}</b>
					</Link>
				) : null}
			</nav>
		</div>
	);
}

function Fit({
	title,
	icon,
	list,
}: {
	title: string;
	icon: typeof Tick02Icon;
	list: string[];
}) {
	return (
		<div>
			<h3>{title}</h3>
			<ul>
				{list.map((line) => (
					<li key={line}>
						<HugeiconsIcon icon={icon} size={18} strokeWidth={2.2} />
						{line}
					</li>
				))}
			</ul>
		</div>
	);
}

/**
 * Another style: its picture and its name. The picture holds still, so that
 * only the style of this page moves, until the mouse is on it.
 */
function StyleLink({
	slug,
	children,
}: {
	slug: string;
	children?: React.ReactNode;
}) {
	const item = items.find((entry) => entry.slug === slug);
	const [ref, near] = useNear<HTMLAnchorElement>(
		item !== undefined && isShot(shotOf("styles", item)),
	);
	const [over, setOver] = React.useState(false);
	const still = usePlayback().paused;
	if (!item) return null;
	return (
		<Link
			ref={ref}
			to="/styles/$slug"
			params={{ slug: motionUrlSlug("styles", item) }}
			className="sdet-link"
			onPointerEnter={(e) => setOver(e.pointerType === "mouse")}
			onPointerLeave={() => setOver(false)}
		>
			<span className="sdet-thumb" aria-hidden="true">
				{near ? (
					<MotionPreview kind="styles" slug={slug} paused={still || !over} />
				) : (
					<span className="mprev" />
				)}
			</span>
			<span className="sdet-about">
				<b className="ent-word">{item.name}</b>
				{children ? <span className="sdet-note">{children}</span> : null}
			</span>
		</Link>
	);
}
