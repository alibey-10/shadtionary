import {
	Cancel01Icon,
	GithubIcon,
	Menu01Icon,
	NewTwitterIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Link, useLinkProps, useRouterState } from "@tanstack/react-router";
import * as React from "react";

import { LogoFull } from "@/components/logo";
import { SiteGlass } from "@/components/site-glass";
import { SiteSearch } from "@/components/site-search";
import { ThemeToggle } from "@/components/theme-toggle";
import { urls } from "@/contstants/urls";
import { useStars } from "@/hooks/use-stars";
import { formatStars } from "@/lib/stars";

export const siteLinks = [
	{ to: "/", label: "Components" },
	{ to: "/styles", label: "Styles" },
	{ to: "/text", label: "Text" },
	{ to: "/transitions", label: "Transitions" },
	{ to: "/comparison", label: "Comparisons" },
] as const;

type SiteTo = (typeof siteLinks)[number]["to"];

/** Which header link is the current section, if any. */
export function currentSiteLink(pathname: string): SiteTo | undefined {
	const path = pathname.replace(/\/+$/, "") || "/";
	if (path === "/styles" || path.startsWith("/styles/")) return "/styles";
	if (path === "/text") return "/text";
	if (path === "/transitions" || path.startsWith("/transitions/"))
		return "/transitions";
	if (path === "/comparison" || path.startsWith("/comparison/"))
		return "/comparison";
	if (path === "/" || path.startsWith("/content/")) {
		return "/";
	}
	return undefined;
}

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

function HeaderTools({ stars }: { stars: number | null }) {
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
				{stars === null ? null : (
					<span className="sitehead-stars">
						{formatStars(stars)}
						<span className="sr-only"> stars</span>
					</span>
				)}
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
			<ThemeToggle />
		</>
	);
}

function SiteNav({
	current,
	onChoose,
}: {
	current: SiteTo | undefined;
	onChoose?: () => void;
}) {
	return (
		<nav aria-label="Main">
			{siteLinks.map(({ to, label }) => (
				<SiteNavLink
					key={to}
					to={to}
					current={current === to}
					onChoose={onChoose}
				>
					{label}
				</SiteNavLink>
			))}
		</nav>
	);
}

function SiteNavLink({
	to,
	current,
	onChoose,
	children,
}: {
	to: SiteTo;
	current: boolean;
	onChoose?: () => void;
	children: React.ReactNode;
}) {
	// Link writes aria-current from the path. Set it after, from the section rules.
	const props = useLinkProps({ to });
	return (
		<a
			{...props}
			href={props.href}
			aria-current={current ? "page" : undefined}
			onClick={(event) => {
				props.onClick?.(event);
				// Opened in a new tab, this page and its menu stay as they are.
				if (!(event.metaKey || event.ctrlKey || event.shiftKey)) onChoose?.();
			}}
		>
			{children}
		</a>
	);
}

export function Header({ stars: served }: { stars: number | null }) {
	const stars = useStars(served);
	const [menuOpen, setMenuOpen] = React.useState(false);
	const menu = React.useRef<HTMLDivElement>(null);
	const menuButton = React.useRef<HTMLButtonElement>(null);
	const current = useRouterState({
		select: ({ location, matches }) =>
			matches.some((m) => m.status === "notFound" || m.globalNotFound)
				? undefined
				: currentSiteLink(location.pathname),
	});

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
		<>
			{/* Beside the header, not in it: a bar that sticks below the header
			    lies between the two, and phones place the open search by the window. */}
			<SiteGlass />
			<header className="sitehead">
				<a href="#main" className="sitehead-skip">
					Skip to the page
				</a>
				<Link to="/" className="sitehead-logo" aria-label="Shadtionary home">
					<LogoFull />
				</Link>
				<div className="sitehead-nav">
					<SiteNav current={current} />
				</div>
				<SiteSearch />
				<div className="sitehead-tools">
					<HeaderTools stars={stars} />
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
						<SiteNav current={current} onChoose={() => setMenuOpen(false)} />
						<div className="sitehead-tools">
							<HeaderTools stars={stars} />
						</div>
					</div>
				</div>
			</header>
		</>
	);
}
