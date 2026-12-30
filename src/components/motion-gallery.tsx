import { PauseIcon, PlayIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Link, useLocation } from "@tanstack/react-router";
import * as React from "react";
import { Arrow } from "@/components/arrow";
import {
	MOTION,
	type MotionItem,
	type MotionKind,
	MotionPreview,
	usePlayback,
} from "@/components/plate/motion-preview";
import "@/components/plate/plate.css";
import { StyleSky } from "@/components/style-sky";
import { Synonyms } from "@/components/synonyms";
import { motionUrlSlug } from "@/lib/motion-urls";
import { splitAka } from "@/lib/words";
import "./motion-gallery.css";

/** Examples in the first screenful, rendered on the server as well. */
const EAGER = 6;

/** The Styles and Transitions pages: every live example side by side. */
export function MotionGallery({
	kind,
	intro,
}: {
	kind: MotionKind;
	intro: string;
}) {
	const { items, categories } = MOTION[kind];
	const { paused } = usePlayback();
	/** With everything paused, the one example that plays anyway. */
	const [solo, setSolo] = React.useState<string | null>(null);
	// The server never sees the hash, so the card is marked after hydration.
	const hash = useLocation({ select: (location) => location.hash });
	const [target, setTarget] = React.useState("");
	React.useEffect(() => setTarget(hash), [hash]);

	const cards = (list: MotionItem[]) => (
		<ul>
			{list.map((item) => (
				<Card
					key={item.slug}
					kind={kind}
					item={item}
					eager={items.indexOf(item) < EAGER}
					target={target === item.slug}
					paused={paused && solo !== item.slug}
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
				{kind === "styles" ? <StyleSky /> : null}
				<h1>
					{kind === "styles"
						? `${items.length} Visual Styles Built for AI Agents`
						: `${items.length} web UI transitions, side by side`}
				</h1>
				{kind === "styles" ? <h2>{intro}</h2> : <p>{intro}</p>}
				<Link to="/" search={{ view: kind }} className="pbtn solid gflip">
					<Deck />
					Flip through {kind}
				</Link>
			</header>
			{categories.map((category) => (
				<section key={category.id} id={category.id} className="ggroup">
					<div className="gname">
						<h2>{category.name}</h2>
						<p>{category.note}</p>
					</div>
					{cards(items.filter((i) => i.category === category.id))}
				</section>
			))}
		</div>
	);
}

/** A small stack of cards, which fans out when its button is pointed at. */
function Deck() {
	return (
		<svg className="gdeck" viewBox="0 0 26 20" aria-hidden="true">
			<rect x="8" y="2" width="10" height="15" rx="2.5" />
			<rect x="8" y="2" width="10" height="15" rx="2.5" />
			<rect x="8" y="2" width="10" height="15" rx="2.5" />
		</svg>
	);
}

function Card({
	kind,
	item,
	eager,
	target,
	paused,
	onSolo,
}: {
	kind: MotionKind;
	item: MotionItem;
	eager: boolean;
	/** The page was opened on this one, through a link to `#slug`. */
	target: boolean;
	paused?: boolean;
	/** Plays or pauses just this one; only while everything else is paused. */
	onSolo?: () => void;
}) {
	const [ref, near] = useNear<HTMLLIElement>(eager);
	const detailTo = kind === "styles" ? "/styles/$slug" : "/transitions/$slug";
	const detailSlug = motionUrlSlug(kind, item);
	return (
		<li ref={ref} id={item.slug} className="gcard" data-target={target}>
			<div className="gshot">
				{near ? (
					<MotionPreview kind={kind} slug={item.slug} paused={paused} />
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
				<Link to={detailTo} params={{ slug: detailSlug }}>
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
			<Link
				to={detailTo}
				params={{ slug: detailSlug }}
				className="pbtn small ghost gmore"
			>
				Closer look
				<span className="sr-only"> at {item.name}</span>
				<Arrow />
			</Link>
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
