import { Link } from "@tanstack/react-router";
import * as React from "react";
import { Synonyms } from "@/components/synonyms";
import { clueFor, titleOf, type Word } from "@/lib/words";
import type { Quiz } from "./plate-stage";
import { canQuiz, makeRound, type Question } from "./quiz";
import { namesOn, SCENES, type Scene } from "./scenes";

export type Game = {
	page: string;
	round: Question[];
	/** Which question; past the last one is the result. */
	at: number;
	/** Wrong picks for this question. */
	wrong: string[];
	answered: boolean;
	/** Parts that were not named right the first time. */
	missed: string[];
};

export const startGame = (scene: Scene): Game => ({
	page: scene.id,
	round: makeRound(namesOn(scene)),
	at: 0,
	wrong: [],
	answered: false,
	missed: [],
});

/** What the labelled page has to show for the current question. */
export function quizFor({ round, at, wrong, answered }: Game): Quiz {
	const over = at >= round.length;
	const known = new Set(
		round.slice(0, answered ? at + 1 : at).map((q) => q.answer),
	);
	return {
		ask: over ? null : round[at].answer,
		wrong: answered || over ? null : (wrong.at(-1) ?? null),
		named: (slug) => over || known.has(slug),
	};
}

/** Asks for the name of the part that is outlined on the page. */
export function QuizHeader({
	game,
	setGame,
	words,
	scene,
	onScene,
	onStop,
}: {
	game: Game;
	setGame: (game: Game) => void;
	words: Map<string, Word>;
	scene: Scene;
	onScene: (scene: Scene) => void;
	onStop: () => void;
}) {
	const { round, at, wrong, answered, missed } = game;
	const box = React.useRef<HTMLDivElement>(null);
	const question = round[at];
	const word = question && words.get(question.answer);
	const done = round.slice(0, answered ? at + 1 : at);
	const right = done.filter((q) => !missed.includes(q.answer)).length;
	const last = wrong.at(-1);

	// The button that was used is gone after each step, so move on to the next.
	// biome-ignore lint/correctness/useExhaustiveDependencies: runs at each step
	React.useEffect(() => {
		box.current
			?.querySelector<HTMLElement>(".answers button")
			?.focus({ preventScroll: true });
	}, [at, answered, round]);

	const pick = (slug: string) => {
		if (slug === question.answer) return setGame({ ...game, answered: true });
		setGame({
			...game,
			wrong: [...wrong, slug],
			missed: wrong.length ? missed : [...missed, question.answer],
		});
	};
	const others = SCENES.filter((s) => s !== scene && canQuiz(namesOn(s)));
	const next = others[SCENES.indexOf(scene) % others.length];

	return (
		<div ref={box} className="quiz">
			{question ? (
				<>
					<div className="ask" aria-live="polite">
						<h1>
							{answered
								? `Yes, ${titleOf(question.answer)}`
								: "What is this part called?"}
						</h1>
						{answered ? (
							word?.aka.length ? (
								<Synonyms
									items={word.aka}
									variant="chips"
									className="quiz-aka"
								/>
							) : null
						) : (
							<p>{word && clueFor(word)}</p>
						)}
						{last && !answered ? (
							<p className="miss">
								Not {titleOf(last)}. That one is outlined too now, so you can
								compare.
							</p>
						) : null}
					</div>
					<p className="score">
						<b>
							{at + 1} of {round.length}
						</b>
						<span>{right} right the first time</span>
					</p>
					<div className="answers">
						{answered ? (
							<button
								type="button"
								className="pbtn solid"
								onClick={() =>
									setGame({ ...game, at: at + 1, wrong: [], answered: false })
								}
							>
								{at + 1 < round.length ? "Next part" : "See how you did"}
							</button>
						) : (
							question.options.map((slug) => (
								<button
									key={slug}
									type="button"
									className="pbtn"
									aria-disabled={wrong.includes(slug) || undefined}
									onClick={() => !wrong.includes(slug) && pick(slug)}
								>
									{titleOf(slug)}
								</button>
							))
						)}
					</div>
				</>
			) : (
				<>
					<div className="ask" aria-live="polite">
						<h1>
							You knew {right} of {round.length}
						</h1>
						{missed.length ? (
							<p>
								Have another look at{" "}
								{missed.map((slug, i) => (
									<React.Fragment key={slug}>
										{i ? ", " : ""}
										<Link to="/" search={{ item: slug, page: scene.id }}>
											{titleOf(slug)}
										</Link>
									</React.Fragment>
								))}
							</p>
						) : (
							<p>You can name every part you were asked about.</p>
						)}
					</div>
					<div className="answers">
						<button
							type="button"
							className="pbtn solid"
							onClick={() => onScene(next)}
						>
							Try the {next.name} page
						</button>
						<button
							type="button"
							className="pbtn"
							onClick={() => setGame(startGame(scene))}
						>
							Play again
						</button>
					</div>
				</>
			)}
			<button type="button" className="textbtn stop" onClick={onStop}>
				{question
					? "Stop and show the names"
					: `Back to the ${scene.name} page`}
			</button>
		</div>
	);
}
