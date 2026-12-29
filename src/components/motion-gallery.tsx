import {
	Cancel01Icon,
	PauseIcon,
	PlayIcon,
	Search01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Link, useLocation } from "@tanstack/react-router";
import * as React from "react";
import { linkTo } from "@/components/plate/links";
import {
	MOTION,
	type MotionItem,
	type MotionKind,
	MotionPreview,
	usePlayback,
} from "@/components/plate/motion-preview";
import {
	CopyPrompt,
	MotionPrompt,
	type PromptUse,
	UseSwitch,
} from "@/components/plate/motion-prompt";
import "@/components/plate/plate.css";
import { BarGlass } from "@/components/site-glass";
import { Synonyms } from "@/components/synonyms";
import { motionUrlSlug } from "@/lib/motion-urls";
import { splitAka } from "@/lib/words";
import "./motion-gallery.css";

/** Examples in the first screenful, rendered on the server as well. */
const EAGER = 6;

const USE_LABELS = { page: "Web page", video: "Video" };

/** The word list is only needed once someone reaches for the search box. */
const loadSearch = () => import("@/lib/search");
type Search = Awaited<ReturnType<typeof loadSearch>>["search"];

/** What the site search finds among the styles or the transitions, best first. */
function find(search: Search, kind: MotionKind, query: string) {
	const { one, items } = MOTION[kind];
	const { hits, corrected } = search(query);
	const slugs = hits
		.filter((hit) => hit.item.kind === one)
		.map((hit) => hit.item.slug);
	const best = hits[0]?.item;
	return {
		corrected,
		items: slugs.flatMap(
			(slug) => items.find((item) => item.slug === slug) ?? [],
		),
		/** The word itself, if it is not one of these at all. */
		elsewhere: best && best.kind !== one ? best : undefined,
	};
}

/** The Styles and Transitions pages: every live example side by side. */
export function MotionGallery({
	kind,
	intro,
}: {
	kind: MotionKind;
	intro: string;
}) {
	const { one, items, categories } = MOTION[kind];
	const { paused, setPaused, slow, setSlow, rate } = usePlayback();
	/** With everything paused, the one example that plays anyway. */
	const [solo, setSolo] = React.useState<string | null>(null);
	const [query, setQuery] = React.useState("");
	// The server never sees the hash, so the card is marked after hydration.
	const hash = useLocation({ select: (location) => location.hash });
	const [target, setTarget] = React.useState("");
	React.useEffect(() => setTarget(hash), [hash]);

	const [search, setSearch] = React.useState<Search | null>(null);
	const load = () => {
		void loadSearch().then((module) => setSearch(() => module.search));
	};
	const [use, setUse] = React.useState<PromptUse>("page");

	const wanted = query.trim();
	const found = wanted && search ? find(search, kind, wanted) : null;

	const cards = (list: MotionItem[]) => (
		<ul>
			{list.map((item) => (
				<Card
					key={item.slug}
					kind={kind}
					item={item}
					eager={!found && items.indexOf(item) < EAGER}
					target={target === item.slug}
					paused={paused && solo !== item.slug}
					rate={rate}
					use={use}
					onSolo={
						paused
							? () => setSolo(solo === item.slug ? null : item.slug)
							: undefined
					}
				/>
			))}
		</ul>
	);

	return (
		<div className="plate gal">
			<header className="ghead">
				<h1>
					{kind === "styles"
						? `${items.length} visual styles for UI and motion`
						: `${items.length} web UI transitions, side by side`}
				</h1>
				<p>{intro}</p>
				<Link to="/" search={{ view: kind }} className="pbtn">
					Look at one at a time
				</Link>
			</header>
			<div className="gbar">
				<BarGlass />
				<search className="gfind">
					<HugeiconsIcon icon={Search01Icon} size={20} strokeWidth={2} />
					<input
						type="text"
						value={query}
						onChange={(e) => {
							setQuery(e.target.value);
							load();
						}}
						onFocus={load}
						onKeyDown={(e) => e.key === "Escape" && setQuery("")}
						placeholder={`Search ${kind}`}
						aria-label={`Search ${kind}`}
						autoComplete="off"
						enterKeyHint="search"
					/>
					<span className="gcount" aria-live="polite">
						{found ? `${found.items.length} found` : ""}
					</span>
					{query ? (
						<button
							type="button"
							aria-label="Clear the search"
							onClick={() => setQuery("")}
						>
							<HugeiconsIcon icon={Cancel01Icon} size={18} strokeWidth={2} />
						</button>
					) : null}
				</search>
				{items.some((item) => item.pagePrompt) ? (
					<UseSwitch
						className="pseg"
						legend="Prompts for"
						labels={USE_LABELS}
						use={use}
						onUse={setUse}
					/>
				) : null}
				<button
					type="button"
					className="pbtn gplay"
					onClick={() => {
						setPaused(!paused);
						setSolo(null);
					}}
				>
					<HugeiconsIcon
						icon={paused ? PlayIcon : PauseIcon}
						size={18}
						strokeWidth={2.2}
					/>
					<span className="gwide">{paused ? "Play all" : "Pause all"}</span>
				</button>
				<button
					type="button"
					className="pbtn"
					aria-pressed={slow}
					onClick={() => setSlow(!slow)}
				>
					<span>
						Slow<span className="gwide"> motion</span>
					</span>
				</button>
			</div>
			{found ? (
				<section
					className="ggroup"
					data-empty={found.items.length ? undefined : ""}
				>
					<div className="gname">
						<h2>
							{found.items.length
								? `Best matches for “${found.corrected ?? wanted}”`
								: `No ${one} found for “${wanted}”`}
						</h2>
						{found.elsewhere ? (
							<p>
								Looking for{" "}
								<Link {...linkTo(found.elsewhere)}>
									{found.elsewhere.title}
								</Link>
								? It is a {found.elsewhere.kind}.
							</p>
						) : null}
						{found.items.length || found.elsewhere ? null : (
							<p>
								Try a plainer word, such as{" "}
								{kind === "styles"
									? "“3D”, “paper” or “retro”"
									: "“fade”, “slide” or “list”"}
								.
							</p>
						)}
						{found.items.length ? null : (
							<button
								type="button"
								className="pbtn"
								onClick={() => setQuery("")}
							>
								Show all {items.length} {kind}
							</button>
						)}
					</div>
					{found.items.length ? cards(found.items) : null}
				</section>
			) : (
				categories.map((category) => (
					<section key={category.id} id={category.id} className="ggroup">
						<div className="gname">
							<h2>{category.name}</h2>
							<p>{category.note}</p>
						</div>
						{cards(items.filter((i) => i.category === category.id))}
					</section>
				))
			)}
		</div>
	);
}

