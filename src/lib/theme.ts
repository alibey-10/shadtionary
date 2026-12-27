import { createServerFn } from "@tanstack/react-start";
import { getCookie, setCookie } from "@tanstack/react-start/server";
import * as z from "zod";

const COOKIE = "app-theme";
const themeSchema = z.enum(["light", "dark"]);
export type Theme = z.infer<typeof themeSchema>;

/** The theme that was chosen here before, or "auto" to follow the system. */
export const getThemeServerFn = createServerFn().handler(
	(): Theme | "auto" => themeSchema.safeParse(getCookie(COOKIE)).data ?? "auto",
);

export const setThemeServerFn = createServerFn()
	.validator(themeSchema)
	.handler(({ data }) =>
		setCookie(COOKIE, data, { path: "/", maxAge: 60 * 60 * 24 * 365 }),
	);

/** Whether a theme was ever chosen here (browser only). */
export const themeWasChosen = () =>
	document.cookie.split("; ").some((pair) => pair.startsWith(`${COOKIE}=`));

/**
 * Runs before the page is painted, when the server does not know the theme:
 * only the browser knows what the system prefers.
 */
export const followSystemScript =
	'matchMedia("(prefers-color-scheme: dark)").matches&&document.documentElement.classList.add("dark")';
