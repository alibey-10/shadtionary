export function Arrow({ flip = false }: { flip?: boolean }) {
	return (
		<svg
			viewBox="0 0 20 20"
			width="18"
			aria-hidden="true"
			style={flip ? { transform: "scaleX(-1)" } : undefined}
		>
			<path
				d="M3 10h13M11 5l5 5-5 5"
				fill="none"
				stroke="currentColor"
				strokeWidth="2.2"
			/>
		</svg>
	);
}

/** Up and to the right: leads to another website. */
export function ArrowOut() {
	return (
		<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
			<path
				d="M4.5 11.5l7-7M5.5 4.5h6v6"
				fill="none"
				stroke="currentColor"
				strokeWidth="1.8"
			/>
		</svg>
	);
}
