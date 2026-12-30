import {
	ArrowReloadHorizontalIcon,
	PauseIcon,
	PlayIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Link } from "@tanstack/react-router";
import * as React from "react";
import { Arrow } from "@/components/arrow";
import {
	MOTION,
	MotionPreview,
	progress,
	restart,
	scrub,
	usePlayback,
} from "@/components/plate/motion-preview";
import { CopyPrompt, MotionPrompt } from "@/components/plate/motion-prompt";
import { Synonyms } from "@/components/synonyms";
import { motionUrlSlug } from "@/lib/motion-urls";
import { splitAka } from "@/lib/words";
import "@/components/entry/entry.css";
import "@/components/plate/plate.css";
import "@/components/plate/motion-plate.css";
import "./motion-detail.css";

/** `/transitions/{slug}`. Styles have a page of their own, `StyleDetail`. */
export function MotionDetail({ slug }: { slug: string }) {
	const set = MOTION.transitions;
	const at = set.items.findIndex((entry) => entry.slug === slug);
	const item = set.items[at];
	const { paused, setPaused, slow, setSlow, rate } = usePlayback();
	const stage = React.useRef<HTMLDivElement>(null);

	if (!item) return null;

	const category = set.categories.find((entry) => entry.id === item.category);
	const related = set.items.filter(
		(entry) => entry.category === item.category && entry.slug !== item.slug,
	);
	const previous = set.items[at - 1];
	const next = set.items[at + 1];

	return (
		<div className="ent mdet">
			<header className="ent-head ent-wrap mdet-head">
				<div className="ent-crumb">
					<Link to="/transitions" className="ent-back">
						<Arrow flip />
						All transitions
					</Link>
				</div>
				<div className="ent-hero">
					<div className="ent-id">
						<h1>{item.name}</h1>
						<p className="ent-def">{item.desc}</p>
						<Synonyms items={splitAka(item.aka)} className="ent-aka" />
						{category ? (
							<p className="mdet-meta">
								<strong>{category.name}</strong> — {category.note}
							</p>
						) : null}
						{item.how ? (
							<p className="mdet-meta">Built with: {item.how}</p>
						) : null}
					</div>
					<div className="ent-actions">
						<Link
							to="/"
							search={{ view: "transitions", item: item.slug }}
							className="pbtn"
						>
							Open in interactive showcase
						</Link>
					</div>
				</div>
			</header>

			<section
				className="ent-wrap mdet-stage"
				aria-label={`${item.name} live preview and prompt`}
			>
				<div className="mframe mdet-frame">
					<MotionPreview
						ref={stage}
						kind="transitions"
						slug={item.slug}
						paused={paused}
						rate={rate}
						caption={false}
					/>
					<div className="mbar">
						<button type="button" onClick={() => setPaused(!paused)}>
							<HugeiconsIcon
								icon={paused ? PlayIcon : PauseIcon}
								size={18}
								strokeWidth={2.2}
							/>
							<span className="mlabel">{paused ? "Play" : "Pause"}</span>
						</button>
						<button
							type="button"
							onClick={() => {
								restart(stage.current);
								setPaused(false);
							}}
						>
							<HugeiconsIcon
								icon={ArrowReloadHorizontalIcon}
								size={18}
								strokeWidth={2.2}
							/>
							<span className="mlabel">Start over</span>
						</button>
						<Timeline
							key={item.slug}
							stage={stage}
							slug={item.slug}
							paused={paused}
							onScrub={() => setPaused(true)}
						/>
						<button
							type="button"
							className="mslow"
							aria-pressed={slow}
							onClick={() => setSlow(!slow)}
						>
							Slow<span className="mlabel"> motion</span>
						</button>
					</div>
				</div>

				<div className="mdet-prompt">
					<h2>Prompt</h2>
					<MotionPrompt item={item} use="page">
						<CopyPrompt item={item} use="page" className="pbtn solid" />
					</MotionPrompt>
				</div>
			</section>

			{category && related.length ? (
				<article className="ent-wrap ent-article">
					<section className="ent-section">
						<h2 className="ent-title">More in {category.name}</h2>
						<ul className="mdet-related">
							{related.map((other) => {
								const aka = splitAka(other.aka).slice(0, 2);
								return (
									<li key={other.slug}>
										<Link
											to="/transitions/$slug"
											params={{ slug: motionUrlSlug("transitions", other) }}
											className="mdet-card"
										>
											<b className="ent-word">{other.name}</b>
											{aka.length ? (
												<span className="mdet-card-aka">{aka.join(", ")}</span>
											) : null}
											<span className="mdet-card-desc">{other.desc}</span>
										</Link>
									</li>
								);
							})}
						</ul>
					</section>
				</article>
			) : null}

			<nav
				className="ent-turn ent-wrap mdet-turn"
				aria-label="Next transitions"
			>
				{previous ? (
					<Link
						to="/transitions/$slug"
						params={{ slug: motionUrlSlug("transitions", previous) }}
						rel="prev"
						state={{ turn: "back" }}
					>
						<span className="ent-aside">Previous transition</span>
						<b className="ent-word">{previous.name}</b>
					</Link>
				) : (
					<i />
				)}
				{next ? (
					<Link
						to="/transitions/$slug"
						params={{ slug: motionUrlSlug("transitions", next) }}
						rel="next"
					>
						<span className="ent-aside">Next transition</span>
						<b className="ent-word">{next.name}</b>
					</Link>
				) : null}
			</nav>
		</div>
	);
}

/**
 * Where the transition is between its two views. It moves by itself while the
 * example plays, and dragging it shows any moment in between.
 */
function Timeline({
	stage,
	slug,
	paused,
	onScrub,
}: {
	stage: React.RefObject<HTMLDivElement | null>;
	slug: string;
	paused?: boolean;
	onScrub: () => void;
}) {
	const input = React.useRef<HTMLInputElement>(null);

	React.useEffect(() => {
		const el = input.current;
		if (!el) return;
		let frame = 0;
		const follow = () => {
			const at = progress(stage.current, slug);
			el.value = String(at);
			setTrack(el, at, paused);
			if (!paused) frame = requestAnimationFrame(follow);
		};
		follow();
		if (paused) return;

		let inView = true;
		const update = () => {
			cancelAnimationFrame(frame);
			if (inView && !document.hidden) follow();
		};
		const observer = new IntersectionObserver((entries) => {
			inView = entries[entries.length - 1].isIntersecting;
			update();
		});
		observer.observe(el);
		document.addEventListener("visibilitychange", update);
		return () => {
			cancelAnimationFrame(frame);
			observer.disconnect();
			document.removeEventListener("visibilitychange", update);
		};
	}, [stage, slug, paused]);

	return (
		<label className="mtime" data-at="before">
			<span>Before</span>
			<input
				ref={input}
				type="range"
				min={0}
				max={1}
				step={0.01}
				defaultValue={0}
				aria-label="Moment between the view before and the view after"
				onChange={(e) => {
					const at = Number(e.currentTarget.value);
					onScrub();
					scrub(stage.current, slug, at);
					setTrack(e.currentTarget, at, true);
				}}
			/>
			<span>After</span>
		</label>
	);
}

function setTrack(input: HTMLInputElement, at: number, paused?: boolean) {
	input.style.setProperty("--at", String(at));
	input.setAttribute(
		"aria-valuetext",
		paused ? `${Math.round(at * 100)}% of the way` : "Playing",
	);
	const label = input.parentElement as HTMLElement;
	const side = at < 0.5 ? "before" : "after";
	if (label.dataset.at !== side) label.dataset.at = side;
}
