import {
	Cancel01Icon,
	GithubIcon,
	Menu01Icon,
	NewTwitterIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Link } from "@tanstack/react-router";
import * as React from "react";

import { LogoFull } from "@/components/logo";
import { SiteSearch } from "@/components/site-search";
import { ThemeToggle } from "@/components/theme-toggle";
import { urls } from "@/contstants/urls";

export const siteLinks = [
	{ to: "/", label: "Components" },
	{ to: "/styles", label: "Styles" },
	{ to: "/transitions", label: "Transitions" },
	{ to: "/comparison", label: "Comparisons" },
] as const;

export function SocialLinks() {
	return (
		<>
			<a
				href={urls.github}
				target="_blank"
				rel="noopener noreferrer"
				className="sitehead-icon"
				aria-label="Shadtionary on GitHub"
			>
				<HugeiconsIcon icon={GithubIcon} strokeWidth={2} />
			</a>
			<a
				href={urls.x}
				target="_blank"
				rel="noopener noreferrer"
				className="sitehead-icon"
				aria-label="The creator on X"
			>
				<HugeiconsIcon icon={NewTwitterIcon} strokeWidth={2} />
			</a>
		</>
	);
}

function HeaderTools() {
	return (
		<>
			<a
				href={urls.github}
				target="_blank"
				rel="noopener noreferrer"
				className="sitehead-github"
			>
				<HugeiconsIcon icon={GithubIcon} size={18} strokeWidth={2} />
				<span>GitHub</span>
			</a>
			<ThemeToggle />
			<a
				href={urls.x}
				target="_blank"
				rel="noopener noreferrer"
				className="sitehead-icon"
				aria-label="The creator on X"
			>
				<HugeiconsIcon icon={NewTwitterIcon} strokeWidth={2} />
			</a>
		</>
	);
}

export function Header() {
	const [menuOpen, setMenuOpen] = React.useState(false);
	const menu = React.useRef<HTMLDivElement>(null);
	const menuButton = React.useRef<HTMLButtonElement>(null);

	React.useEffect(() => {
		if (!menuOpen) return;
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key !== "Escape") return;
			setMenuOpen(false);
			menuButton.current?.focus();
		};
		const onOutside = (event: Event) => {
			if (!menu.current?.contains(event.target as Node)) setMenuOpen(false);
		};
		document.addEventListener("keydown", onKeyDown);
		document.addEventListener("pointerdown", onOutside);
		document.addEventListener("focusin", onOutside);
		return () => {
			document.removeEventListener("keydown", onKeyDown);
			document.removeEventListener("pointerdown", onOutside);
			document.removeEventListener("focusin", onOutside);
		};
	}, [menuOpen]);

	return (
		<header className="sitehead">
			<a href="#main" className="sitehead-skip">
				Skip to the page
			</a>
			<Link to="/" className="sitehead-logo" aria-label="Shadtionary home">
				<LogoFull />
			</Link>
			<SiteSearch />
			<div className="sitehead-tools">
				<HeaderTools />
			</div>
			<div ref={menu} className="sitehead-menu">
				<button
					ref={menuButton}
					type="button"
					className="sitehead-icon"
					aria-expanded={menuOpen}
					aria-controls="site-menu"
					aria-label={menuOpen ? "Close the menu" : "Open the menu"}
					onClick={() => setMenuOpen(!menuOpen)}
				>
					<HugeiconsIcon
						icon={menuOpen ? Cancel01Icon : Menu01Icon}
						strokeWidth={2.2}
					/>
				</button>
				<div id="site-menu" className="sitehead-sheet" hidden={!menuOpen}>
					<div className="sitehead-tools">
						<HeaderTools />
					</div>
				</div>
			</div>
		</header>
	);
}
