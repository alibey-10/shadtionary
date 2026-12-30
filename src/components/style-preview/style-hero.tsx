import type * as React from "react";

import { cn } from "@/lib/utils";
import { STYLE_ART } from "./style-art";
import { Kite, LOGO } from "./style-kite";

/** The words of the hero. Every style shows exactly these. */
const BRAND = "Updraft";
const LINKS = ["Lessons", "Prices", "The beach"];
const TITLE = ["Learn to fly", "in a day"];
const TEXT =
	"Come on a Saturday with nothing but a jacket. By lunch you are holding the line.";
const ACTIONS = ["Book a lesson", "See prices"];

/**
 * The one hero section that every style is shown on: the same navigation,
 * headline, text, buttons and kite, so that only the style differs. The style
 * dresses it in `styles/{slug}/style.css`, and may put its own drawing of the
 * kite, and layers behind and in front of the page, in `styles/{slug}/art.tsx`.
 */
export function StyleHero({ slug }: { slug: string }) {
	const { back, kite, front } = STYLE_ART[slug] ?? {};
	return (
		<>
			{back}
			<div className="sh">
				<div className="sh-nav">
					<span className="sh-logo">
						<svg viewBox="0 0 12 14" aria-hidden="true">
							<path d={LOGO} />
						</svg>
						{BRAND}
					</span>
					{LINKS.map((link) => (
						<span key={link} className="sh-link">
							{link}
						</span>
					))}
				</div>
				<div className="sh-art">{kite ?? <Kite />}</div>
				<div className="sh-copy">
					<Title />
					<span className="sh-text">{TEXT}</span>
					<span className="sh-acts">
						{ACTIONS.map((action, i) => (
							<span key={action} className={cn("sh-btn", i > 0 && "alt")}>
								{action}
							</span>
						))}
					</span>
				</div>
			</div>
			{front}
		</>
	);
}

/** Every letter has its number in `--i`, for styles that move or cut them. */
function Title() {
	let i = 0;
	return (
		<span className="sh-title">
			<span className="sh-run" data-text={TITLE.join(" ")}>
				{TITLE.map((line) => (
					<span key={line} className="sh-line">
						{line.split(" ").map((word) => (
							<span key={word} className="sh-word">
								{[...word].map((letter) => {
									const at = i++;
									return (
										<span
											key={at}
											className="sh-l"
											style={{ "--i": at } as React.CSSProperties}
										>
											{letter}
										</span>
									);
								})}
							</span>
						))}
					</span>
				))}
			</span>
		</span>
	);
}
