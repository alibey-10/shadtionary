import { Link, useRouterState } from "@tanstack/react-router";

import { SocialLinks, siteLinks } from "@/components/header";
import { LogoFull } from "@/components/logo";
import { guessSearch } from "@/components/plate/links";
import { urls } from "@/contstants/urls";

export function Footer() {
	const page = useRouterState({
		select: ({ location }) =>
			location.pathname === "/" && typeof location.search.page === "string"
				? location.search.page
				: undefined,
	});
	const guessing = useRouterState({
		select: ({ location }) =>
			location.pathname === "/" && Boolean(location.search.quiz),
	});

	return (
		<footer className="sitefoot">
			<div className="sitefoot-about">
				<Link to="/" className="sitehead-logo" aria-label="Shadtionary home">
					<LogoFull />
				</Link>
				<p>
					Built by the creator of{" "}
					<a href={urls.shoogle} target="_blank" rel="noopener noreferrer">
						Shoogle.dev
					</a>
					. &copy; {new Date().getFullYear()} Shadtionary.
				</p>
			</div>
			<nav aria-label="Footer">
				{siteLinks.map(({ to, label }) => (
					<Link key={to} to={to}>
						{label}
					</Link>
				))}
				<Link
					id="guess-names"
					to="/"
					search={guessSearch(page)}
					aria-current={guessing ? "page" : undefined}
				>
					Guess the names
				</Link>
				<a href={urls.githubNewIssue} target="_blank" rel="noopener noreferrer">
					Ask for a missing word
				</a>
			</nav>
			<div className="sitehead-tools">
				<SocialLinks />
			</div>
		</footer>
	);
}
