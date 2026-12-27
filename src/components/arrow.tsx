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
