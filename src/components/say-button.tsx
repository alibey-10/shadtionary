import { VolumeHighIcon, VolumeMute02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";
import "./say-button.css";

/** Recorded by `scripts/pronounce`. */
export const clipOf = (slug: string) => `/say/styles/${slug}.mp3`;

/*
 * A clip is fetched whole and played from memory: Safari asks for audio in
 * pieces, which static files on Cloudflare do not come in.
 */
const clips = new Map<string, Promise<string>>();
function load(slug: string) {
	const known = clips.get(slug);
	if (known) return known;
	const clip = fetch(clipOf(slug)).then(async (answer) => {
		if (!answer.ok) throw new Error(`No clip for ${slug}: ${answer.status}`);
		return URL.createObjectURL(await answer.blob());
	});
	clips.set(slug, clip);
	// Another try next time.
	clip.catch(() => clips.delete(slug));
	return clip;
}

/** How long the mouse rests on a button before it speaks, not just crosses it. */
const REST = 100;

type State = "idle" | "playing" | "failed";

/*
 * One player for all buttons: a new name cuts off the one before, and a browser
 * that wants a click before it plays anything only wants it once.
 */
let player: HTMLAudioElement | undefined;
let hush = () => {};

/** Says a name, and returns what stops it. `asked` if someone pressed the button. */
function speak(slug: string, show: (state: State) => void, asked: boolean) {
	hush();
	player ??= new Audio();
	const audio = player;
	// Safari only lets a player speak later if it was touched during the click.
	audio.load();
	let over = false;
	const finish = (state: State) => {
		if (over) return;
		over = true;
		show(state);
	};
	const stop = () => {
		if (over) return;
		finish("idle");
		audio.pause();
	};
	hush = stop;
	load(slug)
		.then(async (clip) => {
			// The visitor has moved on in the meantime.
			if (over) return;
			audio.src = clip;
			// Also fires at the end. A late one from the name before is not ours.
			audio.onpause = () => audio.paused && finish("idle");
			await audio.play();
			if (!over) show("playing");
		})
		// Nobody waits for a name that comes by itself, so it fails in silence.
		.catch(() => finish(asked ? "failed" : "idle"));
	return stop;
}

/** Says the name of a style, when it is pointed at or pressed. */
export function SayButton({
	slug,
	name,
	onSwitch = false,
	className,
}: {
	slug: string;
	name: string;
	/** Also says the new name when `slug` changes, but not the first one. */
	onSwitch?: boolean;
	className?: string;
}) {
	const [state, setState] = React.useState<State>("idle");
	const stop = React.useRef(() => {});
	const rest = React.useRef(0);
	React.useEffect(
		() => () => {
			window.clearTimeout(rest.current);
			stop.current();
		},
		[],
	);

	const last = React.useRef(slug);
	React.useEffect(() => {
		if (last.current === slug) return;
		last.current = slug;
		window.clearTimeout(rest.current);
		if (onSwitch) stop.current = speak(slug, setState, false);
	}, [slug, onSwitch]);

	React.useEffect(() => {
		if (state !== "failed") return;
		const id = setTimeout(() => setState("idle"), 1800);
		return () => clearTimeout(id);
	}, [state]);

	// On its way before the click, so that it speaks at once.
	const prepare = () => {
		load(slug).catch(() => {});
	};

	const failed = state === "failed";
	return (
		<>
			<button
				type="button"
				className={["pbtn say", className].filter(Boolean).join(" ")}
				data-state={state}
				aria-label={`Hear how to say ${name}`}
				title={failed ? "Could not play" : "Hear how to say it"}
				onPointerEnter={(e) => {
					prepare();
					// A finger that touches it is about to press it.
					if (e.pointerType !== "mouse") return;
					const button = e.currentTarget;
					rest.current = window.setTimeout(() => {
						if (button.dataset.state === "playing") return;
						stop.current = speak(slug, setState, false);
					}, REST);
				}}
				onPointerLeave={() => window.clearTimeout(rest.current)}
				onPointerDown={prepare}
				onFocus={prepare}
				onClick={() => {
					window.clearTimeout(rest.current);
					// It was pointed at first, and is already saying it.
					if (state === "playing") return;
					stop.current = speak(slug, setState, true);
				}}
			>
				<HugeiconsIcon
					icon={failed ? VolumeMute02Icon : VolumeHighIcon}
					size={18}
					strokeWidth={2}
					aria-hidden="true"
				/>
			</button>
			<span className="sr-only" aria-live="polite">
				{failed ? "Could not play" : ""}
			</span>
		</>
	);
}
