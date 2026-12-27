import { getRouteApi, Link, useRouter } from "@tanstack/react-router";
import * as React from "react";
import { PromptButton } from "@/components/prompt-button";
import { Synonyms } from "@/components/synonyms";
import comparisons from "@/contstants/comparisons.json";
import styles from "@/contstants/styles.json";
import transitions from "@/contstants/transitions.json";
import {
	akaOf,
	inSentence,
	promptFor,
	titleOf,
	toWord,
	type Word,
} from "@/lib/words";
import { guessSearch, type HomeSearch } from "./links";
import { firstOf, MotionPlate } from "./motion-plate";
import { PlateStage } from "./plate-stage";
import { canQuiz } from "./quiz";
import { type Game, QuizHeader, quizFor, startGame } from "./quiz-header";
import { namesOn, SCENES, type Scene, sceneFor, sceneOf } from "./scenes";
import { WordIndex } from "./word-index";

const route = getRouteApi("/");

const KINDS: {
	view: HomeSearch["view"];
	name: string;
	count: number;
	title: string;
	line: string;
}[] = [
	{
		view: undefined,
		name: "Components",
		count: sceneOf.size,
		title: "The visual dictionary for web UI",
		line: "For when you know what you want, but not what it’s called.",
	},
	{
		view: "styles",
		name: "Styles",
		count: styles.styles.length,
		title: "Visual styles for UI and motion",
		line: "Select any style to preview it live and copy a prompt for web or video.",
	},
	{
		view: "transitions",
		name: "Transitions",
		count: transitions.transitions.length,
		title: "UI and page transitions by name",
		line: "Preview each transition live, scrub through it, and copy the prompt.",
	},
];

/** TanStack marks a link current if its search is a subset; match all of it. */
const EXACT = { exact: true, includeSearch: true, explicitUndefined: true };

/** The first page needs no address of its own. */
const pageSearch = (scene: Scene): HomeSearch => ({
	page: scene === SCENES[0] ? undefined : scene.id,
});

