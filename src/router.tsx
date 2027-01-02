import { createRouter as createTanStackRouter } from "@tanstack/react-router";
import { WentWrong } from "./components/went-wrong";
import { keepPreloads } from "./lib/keep-preloads";
import { setUpPageMotion, watchVisitor } from "./lib/page-motion";
import { routeTree } from "./routeTree.gen";

export function getRouter() {
	watchVisitor();
	const router = createTanStackRouter({
		routeTree,
		scrollRestoration: true,
		// The page itself scrolls smoothly; a new page should just be there,
		// at its top or at the section that was asked for.
		scrollRestorationBehavior: "instant",
		defaultHashScrollIntoView: { behavior: "instant" },
		defaultPreload: "intent",
		// All of it is text that only changes with a new version of the site.
		defaultStaleTime: Number.POSITIVE_INFINITY,
		defaultPreloadStaleTime: Number.POSITIVE_INFINITY,
		defaultErrorComponent: WentWrong,
	});
	keepPreloads(router);
	setUpPageMotion(router);

	return router;
}

declare module "@tanstack/react-router" {
	interface Register {
		router: ReturnType<typeof getRouter>;
	}
}
