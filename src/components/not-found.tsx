import { Link, useLocation } from "@tanstack/react-router";
import * as React from "react";

import { linkTo } from "@/components/plate/links";
import { SEARCH_INPUT_ID } from "@/components/site-search";
import { buttonVariants } from "@/components/ui/button";
import type { Hit } from "@/lib/search";
import { cn } from "@/lib/utils";

/** "/content/modal-dialog" was probably about "modal dialog". */
const wordsIn = (pathname: string) => {
	const last = pathname.split("/").filter(Boolean).at(-1) ?? "";
	try {
		return decodeURIComponent(last).replace(/[-_+.]+/g, " ");
	} catch {
		return last;
	}
};

export function NotFound() {
	const { pathname } = useLocation();
	const [hits, setHits] = React.useState<Hit[]>([]);

	React.useEffect(() => {
		let current = true;
		void import("@/lib/search").then(({ search }) => {
			if (!current) return;
			const { hits } = search(wordsIn(pathname));
			setHits(hits.filter(({ score }) => score >= 30).slice(0, 3));
		});
		return () => {
			current = false;
		};
	}, [pathname]);

	return (
		<div className="lost">
			<div className="lost-plate" aria-hidden="true">
				<span className="lost-page">404</span>
				<span className="lost-line" />
				<span className="lost-name">?</span>
			</div>
			<h1>There is no page here</h1>
			<p>
				The address <code>{pathname}</code> may be old or mistyped.
			</p>
			{hits.length ? (
				<div className="lost-near">
					<p>Were you looking for one of these?</p>
					<ul>
						{hits.map(({ item, via }) => (
							<li key={`${item.kind}-${item.slug}`}>
								<Link {...linkTo(item)}>{item.title}</Link>
								{via ? ` (also called ${via})` : null}
							</li>
						))}
					</ul>
				</div>
			) : null}
			<div className="lost-buttons">
				<button
					type="button"
					className={cn(buttonVariants({ size: "lg" }))}
					onClick={() => document.getElementById(SEARCH_INPUT_ID)?.focus()}
				>
					Search the dictionary
				</button>
				<Link
					to="/"
					className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
				>
					Go to the home page
				</Link>
			</div>
		</div>
	);
}