export function Home() {
	const search = route.useSearch();
	const { bodies, drawn } = route.useLoaderData();
	const navigate = route.useNavigate();
	const router = useRouter();
	const { view } = search;

	const words = React.useMemo(
		() => new Map(bodies.map((body) => [body.slug, toWord(body)])),
		[bodies],
	);
	const word =
		view || !search.item || !sceneOf.has(search.item)
			? undefined
			: words.get(search.item);
	const at = view || word ? undefined : search.at;
	const scene =
		(word && sceneFor(word.slug, search.page)) ??
		(at ? sceneFor(at, search.page) : undefined) ??
		SCENES.find((s) => s.id === search.page) ??
		SCENES[0];
	const names = namesOn(scene);
	const lit = at && names.includes(at) ? at : null;
	const kind = KINDS.find((k) => k.view === view) ?? KINDS[0];

	const [game, setGame] = React.useState<Game | null>(null);
	const wantQuiz = Boolean(search.quiz) && !word && !view && canQuiz(names);
	const playing = game && wantQuiz && game.page === scene.id;
	if (game && !wantQuiz) setGame(null);

	// The round is drawn at random, so it starts in the browser, not in the HTML.
	React.useLayoutEffect(() => {
		if (!wantQuiz) {
			setGame(null);
			return;
		}
		setGame((current) =>
			current?.page === scene.id ? current : startGame(scene),
		);
	}, [wantQuiz, scene]);

	// The part the mouse is on, whose other names show in place of the line.
	const [hovered, setHovered] = React.useState<string | null>(null);
	const hoverFor = `${scene.id}|${view ?? ""}|${word?.slug ?? ""}|${playing ? 1 : 0}`;
	const [hoverAt, setHoverAt] = React.useState(hoverFor);
	if (hoverAt !== hoverFor) {
		setHoverAt(hoverFor);
		setHovered(null);
	}
	const peek = !view && !word && !playing ? hovered : null;

	const top = React.useRef<HTMLDivElement>(null);

	const stopped = React.useRef(false);
	React.useEffect(() => {
		if (playing || !stopped.current) return;
		stopped.current = false;
		top.current
			?.querySelector<HTMLElement>('.pages nav a[aria-current="page"]')
			?.focus({ preventScroll: true });
	}, [playing]);

	// Have the other pages ready before anyone asks for them.
	React.useEffect(() => {
		const load = () => {
			for (const s of SCENES) s.load().catch(() => {});
		};
		if (!window.requestIdleCallback) {
			const id = setTimeout(load, 1500);
			return () => clearTimeout(id);
		}
		const id = requestIdleCallback(load, { timeout: 4000 });
		return () => cancelIdleCallback(id);
	}, []);

	// Going back takes a moment, in which it must not be asked for twice.
	const leaving = React.useRef(false);
	const slug = word?.slug ?? null;
	const was = React.useRef(slug);
	React.useEffect(() => {
		leaving.current = false;
		const before = was.current;
		was.current = slug;
		if (before === slug || !top.current) return;
		const at = document.activeElement;
		const lost = !at || at === document.body || Boolean(at.closest("[inert]"));
		if (slug && (!before || lost))
			top.current.querySelector<HTMLElement>("h1")?.focus();
		if (!slug && before && !view)
			top.current
				.querySelector<HTMLElement>(`.pl-lb.part[data-key="${before}"] a`)
				?.focus({ preventScroll: true });
	}, [slug, view]);

	const openPart = (next: string | null) => {
		if (next) {
			navigate({
				search: {
					item: next,
					page: sceneOf.get(next) === scene.id ? undefined : scene.id,
				},
				// Stepping from part to part is one visit: Back leads to the page.
				replace: Boolean(word),
				state: word ? (old) => old : { fromPage: true },
				resetScroll: false,
			});
			return;
		}
		if (leaving.current) return;
		const canBack =
			Boolean(router.state.location.state.fromPage) &&
			(typeof router.history.canGoBack === "function"
				? router.history.canGoBack()
				: window.history.length > 1);
		if (canBack) {
			leaving.current = true;
			router.history.back();
		} else {
			navigate({
				search: pageSearch(scene),
				replace: true,
				resetScroll: false,
			});
		}
	};

	const unlight = () =>
		navigate({
			search: pageSearch(scene),
			replace: true,
			resetScroll: false,
		});

	const index = word ? names.indexOf(word.slug) : -1;
	const beside = (step: number) =>
		names[(index + step + names.length) % names.length];

	const onKey = React.useEffectEvent((e: KeyboardEvent) => {
		if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
		const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
		// The open part may use the arrows itself, and so may anything outside.
		const at = e.target as Element;
		if (!step || at.closest(".pl-page,input,textarea,select,[contenteditable]"))
			return;
		if (at !== document.body && !top.current?.contains(at)) return;
		e.preventDefault();
		openPart(beside(step));
	});
	React.useEffect(() => {
		if (!slug) return;
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [slug]);

	const quiz = React.useMemo(
		() => (playing && game ? quizFor(game) : null),
		[playing, game],
	);

	return (
		<div className="home">
			<div ref={top} className="fold">
				<div className="pbar">
					{word ? (
						<WordHeader
							word={word}
							page={scene.name}
							place={`${index + 1} of ${names.length}`}
							before={beside(-1)}
							after={beside(1)}
							onOpen={openPart}
						/>
					) : playing && game ? (
						<QuizHeader
							game={game}
							setGame={setGame}
							words={words}
							scene={scene}
							onStop={() => {
								stopped.current = true;
								navigate({
									search: pageSearch(scene),
									resetScroll: false,
								});
							}}
							onScene={(next) => {
								setGame(startGame(next));
								navigate({
									search: guessSearch(next === SCENES[0] ? undefined : next.id),
									resetScroll: false,
								});
							}}
						/>
					) : (
						<div className="intro">
							<h1>{kind.title}</h1>
							{/* The line keeps its room, so nothing moves when it is swapped. */}
							<div className="intro-line" data-peek={peek ? "" : undefined}>
								<p>{kind.line}</p>
								{peek ? (
									<div className="intro-peek" key={peek}>
										<span className="intro-peek-name">{titleOf(peek)}</span>
										<Synonyms
											items={akaOf(peek)}
											variant="chips"
											max={3}
											className="intro-aka"
										/>
									</div>
								) : null}
							</div>
							<nav className="kinds" aria-label="What to look up">
								{KINDS.map((k) => (
									<Link
										key={k.name}
										to="/"
										search={{ view: k.view }}
										resetScroll={false}
										activeOptions={EXACT}
										aria-current={k === kind ? "page" : undefined}
									>
										{k.name} <span>{k.count}</span>
									</Link>
								))}
							</nav>
							{view ? null : (
								<div className="pages">
									<nav aria-label="Example pages">
										{SCENES.map((s) => (
											<Link
												key={s.id}
												to="/"
												search={pageSearch(s)}
												resetScroll={false}
												activeOptions={EXACT}
												aria-current={s === scene ? "page" : undefined}
												onPointerEnter={() => s.load().catch(() => {})}
											>
												{s.name}
											</Link>
										))}
									</nav>
								</div>
							)}
						</div>
					)}
				</div>
				{view ? (
					<MotionPlate
						key={view}
						kind={view}
						slug={search.item ?? firstOf(view)}
						onPick={(item) =>
							navigate({
								search: { view, item },
								replace: true,
								resetScroll: false,
							})
						}
					/>
				) : (
					<>
						<h2 className="sr-only">{scene.name} page</h2>
						<PlateStage
							scene={scene}
							open={slug}
							onOpen={openPart}
							parts={word?.parts}
							drawn={drawn}
							lit={lit}
							onUnlit={unlight}
							quiz={quiz}
							onHotChange={setHovered}
						/>
					</>
				)}
			</div>
			<WordIndex />
		</div>
	);
}

function WordHeader({
	word,
	page,
	place,
	before,
	after,
	onOpen,
}: {
	word: Word;
	/** The name of the page it is on. */
	page: string;
	/** Where it is among the parts of the page, e.g. "3 of 16". */
	place: string;
	before: string;
	after: string;
	onOpen: (slug: string | null) => void;
}) {
	const compare = comparisons.filter((c) => c.entries.includes(word.slug));
	const others = (entries: string[]) =>
		entries.filter((slug) => slug !== word.slug);
	return (
		<div className="entry">
			<button
				type="button"
				className="entry-back"
				title={`Back to ${page} (Esc)`}
				onClick={() => onOpen(null)}
			>
				<Arrow flip />
				<span>Back to {page}</span>
			</button>
			<div className="entry-info" key={word.slug}>
				<h1 tabIndex={-1}>{word.title}</h1>
				<p className="def">{word.def}</p>
				{word.aka.length || compare.length ? (
					<div className="entry-meta">
						<Synonyms items={word.aka} variant="inline" className="entry-aka" />
						{word.aka.length && compare.length ? (
							<span className="entry-sep" aria-hidden="true">
								·
							</span>
						) : null}
						{compare.map((c, i) => (
							<React.Fragment key={c.slug}>
								{i ? (
									<span className="entry-sep" aria-hidden="true">
										·
									</span>
								) : null}
								<Link
									to="/comparison/$slug"
									params={{ slug: c.slug }}
									className="entry-compare"
								>
									<span className="sr-only">
										How it differs from{" "}
										{others(c.entries)
											.map((slug) => inSentence(titleOf(slug)))
											.join(" or ")}
									</span>
									<span aria-hidden="true">
										Compare vs {others(c.entries).map(titleOf).join(" or ")} →
									</span>
								</Link>
							</React.Fragment>
						))}
					</div>
				) : null}
			</div>
			<div className="entry-actions">
				<PromptButton key={word.slug} text={promptFor(word)} />
				<Link to="/content/$slug" params={{ slug: word.slug }} className="pbtn">
					Full entry
				</Link>
			</div>
			<nav className="entry-pager" aria-label="Other parts of this page">
				<button
					type="button"
					className="entry-step"
					onClick={() => onOpen(before)}
				>
					<Arrow flip />
					<span className="sr-only">Previous part: </span>
					<span className="entry-step-name">{titleOf(before)}</span>
				</button>
				<span className="place">{place}</span>
				<button
					type="button"
					className="entry-step"
					onClick={() => onOpen(after)}
				>
					<span className="sr-only">Next part: </span>
					<span className="entry-step-name">{titleOf(after)}</span>
					<Arrow />
				</button>
			</nav>
			<p className="sr-only" aria-live="polite">
				{word.title}, {place}
			</p>
		</div>
	);
}

function Arrow({ flip = false }: { flip?: boolean }) {
	return (
		<svg
			viewBox="0 0 20 20"
			width="18"
			aria-hidden="true"
			style={flip ? { transform: "scaleX(-1)" } : undefined}
		>
			<path
				d="M3 10h13M11 5l5 5-5 5"
				fill="none"
				stroke="currentColor"
				strokeWidth="2.2"
			/>
		</svg>
	);
}
