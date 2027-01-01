import { getRouteApi, Link, useRouter } from "@tanstack/react-router";
import * as React from "react";
import { Arrow } from "@/components/arrow";
import { Synonyms } from "@/components/synonyms";
import { quietFocus } from "@/lib/page-motion";
import { akaOf, titleOf, toWord } from "@/lib/words";
import { depthKey, outerOf, slugOf } from "./depth";
import { guessSearch } from "./links";
import { PageIndex, pageSearch } from "./page-index";
import { PlateStage } from "./plate-stage";
import { canQuiz } from "./quiz";
import { type Game, QuizHeader, quizFor, startGame } from "./quiz-header";
import {
	allInside,
	namesOn,
	pageName,
	placeOf,
	SCENES,
	sceneFor,
	sceneOf,
} from "./scenes";
import { WordHeader, WordNames } from "./word-header";
import { WordIndex } from "./word-index";

const route = getRouteApi("/");

export function Home() {
	const search = route.useSearch();
	const { bodies, drawn } = route.useLoaderData();
	const navigate = route.useNavigate();
	const router = useRouter();

	const words = React.useMemo(
		() => new Map(bodies.map((body) => [body.slug, toWord(body)])),
		[bodies],
	);
	const word =
		!search.item || !sceneOf.has(search.item)
			? undefined
			: words.get(search.item);
	const at = word ? undefined : search.at;
	const place = word && placeOf(word.slug, search.in, search.page);
	/** The component around the open one, if it was opened from there. */
	const outer = place?.outer ?? null;
	const open = word ? depthKey(word.slug, outer) : null;
	const scene =
		place?.scene ??
		(at ? sceneFor(at, search.page) : undefined) ??
		SCENES.find((s) => s.id === search.page) ??
		SCENES[0];
	const names = namesOn(scene);
	const lit = at && names.includes(at) ? at : null;

	const [game, setGame] = React.useState<Game | null>(null);
	const wantQuiz = Boolean(search.quiz) && !word && canQuiz(names);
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
	const hoverFor = `${scene.id}|${word?.slug ?? ""}|${playing ? 1 : 0}`;
	const [hoverAt, setHoverAt] = React.useState(hoverFor);
	if (hoverAt !== hoverFor) {
		setHoverAt(hoverFor);
		setHovered(null);
	}
	const peek = !word && !playing ? hovered : null;

	const top = React.useRef<HTMLDivElement>(null);

	const stopped = React.useRef(false);
	React.useEffect(() => {
		if (playing || !stopped.current) return;
		stopped.current = false;
		top.current
			?.querySelector<HTMLElement>('.ix a[aria-current="page"]')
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
	const was = React.useRef(open);
	React.useEffect(() => {
		leaving.current = false;
		const before = was.current;
		was.current = open;
		if (before === open || !top.current) return;
		const at = document.activeElement;
		const lost = !at || at === document.body || Boolean(at.closest("[inert]"));
		// Back on the name that led deeper, or else on the title.
		if (before && open === outerOf(before)) {
			const name = open
				? `.pl-lb.sub [data-opens="${slugOf(before)}"]`
				: `.pl-lb.part[data-key="${before}"] a`;
			const focus = () =>
				top.current
					?.querySelector<HTMLElement>(name)
					?.focus({ preventScroll: true });
			if (!open) return focus();
			// The names of an open component's parts come a moment after it.
			const id = requestAnimationFrame(focus);
			return () => cancelAnimationFrame(id);
		}
		if (open && (!before || lost))
			top.current.querySelector<HTMLElement>("h1")?.focus(quietFocus());
	}, [open]);

	/** The address of a component on this page, or of the page itself. */
	const searchFor = (key: string | null) => {
		if (!key) return pageSearch(scene);
		const around = outerOf(key) ?? undefined;
		const item = slugOf(key);
		return {
			item,
			in: around,
			page: sceneOf.get(around ?? item) === scene.id ? undefined : scene.id,
		};
	};

	/** Zooms in to a component, or back up one level. */
	const openPart = (next: string | null) => {
		if (next) {
			// Stepping from part to part is one visit: Back leads up from there.
			const beside = open !== null && outerOf(next) === outer;
			navigate({
				search: searchFor(next),
				replace: beside,
				state: beside ? (old) => old : { fromPage: true },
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
				search: searchFor(outer),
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

	/** The open component and the ones it stands beside, for the arrow keys. */
	const row = outer ? allInside(scene, outer) : names;
	const index = word ? row.indexOf(word.slug) : -1;
	const beside = (step: number) =>
		depthKey(row[(index + step + row.length) % row.length], outer);

	const onKey = React.useEffectEvent((e: KeyboardEvent) => {
		if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
		const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
		// The open part may use the arrows itself, and so may anything outside.
		const at = e.target as Element;
		if (!step || row.length < 2) return;
		if (at.closest(".pl-page,input,textarea,select,[contenteditable]")) return;
		if (at !== document.body && !top.current?.contains(at)) return;
		e.preventDefault();
		openPart(beside(step));
	});
	React.useEffect(() => {
		if (!open) return;
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [open]);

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
							back={`Back to ${outer ? titleOf(outer) : scene.name}`}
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
							<h1>The visual dictionary for web UI</h1>
							{/* The line keeps its room, so nothing moves when it is swapped. */}
							<div className="intro-line" data-peek={peek ? "" : undefined}>
								<p>
									For when you know what you want, but not what it’s called.
								</p>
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
							<PageIndex scene={scene} />
						</div>
					)}
				</div>
				<h2 className="sr-only">{pageName(scene)}</h2>
				<PlateStage
					scene={scene}
					open={open}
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
			</div>
			<WordIndex />
		</div>
	);
}
