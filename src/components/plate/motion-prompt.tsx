import * as React from "react";
import { CopyButton } from "@/components/copy-button";
import type { MotionItem } from "./motion-preview";
import "./motion-prompt.css";

/** What the visitor wants made; styles have a prompt for each. */
export type PromptUse = "page" | "video";

const USES: { use: PromptUse; label: string }[] = [
	{ use: "page", label: "For a web page" },
	{ use: "video", label: "For a video or animation" },
];

const promptFor = (item: MotionItem, use: PromptUse) =>
	(use === "page" && item.pagePrompt) || item.prompt;

/** The words to paste into an AI tool, and for styles which tool they are for. */
export function MotionPrompt({
	item,
	use,
	onUse,
	children,
}: {
	item: MotionItem;
	use: PromptUse;
	onUse: (use: PromptUse) => void;
	/** The copy button, if it belongs next to the words. */
	children?: React.ReactNode;
}) {
	const name = React.useId();
	return (
		<div className="mprompt">
			{item.pagePrompt ? (
				<fieldset>
					<legend className="sr-only">Prompt for {item.name}</legend>
					{USES.map((u) => (
						<label key={u.use}>
							<input
								type="radio"
								name={name}
								className="sr-only"
								checked={u.use === use}
								onChange={() => onUse(u.use)}
							/>
							{u.label}
						</label>
					))}
				</fieldset>
			) : null}
			<div className="mwords">
				{/* Both take up room, so nothing below moves when they are switched. */}
				{(item.pagePrompt ? USES : USES.slice(0, 1)).map((u) => (
					<q
						key={u.use}
						data-off={item.pagePrompt && u.use !== use ? "" : undefined}
					>
						{promptFor(item, u.use)}
					</q>
				))}
			</div>
			{children}
		</div>
	);
}

export function CopyPrompt({
	item,
	use,
	className,
}: {
	item: MotionItem;
	use: PromptUse;
	className: string;
}) {
	return (
		<CopyButton text={promptFor(item, use)} className={className}>
			Copy{" "}
			{item.pagePrompt ? (
				<span className="mwide">{use === "page" ? "web page" : "video"} </span>
			) : null}
			prompt<span className="sr-only"> for {item.name}</span>
		</CopyButton>
	);
}
