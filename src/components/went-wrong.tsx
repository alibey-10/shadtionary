import type { ErrorComponentProps } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

/** In place of a page that could not be loaded or drawn; the header stays. */
export function WentWrong({ error }: ErrorComponentProps) {
	const offline = typeof navigator !== "undefined" && !navigator.onLine;
	return (
		<div className="lost" role="alert">
			<h1>This page did not load</h1>
			<p>
				{offline
					? "You seem to be offline. Reload the page once you are back online."
					: "Part of it could not be fetched. Reloading usually fixes that."}
			</p>
			{import.meta.env.DEV ? <code>{error.message}</code> : null}
			<div className="lost-buttons">
				<Button type="button" size="lg" onClick={() => location.reload()}>
					Reload the page
				</Button>
			</div>
		</div>
	);
}
