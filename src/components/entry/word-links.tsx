import { Link } from "@tanstack/react-router";

/** Words of the dictionary, each with what it is, as the parts of an entry. */
export function WordLinks({
	to,
	words,
}: {
	to: "/content/$slug" | "/transitions/$slug";
	words: { slug: string; name: string; text: string }[];
}) {
	return (
		<dl className="ent-rows">
			{words.map(({ slug, name, text }) => (
				<div key={slug}>
					<dt>
						<Link to={to} params={{ slug }} className="ent-link ent-word">
							{name}
						</Link>
					</dt>
					<dd>{text}</dd>
				</div>
			))}
		</dl>
	);
}
