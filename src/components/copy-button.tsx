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
	const [done, setDone] = React.useState<{ text: string; ok: boolean } | null>(
		null,
	);

	React.useEffect(() => {
		if (!done) return;
		const id = setTimeout(() => setDone(null), 1800);
		return () => clearTimeout(id);
	}, [done]);

	// It may get another text meanwhile, which is not copied yet.
	const said = done?.text !== text ? "" : done.ok ? "Copied" : "Could not copy";
	return (
		<>
			<button
				type="button"
				className={className}
				onClick={async () => {
					try {
						await navigator.clipboard.writeText(text);
						setDone({ text, ok: true });
					} catch {
						setDone({ text, ok: false });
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
