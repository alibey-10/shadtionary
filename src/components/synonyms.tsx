import "./synonyms.css";

export type SynonymsProps = {
	items: readonly string[];
	variant?: "chips" | "inline";
	label?: string | false;
	max?: number;
	className?: string;
};

/**
 * Quiet, tertiary display of other names for a word. Uses explicit classes
 * only (never bare tag selectors) so Cut markup is never affected.
 */
export function Synonyms({
	items,
	variant = "chips",
	label = "Also called",
	max,
	className,
}: SynonymsProps) {
	const list = max === undefined ? items : items.slice(0, max);
	if (!list.length) return null;

	const classes = [variant === "chips" ? "syn-chips" : "syn-inline", className]
		.filter(Boolean)
		.join(" ");

	if (variant === "inline") {
		return (
			<span className={classes}>
				{label ? <span className="syn-label">{label} </span> : null}
				{list.join(", ")}
			</span>
		);
	}

	return (
		<div className={classes}>
			{label ? <span className="syn-label">{label}</span> : null}
			<ul className="syn-list" aria-label={label || "Other names"}>
				{list.map((name) => (
					<li key={name} className="syn-chip">
						{name}
					</li>
				))}
			</ul>
		</div>
	);
}
