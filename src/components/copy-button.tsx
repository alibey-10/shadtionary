import * as React from "react";

/** Copies `text`; the label says so for a moment, without changing its size. */
export function CopyButton({
	text,
	className,
	children,
}: {
	text: string;
	className?: string;
	children: React.ReactNode;
}) {
	const [state, setState] = React.useState<"idle" | "copied" | "failed">(
		"idle",
	);

	React.useEffect(() => {
		if (state === "idle") return;
		const id = setTimeout(() => setState("idle"), 1800);
		return () => clearTimeout(id);
	}, [state]);

	const said =
		state === "idle" ? "" : state === "copied" ? "Copied" : "Could not copy";
	return (
		<>
			<button
				type="button"
				className={className}
				onClick={async () => {
					try {
						await navigator.clipboard.writeText(text);
						setState("copied");
					} catch {
						setState("failed");
					}
				}}
			>
				<span className="grid justify-items-center *:[grid-area:1/1]">
					<span className={said ? "invisible" : undefined}>{children}</span>
					{said ? <span>{said}</span> : null}
				</span>
			</button>
			<span className="sr-only" aria-live="polite">
				{said}
			</span>
		</>
	);
}
