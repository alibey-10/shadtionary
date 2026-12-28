import { ArrowOut } from "@/components/arrow";
import { examplesUrl } from "@/lib/examples";
import { lowerName, titleOf } from "@/lib/words";

/** Secondary action next to the Prompt: real examples of an entry on Shoogle. */
export function ExamplesLink({ slug }: { slug: string }) {
	// "Tab examples", not "tabs examples".
	const name = lowerName(titleOf(slug)).replace(/^(tab|testimonial)s$/, "$1");
	return (
		<a
			href={examplesUrl(slug)}
			className="pbtn small ghost examples-link"
			target="_blank"
			rel="noopener noreferrer"
			title="Opens Shoogle in a new tab"
		>
			See {name} examples
			<ArrowOut />
		</a>
	);
}