function Card({
	kind,
	item,
	eager,
	target,
	paused,
	rate,
	use,
	onSolo,
}: {
	kind: MotionKind;
	item: MotionItem;
	eager: boolean;
	/** The page was opened on this one, through a link to `#slug`. */
	target: boolean;
	paused?: boolean;
	rate: number;
	/** Which prompt to show; the same on every card. */
	use: PromptUse;
	/** Plays or pauses just this one; only while everything else is paused. */
	onSolo?: () => void;
}) {
	const [ref, near] = useNear<HTMLLIElement>(eager);
	return (
		<li ref={ref} id={item.slug} className="gcard" data-target={target}>
			<div className="gshot">
				{near ? (
					<MotionPreview
						kind={kind}
						slug={item.slug}
						paused={paused}
						rate={rate}
					/>
				) : (
					<div className="mprev" />
				)}
				{onSolo ? (
					<button
						type="button"
						aria-label={`${paused ? "Play" : "Pause"} ${item.name}`}
						onClick={onSolo}
					>
						<HugeiconsIcon
							icon={paused ? PlayIcon : PauseIcon}
							size={18}
							strokeWidth={2.2}
						/>
					</button>
				) : null}
			</div>
			<h3>
				<Link
					to={kind === "styles" ? "/styles/$slug" : "/transitions/$slug"}
					params={{ slug: motionUrlSlug(kind, item) }}
				>
					{item.name}
				</Link>
			</h3>
			<Synonyms
				items={splitAka(item.aka)}
				variant="chips"
				label={false}
				className="gaka"
			/>
			<p className="gdesc">{item.desc}</p>
			{item.how ? <p className="gbuilt">Built with: {item.how}</p> : null}
			<MotionPrompt item={item} use={use}>
				<CopyPrompt item={item} use={use} className="pbtn" />
			</MotionPrompt>
		</li>
	);
}

/**
 * Whether an element is near the viewport. It turns off again, so a long page only ever animates what can be seen.
 */
function useNear<T extends Element>(initial: boolean) {
	const ref = React.useRef<T>(null);
	const [near, setNear] = React.useState(initial);
	React.useEffect(() => {
		if (!ref.current) return;
		const observer = new IntersectionObserver(
			(entries) => setNear(entries[entries.length - 1].isIntersecting),
			{ rootMargin: "300px 0px" },
		);
		observer.observe(ref.current);
		return () => observer.disconnect();
	}, []);
	return [ref, near] as const;
}
