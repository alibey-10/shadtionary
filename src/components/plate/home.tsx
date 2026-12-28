import { getRouteApi, Link, useRouter } from "@tanstack/react-router";
import * as React from "react";
import { Arrow } from "@/components/arrow";
import { Synonyms } from "@/components/synonyms";
import { akaOf, titleOf, toWord } from "@/lib/words";
import { guessSearch, type HomeSearch } from "./links";
import { PlateStage } from "./plate-stage";
import { canQuiz } from "./quiz";
import { type Game, QuizHeader, quizFor, startGame } from "./quiz-header";
import {
	namesOn,
	pageName,
	SCENES,
	type Scene,
	sceneFor,
	sceneOf,
} from "./scenes";
import { WordHeader, WordNames } from "./word-header";
import { WordIndex } from "./word-index";

const MotionPlate = React.lazy(() =>
	import("./motion-plate").then((m) => ({ default: m.MotionPlate })),
);

const FIRST_MOTION = {
	styles: "iso",
	transitions: "shared-element",
} as const;

const route = getRouteApi("/");

const KINDS: {
	view: HomeSearch["view"];
	title: string;
	line: string;
}[] = [
	{
		view: undefined,
		title: "The visual dictionary for web UI",
		line: "For when you know what you want, but not what it’s called.",
	},
	{
		view: "styles",
		title: "Visual styles for UI and motion",
		line: "Select any style to preview it live and copy a prompt for web or video.",
	},
	{
		view: "transitions",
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
							live
							focusableTitle
							back={`Back to ${scene.name}`}
							onBack={() => openPart(null)}
							corner={
								<Link
									to="/content/$slug"
									params={{ slug: word.slug }}
									className="pbtn small full-entry"
								>
									Full entry
									<Arrow />
								</Link>
							}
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
							{view ? null : (
								<div className="pages">
									<nav aria-label="Example pages">
										{SCENES.map((s, i) => (
											<Link
												key={s.id}
												// Sets the kinds of components apart from the real pages.
												data-first={
													s.family && !SCENES[i - 1]?.family ? "" : undefined
												}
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
					<React.Suspense fallback={null}>
						<MotionPlate
							key={view}
							kind={view}
							slug={search.item ?? FIRST_MOTION[view]}
							onPick={(item) =>
								navigate({
									search: { view, item },
									replace: true,
									resetScroll: false,
								})
							}
						/>
					</React.Suspense>
				) : (
					<>
						<h2 className="sr-only">{pageName(scene)}</h2>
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
						>
							{word ? <WordNames word={word} /> : null}
						</PlateStage>
					</>
				)}
			</div>
			<WordIndex />
		</div>
	);
}
