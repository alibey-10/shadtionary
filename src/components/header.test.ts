import { describe, expect, it } from "vitest";
import { currentSiteLink } from "./header";

describe("currentSiteLink", () => {
	it("marks Components on the home page and on an entry", () => {
		expect(currentSiteLink("/")).toBe("/");
		expect(currentSiteLink("/content/dialog")).toBe("/");
	});

	it("marks Styles and Transitions from the home view", () => {
		expect(currentSiteLink("/", "styles")).toBe("/styles");
		expect(currentSiteLink("/", "transitions")).toBe("/transitions");
	});

	it("marks the listing pages, motion details, and a comparison", () => {
		expect(currentSiteLink("/styles")).toBe("/styles");
		expect(currentSiteLink("/styles/glassmorphism")).toBe("/styles");
		expect(currentSiteLink("/transitions")).toBe("/transitions");
		expect(currentSiteLink("/transitions/crossfade")).toBe("/transitions");
		expect(currentSiteLink("/comparison")).toBe("/comparison");
		expect(currentSiteLink("/comparison/dialog-vs-alert")).toBe("/comparison");
	});

	it("marks nothing on an unknown path", () => {
		expect(currentSiteLink("/missing")).toBeUndefined();
	});
});
