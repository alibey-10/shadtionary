import * as React from "react";
import { CopyButton } from "@/components/copy-button";
import "./prompt-button.css";

/**
 * Split primary action: left side copies the prompt, right chevron opens the
 * full prompt text right beneath it.
 */
export function PromptButton({
	text,
	label = "Copy prompt",
	className,
}: {
	text: string;
	label?: string;
	className?: string;
}) {
	const id = React.useId();
	const wrap = React.useRef<HTMLDivElement>(null);
	const [open, setOpen] = React.useState(false);

	return (
		<div
			ref={wrap}
			className={["prompt-split", className].filter(Boolean).join(" ")}
			data-open={open ? "" : undefined}
		>
			<CopyButton text={text} className="prompt-split-copy">
				{label}
			</CopyButton>
			<button
				type="button"
				className="prompt-split-toggle"
				popoverTarget={id}
				aria-expanded={open}
				aria-controls={id}
				aria-label={open ? "Hide prompt" : "Show prompt"}
				title={open ? "Hide prompt" : "Show prompt"}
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
				onBeforeToggle={(e) => {
					if (e.newState !== "open" || !wrap.current) return;
					const at = wrap.current.getBoundingClientRect();
					const width = Math.min(480, window.innerWidth - 32);
					const left = Math.max(
						16,
						Math.min(at.right - width, window.innerWidth - width - 16),
					);
					const { style } = e.currentTarget;
					style.setProperty("--x", `${left + window.scrollX}px`);
					style.setProperty("--y", `${at.bottom + window.scrollY + 8}px`);
				}}
				onToggle={(e) => setOpen(e.newState === "open")}
			>
				<div className="prompt-panel-head">
					<span className="prompt-panel-label">Prompt</span>
					<CopyButton text={text} className="prompt-panel-copy">
						Copy
					</CopyButton>
				</div>
				<p className="prompt-panel-text">{text}</p>
			</div>
		</div>
	);
}
