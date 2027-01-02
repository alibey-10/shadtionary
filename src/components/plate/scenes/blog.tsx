import * as React from "react";
import { Avatar, Bars, Icon, Tile, useDrawn } from "./bento";
import { Photo } from "./photo";
import "./blog.css";

function ArticlePart() {
	return (
		<div data-p="article-header" className="box ah">
			<div className="tx">
				<small data-s="Category" data-side="left">
					Guides
				</small>
				<b data-s="Title" data-side="left">
					Reading the wind from the grass
				</b>
				<p data-s="Excerpt" data-side="left">
					You do not need an app. The field in front of you says it all.
				</p>
				<div className="fx">
					<Avatar of="LW" />
					<span data-s="Byline" data-side="bottom">
						<b>Li Wei</b>
						<br />
						<small className="dim">June 3, 2026</small>
					</span>
					<small
						data-s="Reading time"
						data-side="bottom"
						className="fx dim gap rt"
					>
						<Icon of="clock" size={14} /> 6 min
					</small>
				</div>
			</div>
			<div data-s="Cover image" data-side="right" className="cv">
				<Photo of="firstLight" />
			</div>
		</div>
	);
}

const HEADS: [string, boolean][] = [
	["Why the grass knows", false],
	["Look at the tips", false],
	["Light wind", true],
	["Strong wind", true],
	["When to stay home", false],
	["A list to print", false],
];

function ContentsPart() {
	const [at, set, ref] = useDrawn(1);
	return (
		<div ref={ref} data-p="table-of-contents" className="box toc">
			<b data-s="List title" data-side="left">
				On this page
			</b>
			{HEADS.map(([name, deep], i) => (
				<button
					key={name}
					data-s={
						i === at
							? "Current section"
							: i === 0
								? "Section link"
								: i === 3
									? "Nested link"
									: undefined
					}
					data-side={i === at ? "left" : "right"}
					type="button"
					aria-current={i === at || undefined}
					data-deep={deep ? "" : undefined}
					onClick={() => set(i)}
				>
					{name}
				</button>
			))}
		</div>
	);
}

function QuotePart() {
	return (
		<div className="bare pq">
			<Bars of={[100, 96, 62]} />
			<div data-p="pull-quote" data-ax="-.025" data-ay=".5">
				<svg
					data-s="Quote mark"
					data-side="left"
					viewBox="0 0 40 30"
					width="44"
					aria-hidden="true"
				>
					<path
						d="M0 30V17Q0 3 15 0v7q-7 2-7 9h8v14ZM22 30V17Q22 3 37 0v7q-7 2-7 9h8v14Z"
						fill="var(--pl-a)"
					/>
				</svg>
				<p data-s="Quote" data-side="right">
					A kite does not fight the wind. It leans on it.
				</p>
				<small data-s="Source" data-side="left">
					Mia Okafor, club founder
				</small>
			</div>
			<Bars of={[98, 100, 74]} />
		</div>
	);
}

function AuthorPart() {
	const [on, set, ref] = useDrawn(false);
	return (
		<div ref={ref} data-p="author-card" className="box au">
			<div className="fx">
				<span data-s="Avatar" data-side="left" className="me">
					<Photo of="launch" />
				</span>
				<span data-s="Name" data-side="top">
					<b className="big">Li Wei</b>
					<br />
					<span className="dim">Writes our guides</span>
				</span>
				<button
					data-s="Follow button"
					data-side="right"
					type="button"
					className={on ? "btn gap" : "btn go gap"}
					aria-pressed={on}
					onClick={() => set(!on)}
				>
					{on ? "Following" : "Follow"}
				</button>
			</div>
			<p data-s="Bio" data-side="left">
				Has mended kites for eleven years and flown most of them. Teaches at the
				repair café every Monday.
			</p>
			<button data-s="More posts" data-side="left" type="button" className="lk">
				All 14 posts <Icon of="right" size={13} />
			</button>
		</div>
	);
}

function PostsPart() {
	return (
		<div data-p="blog-section" className="bare bs" data-ay=".5">
			<div className="fx">
				<b className="big">From the blog</b>
				<button
					data-s="View all link"
					data-side="right"
					type="button"
					className="lk gap"
				>
					All posts <Icon of="right" size={13} />
				</button>
			</div>
			<div className="g">
				<button
					data-s="Featured post"
					data-side="left"
					data-ay=".75"
					type="button"
					className="box"
				>
					<span className="im">
						<Photo of="clubDay" />
					</span>
					<span className="tx">
						<small>Club</small>
						<b>Four kites, one line, and nobody got hurt</b>
						<small className="dim">June 7</small>
					</span>
				</button>
				<div>
					<button type="button" className="box">
						<span data-s="Cover image" data-side="right" className="im">
							<Photo of="reel" />
						</span>
						<span className="tx">
							<small data-s="Category" data-side="top">
								Repair
							</small>
							<b>Which line lasts?</b>
							<small className="dim">June 1</small>
						</span>
					</button>
					<button type="button" className="box">
						<span className="im">
							<Photo of="nightKite" />
						</span>
						<span className="tx">
							<small>Guides</small>
							<b data-s="Post title" data-side="right">
								Lights for night flights
							</b>
							<small data-s="Date" data-side="bottom" className="dim">
								May 24
							</small>
						</span>
					</button>
				</div>
			</div>
		</div>
	);
}

