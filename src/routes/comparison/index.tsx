import { createFileRoute } from "@tanstack/react-router";
import { ComparisonIndex } from "@/components/entry/comparison-pages";

const title = "UI components that are easily confused, compared · Shadtionary";
const description =
	"Drawer or sheet? Dropdown menu or select? See UI components that look alike side by side, and find out which one you mean.";

export const Route = createFileRoute("/comparison/")({
	component: ComparisonIndex,
	head: () => ({
		meta: [
			{ title },
			{ name: "description", content: description },
			{ property: "og:title", content: title },
			{ property: "og:description", content: description },
		],
	}),
});
