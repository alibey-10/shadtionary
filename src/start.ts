import {
	createCsrfMiddleware,
	createMiddleware,
	createStart,
} from "@tanstack/react-start";
import { getAiCrawlerBlock } from "@/lib/ai-crawlers";
import { applySeoHeaders, getSeoRedirect } from "@/lib/seo-middleware";

const aiCrawlerMiddleware = createMiddleware().server(
	async ({ next, request }) => {
		const blocked = getAiCrawlerBlock(request);
		if (blocked) return blocked;
		return next();
	},
);

const csrfMiddleware = createCsrfMiddleware({
	filter: (ctx) => ctx.handlerType === "serverFn",
});

const seoMiddleware = createMiddleware().server(async ({ next, request }) => {
	const redirect = getSeoRedirect(request);
	if (redirect) return redirect;
	const result = await next();
	if (result.response) applySeoHeaders(request, result.response);
	return result;
});

export const startInstance = createStart(() => ({
	requestMiddleware: [aiCrawlerMiddleware, csrfMiddleware, seoMiddleware],
}));
