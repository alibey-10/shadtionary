import { createFileRoute } from "@tanstack/react-router";
import { QuickView } from "@/components/quick-view";
import { quickViewMeta, quickViewSearch } from "@/lib/motion-urls";

export const Route = createFileRoute("/transitions/quick-view")({
	component: Page,
	validateSearch: quickViewSearch("transitions"),
	head: ({ match }) => ({
		meta: quickViewMeta("transitions", match.search.item),
	}),
});

function Page() {
	const { item } = Route.useSearch();
	const navigate = Route.useNavigate();
	return (
		<QuickView
			kind="transitions"
			item={item}
			onPick={(next) =>
				navigate({
					search: { item: next },
					replace: true,
					resetScroll: false,
				})
			}
			title="UI and page transitions by name"
		>
			Preview each transition live, scrub through it, and copy the prompt.
		</QuickView>
	);
}
