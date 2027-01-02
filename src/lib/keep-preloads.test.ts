// @vitest-environment jsdom
import {
	createLazyRoute,
	createMemoryHistory,
	createRootRoute,
	createRoute,
	createRouter,
} from "@tanstack/react-router";
import { afterEach, expect, it, vi } from "vitest";
import { keepPreloads } from "./keep-preloads";

afterEach(() => vi.restoreAllMocks());

it("finishes a preload when another page is shown meanwhile", async () => {
	const error = vi.spyOn(console, "error").mockImplementation(() => {});
	let arrive = () => {};
	const code = new Promise<void>((resolve) => {
		arrive = resolve;
	});
	const root = createRootRoute();
	const page = <const Path extends string>(path: Path) =>
		createRoute({ getParentRoute: () => root, path });
	const slow = page("/text").lazy(() =>
		code.then(() => createLazyRoute("/text/")({}) as never),
	);
	const router = createRouter({
		routeTree: root.addChildren([page("/"), page("/styles"), slow]),
		history: createMemoryHistory({ initialEntries: ["/"] }),
	});
	keepPreloads(router);
	const cached = () =>
		router.stores.cachedMatches
			.get()
			.find((match) => (match.routeId as string) === "/text");

	await router.load();
	const preload = router.preloadRoute({ to: "/text" });
	await vi.waitFor(() => expect(cached()?.status).toBe("pending"));
	await router.navigate({ to: "/styles" });
	arrive();

	await preload;

	expect(error).not.toHaveBeenCalled();
	expect(cached()?.status).toBe("success");

	// Once it is done, the router tidies it up as before.
	await router.navigate({ to: "/" });
	expect(cached()).toBeUndefined();
});
