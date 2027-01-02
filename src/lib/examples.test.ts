import { describe, expect, it } from "vitest";
import entries from "@/contstants/data.json";
import { examplesUrl } from "./examples";

const params = (slug: string) =>
	Object.fromEntries(new URL(examplesUrl(slug)).searchParams);

describe("examplesUrl", () => {
	it("opens the component's own category on Explore", () => {
		expect(params("dialog")).toMatchObject({ tab: "explore", kw: "dialog" });
		expect(params("input-otp")).toMatchObject({ tab: "explore", kw: "otp" });
	});

	it("searches for the component if it has no category", () => {
		expect(params("drawer")).toMatchObject({ tab: "search", q: "drawer" });
		expect(params("hover-card")).toMatchObject({ q: "hover card" });
		expect(params("full-bleed")).toMatchObject({ q: "hero image" });
	});

	it("knows 57 of the entries on Explore", () => {
		const there = entries.filter((e) => params(e.slug).tab === "explore");
		expect(there).toHaveLength(57);
	});
});
