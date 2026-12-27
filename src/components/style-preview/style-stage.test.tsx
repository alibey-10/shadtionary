// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import styles from "@/contstants/styles.json";
import { StyleStage } from "./style-stage";

afterEach(cleanup);

describe("StyleStage", () => {
	it("keeps its drawing when the speed or the pause changes", () => {
		for (const item of styles.styles.filter(
			(s) => !s.html.includes("<canvas"),
		)) {
			const { container, rerender } = render(
				<StyleStage item={item} rate={1} paused={false} />,
			);
			const drawing = container.querySelector(".sty > *");
			expect(drawing, item.slug).not.toBeNull();

			rerender(<StyleStage item={item} rate={0.25} paused={false} />);
			rerender(<StyleStage item={item} rate={0.25} paused />);
			expect(container.querySelector(".sty > *"), item.slug).toBe(drawing);
			cleanup();
		}
	});
});

describe("prompts for a web page", () => {
	it.each(styles.styles)("$name can be pasted as it is", ({ pagePrompt }) => {
		expect(pagePrompt).toMatch(/^[A-Z].* this page\b.*\.$/);
		expect(pagePrompt.length).toBeLessThan(200);
		expect(pagePrompt).not.toContain("—");
	});
});
