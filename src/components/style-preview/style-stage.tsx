import * as React from "react";

import { cn } from "@/lib/utils";
import { StyleHero } from "./style-hero";
import { drawDither } from "./styles/dither/draw";

export type StyleItem = {
	slug: string;
	category: string;
	base: number;
	name: string;
	aka: string;
	desc: string;
	/** For an AI animation or video tool. */
	prompt: string;
	/** For restyling a web page. */
	pagePrompt: string;
};

type StyleStageProps = {
	item: StyleItem;
	rate: number;
	paused: boolean;
	className?: string;
};

/**
 * Looping, non-interactive preview of a visual style: the shared hero section
 * (`StyleHero`) in that style. Each style is a folder in `styles`, and most only
 * need CSS and a still drawing; `dither` draws its kite to a canvas each frame.
 */
export function StyleStage({ item, rate, paused, className }: StyleStageProps) {
	const ref = React.useRef<HTMLDivElement>(null);
	/** Seconds the canvas has played, kept while it is paused. */
	const played = React.useRef(0);

	React.useEffect(() => {
		const canvas = ref.current?.querySelector<HTMLCanvasElement>("canvas.cv");
		const ctx = canvas?.getContext("2d");
		if (!canvas || !ctx) return;

		drawDither(ctx, played.current);
		if (paused) return;

		let raf = 0;
		let last = 0;
		const frame = (now: number) => {
			played.current += Math.max(0, Math.min(0.1, (now - last) / 1000)) * rate;
			last = now;
			drawDither(ctx, played.current);
			raf = requestAnimationFrame(frame);
		};

		const observer = new IntersectionObserver((entries) => {
			cancelAnimationFrame(raf);
			if (!entries[entries.length - 1].isIntersecting) return;
			last = performance.now();
			raf = requestAnimationFrame(frame);
		});
		observer.observe(canvas);

		return () => {
			observer.disconnect();
			cancelAnimationFrame(raf);
		};
	}, [rate, paused]);

	return (
		<div
			ref={ref}
			role="img"
			aria-label={`A hero section in the ${item.name} style`}
			className={cn("sty", `s-${item.slug}`, className)}
			style={{ "--base": `${item.base}s` } as React.CSSProperties}
		>
			<StyleHero slug={item.slug} />
		</div>
	);
}