function TopPart() {
	const [far, setFar, ref] = useDrawn(0.62);
	const page = React.useRef<HTMLElement>(null);
	const place = React.useCallback((el: HTMLElement | null) => {
		page.current = el;
		if (el) el.scrollTop = (el.scrollHeight - el.clientHeight) * 0.62;
	}, []);
	return (
		<div ref={ref} className="box bt">
			{/* biome-ignore lint/a11y/noNoninteractiveTabindex: it scrolls, so the keyboard has to reach it */}
			<section
				ref={place}
				className="pg"
				aria-label="A long page"
				// biome-ignore lint/a11y/noNoninteractiveTabindex: see above
				tabIndex={0}
				onScroll={(e) => {
					const el = e.currentTarget;
					setFar(el.scrollTop / (el.scrollHeight - el.clientHeight));
				}}
			>
				<b className="big">The long way round</b>
				<Bars of={[100, 94, 98, 60]} />
				<div>
					<Photo of="lowTide" />
				</div>
				<Bars of={[96, 100, 88, 97, 45]} />
				<div>
					<Photo of="tails" />
				</div>
				<Bars of={[100, 92, 99, 70]} />
			</section>
			<button
				data-p="back-to-top"
				type="button"
				aria-label="Back to top"
				data-off={far < 0.1 ? "" : undefined}
				onClick={() => {
					const el = page.current;
					if (!el) return;
					const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
					el.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
					el.focus({ preventScroll: true });
				}}
			>
				<svg viewBox="0 0 60 60" width="60" aria-hidden="true">
					<circle
						data-s="Button"
						data-side="right"
						cx="30"
						cy="30"
						r="24"
						fill="var(--sc-solid)"
					/>
					<circle
						cx="30"
						cy="30"
						r="27.5"
						fill="none"
						stroke="var(--pl-n2)"
						strokeWidth="4"
					/>
					<circle
						data-s="Progress ring"
						data-side="left"
						cx="30"
						cy="30"
						r="27.500"
						fill="none"
						stroke="var(--pl-a)"
						strokeWidth="4"
						pathLength="100"
						strokeDasharray={`${far * 100} 100`}
						transform="rotate(-90 30 30)"
					/>
				</svg>
				<Icon data-s="Arrow" data-side="top" of="up" size={22} />
			</button>
		</div>
	);
}

const LOG: [string, string, [string, string][]][] = [
	[
		"2.4",
		"June 9",
		[
			["New", "Log a flight without a network"],
			["Better", "Maps open twice as fast"],
			["Fixed", "Wind arrows point the right way again"],
		],
	],
	["2.3", "May 20", [["New", "Invite a friend by link"]]],
];

function LogPart() {
	return (
		<div data-p="changelog" className="box lg">
			{LOG.map(([version, date, changes], i) => (
				<div key={version}>
					<div>
						<b data-s={i ? undefined : "Version"} data-side="left">
							{version}
						</b>
						<small
							data-s={i ? undefined : "Date"}
							data-side="left"
							className="dim"
						>
							{date}
						</small>
					</div>
					<div>
						{changes.map(([kind, text], n) => (
							<p key={text} className="fx">
								<span
									data-s={!i && n === 0 ? "Change type" : undefined}
									data-side="top"
									data-k={kind}
								>
									{kind}
								</span>
								<span
									data-s={!i && n === 1 ? "Change" : undefined}
									data-side="right"
								>
									{text}
								</span>
							</p>
						))}
					</div>
				</div>
			))}
		</div>
	);
}

function SharePart() {
	const [done, set, ref] = useDrawn(false);
	return (
		<div ref={ref} className="bare shr">
			<b className="big">Know someone who would like this?</b>
			<div data-p="share-buttons" className="fx">
				<button
					data-s="Copy link button"
					data-side="left"
					type="button"
					className="btn go"
					onClick={() => set(true)}
				>
					<Icon of={done ? "tick" : "link"} size={17} />
					{done ? "Copied" : "Copy link"}
				</button>
				<button
					data-s="App button"
					data-side="bottom"
					type="button"
					className="btn"
					aria-label="Send as a message"
				>
					<Icon of="chat" />
				</button>
				<button type="button" className="btn" aria-label="Send by email">
					<Icon of="mail" />
				</button>
				<button
					data-s="Share menu button"
					data-side="right"
					type="button"
					className="btn"
					aria-label="More ways to share"
				>
					<Icon of="share" />
				</button>
			</div>
		</div>
	);
}

export function Blog() {
	return (
		<div className="sc bn bn-blog">
			<Tile at="1/1/2/10">
				<ArticlePart />
			</Tile>
			<Tile at="1/10/2/13">
				<ContentsPart />
			</Tile>
			<Tile at="2/1/3/8">
				<QuotePart />
			</Tile>
			<Tile at="2/8/3/13">
				<AuthorPart />
			</Tile>
			<Tile at="3/1/4/9">
				<PostsPart />
			</Tile>
			<Tile at="3/9/4/13">
				<TopPart />
			</Tile>
			<Tile at="4/1/5/8">
				<LogPart />
			</Tile>
			<Tile at="4/8/5/13">
				<SharePart />
			</Tile>
		</div>
	);
}
