import { createFileRoute } from "@tanstack/react-router";
import { MotionGallery } from "@/components/motion-gallery";

const title = "Styles · Shadtionary";
const description =
	"38 visual styles by name, each with a live example and a prompt to copy: glassmorphism, risograph, isometric, neon and more.";

export const Route = createFileRoute("/styles")({
	component: StylesIndex,
	head: () => ({
		meta: [
			{ title },
			{ name: "description", content: description },
			{ property: "og:title", content: title },
			{ property: "og:description", content: description },
		],
	}),
});

function StylesIndex() {
	return (
		<MotionGallery
			kind="styles"
			intro="The look you have in mind probably has a name. Find it here, then copy a prompt that asks an AI tool for it, for your web page or for a video."
		/>
	);
}
