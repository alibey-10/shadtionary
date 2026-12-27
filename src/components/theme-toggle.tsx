import { THEME_KEYS, useTheme } from "@/hooks/use-theme";

export function ThemeToggle() {
	const { theme, toggleTheme } = useTheme();
	const label = theme === "dark" ? "Use light colors" : "Use dark colors";

	return (
		<button
			type="button"
			className="sitehead-icon"
			onClick={toggleTheme}
			aria-label={label}
			aria-keyshortcuts={THEME_KEYS}
			title={`${label} (${THEME_KEYS})`}
		>
			<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
				<circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
				<path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" />
			</svg>
		</button>
	);
}
