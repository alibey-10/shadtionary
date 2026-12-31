import { Cancel01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Link } from "@tanstack/react-router";
import * as React from "react";
import { Crumbs } from "@/components/crumbs";
import { Section } from "@/components/entry/prose";
import { WordLinks } from "@/components/entry/word-links";
import { MotionCompare } from "@/components/motion-compare";
import { MotionControls, useSpeed } from "@/components/motion-controls";
import { MotionFixes } from "@/components/motion-fixes";
import { BrowserChrome } from "@/components/plate/browser-chrome";
import "@/components/plate/clay-rim.css";
import {
	MotionPreview,
	rest,
	usePlayback,
} from "@/components/plate/motion-preview";
import { PromptButton, promptsOf } from "@/components/prompt-button";
import { SayButton } from "@/components/say-button";
import { Synonyms } from "@/components/synonyms";
import { useNear } from "@/hooks/use-near";
import { metIn } from "@/lib/entry-motion";
import {
	copyOf,
	MOTION,
	type MotionItem,
	type MotionKind,
	shotOf,
} from "@/lib/motion";
import type { MotionNotes } from "@/lib/motion-notes.functions";
import { motionPageName, motionUrlSlug } from "@/lib/motion-urls";
import { isShot } from "@/lib/page-motion";
import { descriptionOf, splitAka, titleOf } from "@/lib/words";
import "@/components/entry/entry.css";
import "./motion-detail.css";

const PAGES = {
	styles: { list: "/styles", one: "/styles/$slug", title: "Styles" },
	transitions: {
		list: "/transitions",
		one: "/transitions/$slug",
		title: "Transitions",
	},
} as const;

/**
 * Those that follow in the same category, going round at its end, so that every
 * page is linked from as many others. One or two full rows of four, or all of a
 * category that is smaller than that.
 */
function neighboursOf(kind: MotionKind, item: MotionItem) {
	const all = MOTION[kind].items.filter(
		(other) => other.category === item.category,
	);
	const at = all.indexOf(item);
	const rest = [...all.slice(at + 1), ...all.slice(0, at)];
	return rest.slice(0, rest.length >= 8 ? 8 : 4);
}

/**
 * `/styles/{slug}` and `/transitions/{slug}`: one of them, with the words that
 * ask for it.
 */
export function MotionDetail({
	kind,
	slug,
	notes,
}: {
	kind: MotionKind;
	slug: string;
	notes: MotionNotes;
}) {
	const { items, categories, one } = MOTION[kind];
	const page = PAGES[kind];
	const at = items.findIndex((entry) => entry.slug === slug);
	const item = items[at];

	if (!item) return null;

	// "Cel-shaded / anime": no line begins with the slash.
	const name = item.name.replace(" / ", "\u00a0/ ");
	const category = categories.find((entry) => entry.id === item.category);
	const size = items.filter((i) => i.category === item.category).length;
	const previous = items[at - 1];
	const next = items[at + 1];
	const neighbours = neighboursOf(kind, item);
	const components = kind === "transitions" ? metIn(slug) : [];

	return (
		<div className="ent mdet">
			<div className="mdet-top">
				<div className="mdet-words">
					<Crumbs to={page.list} title={page.title} category={category} />

					<header className="mdet-id">
						{kind === "styles" ? (
							<div className="say-line">
								<h1>{motionPageName(kind, { name })}</h1>
								{"\u00a0"}
								<SayButton slug={slug} name={item.name} />
							</div>
						) : (
							<h1>{motionPageName(kind, { name })}</h1>
						)}
						<p className="mdet-def">{item.desc}</p>
						<Synonyms items={splitAka(item.aka)} className="mdet-aka" />
					</header>

					<PromptButton
						align="start"
						className="mdet-prompt"
						text={kind === "styles" ? promptsOf(item) : copyOf(item)}
					/>
				</div>

				{kind === "transitions" ? (
					<Player item={item} />
				) : (
					<Shot>
						<div className="bw-window">
							<BrowserChrome name={item.name} />
							<MotionPreview kind={kind} slug={slug} />
						</div>
					</Shot>
				)}
			</div>

			<article className="ent-wrap ent-article">
				<Section
					title={
						<>
							How to recognize <span className="mdet-name">{name}</span>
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
							When to use <span className="mdet-name">{name}</span>
						</>
					}
				>
					<div className="mdet-fit">
						<Fit title="Good for" icon={Tick02Icon} list={notes.uses} />
						<Fit title="Less good for" icon={Cancel01Icon} list={notes.avoid} />
					</div>
				</Section>

				{kind === "transitions" && notes.fixes?.length ? (
					<Section title="Not quite right?">
						<MotionFixes fixes={notes.fixes} />
					</Section>
				) : null}

				{item.how ? (
					<Section title="Built with">
						<p>{item.how}</p>
					</Section>
				) : null}

				{components.length ? (
					<Section title="Where you meet it">
						<WordLinks
							to="/content/$slug"
							words={components.map((component) => ({
								slug: component,
								name: titleOf(component),
								text: descriptionOf(component) ?? "",
							}))}
						/>
					</Section>
				) : null}

				<Section title="Easily confused with">
					{kind === "transitions" ? (
						<MotionCompare
							key={item.slug}
							item={item}
							confused={notes.confused}
						/>
					) : (
						<ul className="mdet-confused">
							{notes.confused.map(({ slug: other, text }) => (
								<li key={other}>
									<MotionLink kind={kind} slug={other}>
										{text}
									</MotionLink>
								</li>
							))}
						</ul>
					)}
				</Section>

				{category ? (
					<section className="mdet-more">
						<h2 className="ent-title">{`More in ${category.name}`}</h2>
						<Link to={page.list} hash={category.id} className="ent-link">
							See all {size}
						</Link>
						<ul data-few={neighbours.length < 4 ? "" : undefined}>
							{neighbours.map((other) => (
								<li key={other.slug}>
									<MotionLink kind={kind} slug={other.slug} />
								</li>
							))}
						</ul>
					</section>
				) : null}
			</article>

			<nav className="ent-turn ent-wrap" aria-label={`Next ${kind}`}>
				{previous ? (
					<Link
						to={page.one}
						params={{ slug: motionUrlSlug(kind, previous) }}
						rel="prev"
						state={{ turn: "back" }}
					>
						<span className="ent-aside">Previous {one}</span>
						<b className="ent-word">{previous.name}</b>
					</Link>
				) : (
					<i />
				)}
				{next ? (
					<Link
						to={page.one}
						params={{ slug: motionUrlSlug(kind, next) }}
						rel="next"
					>
						<span className="ent-aside">Next {one}</span>
						<b className="ent-word">{next.name}</b>
					</Link>
				) : null}
			</nav>
		</div>
	);
}

