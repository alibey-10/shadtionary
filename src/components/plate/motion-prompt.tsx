import * as React from "react";
import { CopyButton } from "@/components/copy-button";
import type { MotionItem } from "./motion-preview";
import "./motion-prompt.css";

/** What the visitor wants made; styles have a prompt for each. */
export type PromptUse = "page" | "video";

const USES: PromptUse[] = ["page", "video"];

const promptFor = (item: MotionItem, use: PromptUse) =>
	(use === "page" && item.pagePrompt) || item.prompt;

/** Which tool the prompts are for. Radios, so that the arrow keys switch. */
export function UseSwitch({
	legend,
	labels,
	use,
	onUse,
	className,
}: {
	legend: string;
	labels: Record<PromptUse, string>;
	use: PromptUse;
	onUse: (use: PromptUse) => void;
	className?: string;
}) {
	const name = React.useId();
	return (
		<fieldset className={className}>
			<legend className="sr-only">{legend}</legend>
			{USES.map((u) => (
				<label key={u}>
					<input
						type="radio"
						name={name}
						className="sr-only"
						checked={u === use}
						onChange={() => onUse(u)}
					/>
					{labels[u]}
				</label>
			))}
		</fieldset>
	);
}

/** The words to paste into an AI tool. */
export function MotionPrompt({
	item,
	use,
	choice,
	children,
}: {
	item: MotionItem;
	use: PromptUse;
	/** A UseSwitch, where the choice is made next to the words. */
	choice?: React.ReactNode;
	/** The copy button, if it belongs next to the words. */
	children?: React.ReactNode;
}) {
	return (
		<div className="mprompt">
			{choice}
			<div className="mwords">
				{/* Both take up room, so nothing below moves when they are switched. */}
				{(item.pagePrompt ? USES : USES.slice(0, 1)).map((u) => (
					<q key={u} data-off={item.pagePrompt && u !== use ? "" : undefined}>
						{promptFor(item, u)}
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
