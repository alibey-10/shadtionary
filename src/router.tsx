import { createRouter as createTanStackRouter } from "@tanstack/react-router";
import { WentWrong } from "./components/went-wrong";
import { routeTree } from "./routeTree.gen";

export function getRouter() {
	const router = createTanStackRouter({
		routeTree,
		scrollRestoration: true,
		// The page itself scrolls smoothly; a new page should just be at the top.
		scrollRestorationBehavior: "instant",
		defaultPreload: "intent",
		// All of it is text that only changes with a new version of the site.
		defaultStaleTime: Number.POSITIVE_INFINITY,
		defaultPreloadStaleTime: Number.POSITIVE_INFINITY,
		defaultErrorComponent: WentWrong,
	});

	return router;
}

declare module "@tanstack/react-router" {
	interface Register {
		router: ReturnType<typeof getRouter>;
	}
}
