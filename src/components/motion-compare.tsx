import { PauseIcon, PlayIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Link } from "@tanstack/react-router";
import * as React from "react";
import { Arrow } from "@/components/arrow";
import {
	MotionPreview,
	rest,
	restart,
} from "@/components/plate/motion-preview";
import { useNear } from "@/hooks/use-near";
import { firstSentence } from "@/lib/entry-motion";
import { MOTION, type MotionItem } from "@/lib/motion";
import { motionUrlSlug } from "@/lib/motion-urls";
import "./motion-compare.css";

/** Side-by-side synced comparison between a transition and its look-alikes. */
export function MotionCompare({
	item,
	confused,
}: {
	item: MotionItem;
	confused: { slug: string; text: string }[];
}) {
	const pairs = confused
		.map(({ slug, text }) => {
			const other = MOTION.transitions.items.find(
				(entry) => entry.slug === slug,
			);
			return other ? { item: other, text } : null;
		})
		.filter((entry): entry is { item: MotionItem; text: string } =>
			Boolean(entry),
		);

	const [selected, setSelected] = React.useState(0);
	const [playing, setPlaying] = React.useState(false);
	const [slow, setSlow] = React.useState(false);
	const rate = slow ? 0.5 : 1;
	const [ref, near] = useNear<HTMLDivElement>(false);
	const leftRef = React.useRef<HTMLDivElement>(null);
	const rightRef = React.useRef<HTMLDivElement>(null);

	const active = pairs[selected] ?? pairs[0];
	const other = active?.item;

	const prev = React.useRef({ playing: false, slug: other?.slug ?? "" });
	// biome-ignore lint/correctness/useExhaustiveDependencies: rate triggers a re-sync when toggled while playing
	React.useLayoutEffect(() => {
		if (!other) return;
		if (!near) {
			prev.current = { playing: false, slug: other.slug };
			return;
		}
		if (playing) {
			restart(leftRef.current);
			restart(rightRef.current);
		} else if (!prev.current.playing && prev.current.slug !== other.slug) {
			rest(leftRef.current, item);
			rest(rightRef.current, other);
		}
		prev.current = { playing, slug: other.slug };
	}, [near, playing, item, other, rate]);

	if (!active || !other) return null;

	return (
		<div ref={ref} className="mcmp">
			<div className="mcmp-bar">
				<fieldset className="pseg mcmp-pairs">
					<legend className="sr-only">Look-alike to compare</legend>
					{pairs.map((pair, i) => (
						<button
							key={pair.item.slug}
							type="button"
							aria-pressed={i === selected}
							onClick={() => setSelected(i)}
						>
							{pair.item.name}
						</button>
					))}
				</fieldset>
				<div className="mcmp-ctrls">
					<button
						type="button"
						className="pbtn small"
						aria-pressed={playing}
						onClick={() => setPlaying((p) => !p)}
					>
						<HugeiconsIcon
							icon={playing ? PauseIcon : PlayIcon}
							size={14}
							strokeWidth={2.2}
							aria-hidden="true"
						/>
						{playing ? "Pause" : "Play together"}
					</button>
					<button
						type="button"
						className="pbtn small mcmp-slow"
						aria-pressed={slow}
						onClick={() => setSlow((s) => !s)}
					>
						Slow ½×
					</button>
				</div>
			</div>
			<ul className="mcmp-grid">
				<li className="mcmp-card">
					<div className="mcmp-head">
						<span className="mcmp-name">{item.name}</span>
						<span className="mcmp-ms">
							{item.ms ? `${item.ms} ms` : "Scroll"}
						</span>
					</div>
					<div className="mcmp-shot">
						{near ? (
							<MotionPreview
								ref={leftRef}
								kind="transitions"
								slug={item.slug}
								paused={!playing}
								rate={rate}
							/>
						) : (
							<div className="mprev" />
						)}
					</div>
					<p className="mcmp-note">{firstSentence(item.desc)}</p>
				</li>
				<li className="mcmp-card">
					<div className="mcmp-head">
						<Link
							to="/transitions/$slug"
							params={{ slug: motionUrlSlug("transitions", other) }}
							className="mcmp-name mcmp-link"
						>
							{other.name}
							<Arrow />
						</Link>
						<span className="mcmp-ms">
							{other.ms ? `${other.ms} ms` : "Scroll"}
						</span>
					</div>
					<div className="mcmp-shot">
						{near ? (
							<MotionPreview
								ref={rightRef}
								kind="transitions"
								slug={other.slug}
								paused={!playing}
								rate={rate}
							/>
						) : (
							<div className="mprev" />
						)}
					</div>
					<p className="mcmp-note">{active.text}</p>
				</li>
			</ul>
		</div>
	);
}
