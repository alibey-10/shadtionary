import { Link } from "@tanstack/react-router";

import { SocialLinks, siteLinks } from "@/components/header";
import { LogoFull } from "@/components/logo";
import { urls } from "@/contstants/urls";

export function Footer() {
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
