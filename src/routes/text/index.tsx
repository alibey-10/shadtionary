import { createFileRoute } from "@tanstack/react-router";
import { TextGallery } from "@/components/text-styles/text-gallery";
import textStyles from "@/contstants/text-styles.json";

const title = `${textStyles.length} Text Styles and Their Names - Shadtionary`;
const description =
	"The most popular text styles for headlines, with their names: gradient, glow, sticker, chrome, halftone, bubble and more. Copy a prompt for your AI agent.";

export const Route = createFileRoute("/text/")({
	component: TextGallery,
	head: () => ({
		meta: [
			{ title },
			{ name: "description", content: description },
			{ property: "og:title", content: title },
			{ property: "og:description", content: description },
		],
	}),
});
