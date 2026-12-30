import { Link } from "@tanstack/react-router";
import "./crumbs.css";

/**
 * Above the title of a style, transition or comparison: its list, and its
 * category there.
 */
export function Crumbs({
	to,
	title,
	category,
}: {
	to: "/styles" | "/transitions" | "/comparison";
	title: string;
	category?: { id: string; name: string };
}) {
	return (
		<nav className="sitecrumbs" aria-label="Breadcrumbs">
			<ol>
				<li>
					<Link to={to}>{title}</Link>
				</li>
				{category ? (
					<li>
						<Link to={to} hash={category.id}>
							{category.name}
						</Link>
					</li>
				) : null}
			</ol>
		</nav>
	);
}
