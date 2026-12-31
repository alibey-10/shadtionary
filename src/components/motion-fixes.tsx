import { Copy01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";
import { CopyButton } from "@/components/copy-button";
import type { MotionFix } from "@/lib/motion-notes.functions";
import "./motion-fixes.css";

/** Common mistakes with a transition, and one-click follow-up sentences to copy. */
export function MotionFixes({ fixes }: { fixes: MotionFix[] }) {
	const [selected, setSelected] = React.useState(0);
	const active = fixes[selected] ?? fixes[0];
	if (!active) return null;

	return (
		<div className="mfix">
			<p className="mfix-lead">
				Pick what feels off and paste the line back into your AI tool.
			</p>
			<div className="mfix-list">
				{fixes.map((fix, i) => (
					<button
						key={fix.problem}
						type="button"
						className="mfix-btn"
						aria-pressed={i === selected}
						onClick={() => setSelected(i)}
					>
						{fix.problem}
					</button>
				))}
			</div>
			<div className="mfix-out">
				<p className="mfix-prompt">{active.prompt}</p>
				<CopyButton
					key={active.problem}
					text={active.prompt}
					className="pbtn small mfix-copy"
				>
					<span className="mfix-copy-label">
						<HugeiconsIcon
							icon={Copy01Icon}
							size={14}
							strokeWidth={2}
							aria-hidden="true"
						/>
						Copy fix
					</span>
				</CopyButton>
			</div>
		</div>
	);
}
