import {
	createCsrfMiddleware,
	createMiddleware,
	createStart,
} from "@tanstack/react-start";
import { applySeoHeaders, getSeoRedirect } from "@/lib/seo-middleware";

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
	requestMiddleware: [csrfMiddleware, seoMiddleware],
}));
