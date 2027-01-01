import { Copy01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";
import { CopyButton } from "@/components/copy-button";
import "./prompt-button.css";

type Prompt = { label: string; text: string };
type Prompts = [Prompt, ...Prompt[]];

/** The prompts of a style: for a web page, and for a video. */
export const promptsOf = (style: {
	prompt: string;
	pagePrompt?: string;
}): Prompts => [
	{ label: "For a web page", text: style.pagePrompt ?? style.prompt },
	{ label: "For a video or animation", text: style.prompt },
];

/** What a panel needs above the button, in px. Else it opens below. */
const ROOM = 340;

/**
 * Split primary action: left side copies the prompt, right chevron opens the
 * full prompt text right beneath it, or above. With several prompts, the left side copies
 * the first, and the panel has a copy button for each.
 */
export function PromptButton({
	text,
	label = "Copy prompt",
	align = "end",
	side = "bottom",
	className,
}: {
	text: string | Prompts;
	label?: string;
	/** The side of the button that the panel is in line with. */
	align?: "start" | "end";
	/** `top` for a button near the lower edge of the screen. */
	side?: "top" | "bottom";
	className?: string;
}) {
	const prompts = typeof text === "string" ? [{ label: "Prompt", text }] : text;
	const id = React.useId();
	const wrap = React.useRef<HTMLDivElement>(null);
	const [open, setOpen] = React.useState(false);
	const [placedSide, setPlacedSide] = React.useState<"top" | "bottom">(side);
	const what = prompts.length > 1 ? "prompts" : "prompt";

	return (
		<div
			ref={wrap}
			className={["prompt-split", className].filter(Boolean).join(" ")}
			data-open={open ? "" : undefined}
		>
			<CopyButton text={prompts[0].text} className="prompt-split-copy">
				{label}
			</CopyButton>
			<button
				type="button"
				className="prompt-split-toggle"
				popoverTarget={id}
				aria-expanded={open}
				aria-controls={id}
				aria-label={open ? `Hide ${what}` : `Show ${what}`}
				title={open ? `Hide ${what}` : `Show ${what}`}
			>
				<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
					<path
						d="M3.5 6l4.5 4.5L12.5 6"
						fill="none"
						stroke="currentColor"
						strokeWidth="2"
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
				</svg>
			</button>
			<div
				id={id}
				popover="auto"
				className="prompt-panel"
				data-align={align}
				data-side={placedSide}
				onBeforeToggle={(e) => {
					if (e.newState !== "open" || !wrap.current) return;
					const at = wrap.current.getBoundingClientRect();
					const width = Math.min(480, window.innerWidth - 32);
					const left = Math.max(
						16,
						Math.min(
							align === "start" ? at.left : at.right - width,
							window.innerWidth - width - 16,
						),
					);
					const { style } = e.currentTarget;
					style.setProperty("--x", `${left + window.scrollX}px`);
					const up = side === "top" && at.top > ROOM;
					const nextSide: "top" | "bottom" = up ? "top" : "bottom";
					e.currentTarget.dataset.side = nextSide;
					setPlacedSide(nextSide);
					style.top = up ? "auto" : "";
					// Counted from the lower edge of the first screen of the page.
					style.bottom = up
						? `${document.documentElement.clientHeight - at.top - window.scrollY + 8}px`
						: "";
					style.setProperty("--y", `${at.bottom + window.scrollY + 8}px`);
				}}
				onToggle={(e) => setOpen(e.newState === "open")}
			>
				{prompts.map((prompt) => (
					<div key={prompt.label} className="prompt-panel-item">
						<div className="prompt-panel-head">
							<span className="prompt-panel-label">{prompt.label}</span>
							<CopyButton text={prompt.text} className="prompt-panel-copy">
								<span className="prompt-panel-copy-label">
									<HugeiconsIcon
										icon={Copy01Icon}
										size={14}
										strokeWidth={2}
										aria-hidden="true"
									/>
									Copy
									{prompts.length > 1 ? (
										<span className="sr-only"> the prompt: {prompt.label}</span>
									) : null}
								</span>
							</CopyButton>
						</div>
						<p className="prompt-panel-text">{prompt.text}</p>
					</div>
				))}
			</div>
		</div>
	);
}
