import { PauseIcon, PlayIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Link, useLocation } from "@tanstack/react-router";
import * as React from "react";
import { MovingWord } from "@/components/moving-word";
import {
	MotionPreview,
	rest,
	restart,
	usePlayback,
} from "@/components/plate/motion-preview";
import { MOTION, type MotionItem, type MotionKind, shotOf } from "@/lib/motion";
import "@/components/plate/plate.css";
import { SayButton } from "@/components/say-button";
import { StyleSky } from "@/components/style-sky";
import { Synonyms } from "@/components/synonyms";
import { TransitionSky } from "@/components/transition-sky";
import { useNear } from "@/hooks/use-near";
import { firstSentence } from "@/lib/entry-motion";
import { motionUrlSlug, RENAMED } from "@/lib/motion-urls";
import { isShot } from "@/lib/page-motion";
import { splitAka } from "@/lib/words";
import "./lifted.css";
import "./lifted-card.css";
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
	const { paused: reduced } = usePlayback();
	/** At most one example playing through its Play button at a time. */
	const [solo, setSolo] = React.useState<string | null>(null);
	// The server never sees the hash, so the card is marked after hydration.
	const hash = useLocation({ select: (location) => location.hash });
	const [target, setTarget] = React.useState("");
	React.useEffect(() => {
		const renamed = kind === "transitions" ? RENAMED[hash] : undefined;
		setTarget(renamed ?? hash);
		// The browser looks for the old name, and does not find it.
		if (renamed) document.getElementById(renamed)?.scrollIntoView();
	}, [hash, kind]);

	const cards = (list: MotionItem[]) => (
		<ul>
			{list.map((item) => (
				<Card
					key={item.slug}
					kind={kind}
					item={item}
					eager={items.indexOf(item) < EAGER}
					target={target === item.slug}
					reduced={reduced}
					isSolo={solo === item.slug}
					onSolo={
						kind === "transitions" || reduced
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
				{kind === "styles" ? <StyleSky /> : <TransitionSky />}
				{kind === "transitions" ? (
					<p className="gover">
						Transitions that <MovingWord />
					</p>
				) : null}
				<h1>
					{kind === "styles"
						? `${items.length} Visual Styles Built for AI Agents`
						: "“Make it smooth” is not a transition"}
				</h1>
				<p>{intro}</p>
				<Link to={`/${kind}/quick-view`} className="pbtn solid gflip">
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
	reduced,
	isSolo,
	onSolo,
}: {
	kind: MotionKind;
	item: MotionItem;
	eager: boolean;
	/** The page was opened on this one, through a link to `#slug`. */
	target: boolean;
	reduced?: boolean;
	isSolo: boolean;
	/** Plays or pauses just this one; always present for transitions, and under reduced motion for styles. */
	onSolo?: () => void;
}) {
	const [ref, near] = useNear<HTMLLIElement>(
		eager || isShot(shotOf(kind, item)),
	);
	const stage = React.useRef<HTMLDivElement>(null);
	const [over, setOver] = React.useState(false);
	const wasPlaying = React.useRef(false);
	const playing =
		kind === "transitions" ? isSolo || (reduced === false && over) : undefined;
	const cardPaused = kind === "transitions" ? !playing : reduced && !isSolo;

	React.useLayoutEffect(() => {
		if (kind !== "transitions") return;
		if (!near) {
			wasPlaying.current = false;
			return;
		}
		const active = Boolean(playing);
		if (active && !wasPlaying.current) restart(stage.current);
		else if (!active && wasPlaying.current) rest(stage.current, item);
		wasPlaying.current = active;
	}, [kind, near, playing, item]);

	const detailTo = kind === "styles" ? "/styles/$slug" : "/transitions/$slug";
	const detailSlug = motionUrlSlug(kind, item);
	return (
		<li
			ref={ref}
			id={item.slug}
			className={item.for ? "lcard lifted gfive" : "lcard lifted"}
			data-target={target}
			onPointerEnter={
				kind === "transitions"
					? (e) => {
							if (e.pointerType === "mouse") setOver(true);
						}
					: undefined
			}
			onPointerLeave={kind === "transitions" ? () => setOver(false) : undefined}
		>
			<div className="lcard-shot">
				{near ? (
					<MotionPreview
						ref={kind === "transitions" ? stage : undefined}
						kind={kind}
						slug={item.slug}
						paused={cardPaused}
					/>
				) : (
					<div className="mprev" />
				)}
				{onSolo ? (
					<button
						type="button"
						className={
							kind === "transitions" && !reduced && !isSolo
								? "lcard-play-quiet"
								: undefined
						}
						aria-label={`${cardPaused ? "Play" : "Pause"} ${item.name}`}
						aria-pressed={!cardPaused}
						onClick={onSolo}
					>
						<HugeiconsIcon
							icon={cardPaused ? PlayIcon : PauseIcon}
							size={18}
							strokeWidth={2.2}
						/>
					</button>
				) : null}
			</div>
			<div className="lcard-head">
				<h3 className="lcard-name">
					<Link to={detailTo} params={{ slug: detailSlug }}>
						{item.name}
					</Link>
				</h3>
				{kind === "styles" ? (
					<SayButton slug={item.slug} name={item.name} className="ghost" />
				) : null}
			</div>
			<Synonyms
				items={splitAka(item.aka)}
				variant="chips"
				label={false}
				className="gaka"
			/>
			{item.for ? (
				<>
					<p className="gdesc whole">{firstSentence(item.desc)}</p>
					<p className="gfor">For {item.for}</p>
				</>
			) : (
				<p className="gdesc">{item.desc}</p>
			)}
		</li>
	);
}