/**
 * The picture. Its words are the same on every page, so they do not belong in
 * what a search engine quotes.
 */
function Shot({ children }: { children: React.ReactNode }) {
	return (
		<div className="mdet-shot bw-fit" data-nosnippet="">
			{children}
		</div>
	);
}

/** A transition, with its progress, its speed and a pause button under it. */
function Player({ item }: { item: MotionItem }) {
	const { slug } = item;
	const stage = React.useRef<HTMLDivElement>(null);
	const { paused, setPaused } = usePlayback();
	const tempo = useSpeed(stage, item);
	return (
		<>
			<Shot>
				<div className="clay-rim">
					<MotionPreview
						ref={stage}
						kind="transitions"
						slug={slug}
						paused={paused}
						rate={tempo.rate}
					/>
				</div>
			</Shot>
			<MotionControls
				stage={stage}
				item={item}
				paused={paused}
				setPaused={setPaused}
				tempo={tempo}
			/>
		</>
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
 * Another style or transition: its picture and its name. The picture holds
 * still, so that only the one of this page moves, until the mouse is on it.
 */
function MotionLink({
	kind,
	slug,
	children,
}: {
	kind: MotionKind;
	slug: string;
	children?: React.ReactNode;
}) {
	const item = MOTION[kind].items.find((entry) => entry.slug === slug);
	const [ref, near] = useNear<HTMLAnchorElement>(
		item !== undefined && isShot(shotOf(kind, item)),
	);
	const [over, setOver] = React.useState(false);
	const stage = React.useRef<HTMLDivElement>(null);
	const still = usePlayback().paused;
	if (!item) return null;
	return (
		<Link
			ref={ref}
			to={PAGES[kind].one}
			params={{ slug: motionUrlSlug(kind, item) }}
			className="mdet-link"
			onPointerEnter={(e) => setOver(e.pointerType === "mouse")}
			onPointerLeave={() => {
				setOver(false);
				// Before and after it moves, one transition looks like any other.
				if (kind === "transitions") rest(stage.current, item);
			}}
		>
			<span className="mdet-thumb" aria-hidden="true">
				{near ? (
					<MotionPreview
						ref={stage}
						kind={kind}
						slug={slug}
						paused={still || !over}
					/>
				) : (
					<span className="mprev" />
				)}
			</span>
			<span className="mdet-about">
				<b className="ent-word">{item.name}</b>
				{children ? <span className="mdet-note">{children}</span> : null}
			</span>
		</Link>
	);
}
