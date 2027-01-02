import { afterEach, describe, expect, it, vi } from "vitest";
import { askGithub, formatStars } from "./stars";

afterEach(() => vi.unstubAllGlobals());

const answer = (body: unknown, status = 200) =>
	vi.stubGlobal("fetch", async () => Response.json(body, { status }));

describe("formatStars", () => {
	it("writes the number as GitHub does", () => {
		expect(formatStars(0)).toBe("0");
		expect(formatStars(118)).toBe("118");
		expect(formatStars(1234)).toBe("1.2k");
		expect(formatStars(20000)).toBe("20k");
	});
});

describe("askGithub", () => {
	it("gives the number of stars", async () => {
		answer({ stargazers_count: 118 });
		expect(await askGithub()).toBe(118);
	});

	it("throws when GitHub refuses or says something else", async () => {
		answer({ message: "rate limit exceeded" }, 403);
		await expect(askGithub()).rejects.toThrow("403");
		answer({});
		await expect(askGithub()).rejects.toThrow();
	});
});
