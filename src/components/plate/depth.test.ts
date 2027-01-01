import { describe, expect, it } from "vitest";
import { depthKey, outerOf, selectorOf, slugOf } from "./depth";

describe("depthKey", () => {
	it("is the slug on its own, or after the one around it", () => {
		expect(depthKey("button")).toBe("button");
		expect(depthKey("button", null)).toBe("button");
		expect(depthKey("calendar", "date-picker")).toBe("date-picker/calendar");
	});

	it("can be taken apart again", () => {
		expect([outerOf("button"), slugOf("button")]).toEqual([null, "button"]);
		const key = depthKey("calendar", "date-picker");
		expect([outerOf(key), slugOf(key)]).toEqual(["date-picker", "calendar"]);
	});

	it("looks for an inner one only inside the outer one", () => {
		expect(selectorOf("button")).toBe('[data-p="button"]');
		expect(selectorOf("date-picker/calendar")).toBe(
			'[data-p="date-picker"] :is([data-p="calendar"],[data-in="calendar"])',
		);
	});
});
