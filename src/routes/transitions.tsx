import { createFileRoute } from "@tanstack/react-router";
import { MotionGallery } from "@/components/motion-gallery";

const title = "Transitions · Shadtionary";
const description =
	"26 web transitions by name, each with a live example and a prompt to copy: crossfade, shared element, circle reveal and more.";

export const Route = createFileRoute("/transitions")({
	component: TransitionsIndex,
	head: () => ({
		meta: [
			{ title },
			{ name: "description", content: description },
			{ property: "og:title", content: title },
			{ property: "og:description", content: description },
		],
	}),
});

function TransitionsIndex() {
	return (
		<MotionGallery
			kind="transitions"
			intro="Ways for one page or view to turn into the next. Each example goes from the view before to the view after, then back again. Copy a prompt to ask an AI tool for one on your own page."
		/>
	);
}
