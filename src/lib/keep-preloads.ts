import type { AnyRouter } from "@tanstack/react-router";

/**
 * Keeps a page that is still being preloaded when another page is shown.
 *
 * At that moment the router (1.171) empties its cache of every page without a
 * loader, also of one whose code is still on its way. The preload then ends with
 * "Cannot read properties of undefined (reading '_nonReactive')". Newer versions
 * load in another way; if the test passes without this, it can go.
 */
export function keepPreloads(router: AnyRouter) {
	const clear = router.clearExpiredCache;
	router.clearExpiredCache = () => {
		const { stores } = router;
		const running = stores.cachedMatches
			.get()
			.filter((match) => match._nonReactive.loadPromise?.status === "pending");
		clear();
		const kept = stores.cachedMatches.get();
		const lost = running.filter(({ id }) => !kept.some((m) => m.id === id));
		if (lost.length) stores.setCached([...kept, ...lost]);
	};
}
