import { createFileRoute } from "@tanstack/react-router";
import { QuickView } from "@/components/quick-view";
import { quickViewMeta, quickViewSearch } from "@/lib/motion-urls";

export const Route = createFileRoute("/styles/quick-view")({
	component: Page,
	validateSearch: quickViewSearch("styles"),
	head: ({ match }) => ({ meta: quickViewMeta("styles", match.search.item) }),
});

function Page() {
	const { item } = Route.useSearch();
	const navigate = Route.useNavigate();
	return (
		<QuickView
			kind="styles"
			item={item}
			onPick={(next) =>
				navigate({
					search: { item: next },
					replace: true,
					resetScroll: false,
				})
			}
			title="Visual styles for UI and motion"
		>
			Select any style to preview it live and copy a prompt for web or video.
		</QuickView>
	);
}
