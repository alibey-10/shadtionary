import { Link, useNavigate } from "@tanstack/react-router";
import * as React from "react";
import { type SearchItem, type SearchKind, searchIndex } from "@/lib/search";
import { linkTo } from "./links";
import { WordPicture } from "./word-picture";
import "./word-index.css";

/** The words of one kind, by their first letter. */
function byLetter(kind: SearchKind) {
	const letters = new Map<string, SearchItem[]>();
	const items = searchIndex
		.filter((item) => item.kind === kind)
		.sort((a, b) => a.title.localeCompare(b.title));
	for (const item of items) {
		const letter = item.title[0].toUpperCase();
		letters.set(letter, [...(letters.get(letter) ?? []), item]);
	}
	return { count: items.length, letters: [...letters] };
}

const GROUPS = [
	{ kind: "component", name: "components", ...byLetter("component") },
	{
		kind: "style",
		name: "styles",
		...byLetter("style"),
		all: { to: "/styles", text: "See all styles side by side" },
	},
	{
		kind: "transition",
		name: "transitions",
		...byLetter("transition"),
		all: { to: "/transitions", text: "See all transitions side by side" },
	},
] as const;

const comparisons = searchIndex.filter((item) => item.kind === "comparison");

/**
 * The word's own page. A plain click opens it in the labelled page above
 * instead; crawlers, new tabs and readers without JavaScript get this address.
 */
const ownPage = ({ kind, slug }: SearchItem) =>
	kind === "component"
		? { to: "/content/$slug" as const, params: { slug } }
		: {
				to: kind === "style" ? ("/styles" as const) : ("/transitions" as const),
				hash: slug,
			};

/** Every word in the dictionary, with a picture next to the one pointed at. */
export function WordIndex() {
	const navigate = useNavigate();
	const [peek, setPeek] = React.useState<{
		item: SearchItem;
		link: HTMLElement;
		open: boolean;
	} | null>(null);
	const show = (item: SearchItem, link: HTMLElement) =>
		setPeek({ item, link, open: true });
	// It stays mounted, so the next picture is there at once.
	const close = () => setPeek((now) => now && { ...now, open: false });

	return (
		<section className="index" aria-label="Every word">
			{GROUPS.map((group) => (
				<div key={group.kind} className="igroup">
					<div className="ihead">
						<h2>
							{group.count} {group.name}
						</h2>
						{"all" in group ? (
							<Link to={group.all.to} className="iall">
								{group.all.text}
							</Link>
						) : null}
					</div>
					<div className="iletters" onPointerLeave={close}>
						{group.letters.map(([letter, items]) => (
							<div key={letter} className="iletter">
								<h3>{letter}</h3>
								<ul>
									{items.map((item) => (
										<li key={item.slug}>
											<Link
												{...ownPage(item)}
												preload={false}
												onPointerEnter={(event) => {
													if (event.pointerType === "mouse")
														show(item, event.currentTarget);
												}}
												onFocus={(event) => {
													if (event.currentTarget.matches(":focus-visible"))
														show(item, event.currentTarget);
												}}
												onBlur={close}
												onClick={(event) => {
													if (
														event.metaKey ||
														event.ctrlKey ||
														event.shiftKey ||
														event.altKey
													)
														return;
													event.preventDefault();
													close();
													// Its page is far above: let PageFocus follow there.
													event.currentTarget.blur();
													navigate(linkTo(item));
												}}
											>
												<b>{item.title}</b>
												{item.aliases.length ? (
													<span>{item.aliases.slice(0, 3).join(", ")}</span>
												) : null}
											</Link>
										</li>
									))}
								</ul>
							</div>
						))}
					</div>
				</div>
			))}
			<div className="igroup">
				<div className="ihead">
					<h2>Easily confused</h2>
					<Link to="/comparison" className="iall">
						See all comparisons
					</Link>
				</div>
				<ul className="ipairs">
					{comparisons.map((item) => (
						<li key={item.slug}>
							<Link to="/comparison/$slug" params={{ slug: item.slug }}>
								<b>{item.title}</b>
								<span>{item.body[0]}</span>
							</Link>
						</li>
					))}
				</ul>
			</div>
			{peek ? <Peek {...peek} onClose={close} /> : null}
		</section>
	);
}

/** How far the names are indented to make room for their letter. */
const LETTER = 38;

/** A picture of a word, beside its name so the neighboring names stay visible. */
function Peek({
	item,
	link,
	open,
	onClose,
}: {
	item: SearchItem;
	link: HTMLElement;
	open: boolean;
	onClose: () => void;
}) {
	const box = React.useRef<HTMLDivElement>(null);

	React.useLayoutEffect(() => {
		const el = box.current;
		if (!el || !open) return;
		const gap = 18;
		// Beside the column, so it only moves down as the pointer does.
		const at = (link.closest("li") ?? link).getBoundingClientRect();
		const { y, height: line } = link.getBoundingClientRect();
		const { offsetWidth: width, offsetHeight: height } = el;
		const right = at.right + gap;
		const left =
			right + width + gap <= document.documentElement.clientWidth
				? right
				: Math.max(gap, at.left - LETTER - gap - width);
		const header = document.querySelector("header")?.offsetHeight ?? 0;
		const top = Math.min(
			Math.max(header + gap, y + line / 2 - height / 2),
			window.innerHeight - height - gap,
		);
		el.style.translate = `${left}px ${top}px`;
	}, [link, open]);

	React.useEffect(() => {
		if (!open) return;
		const onKeyDown = (event: KeyboardEvent) =>
			event.key === "Escape" && onClose();
		window.addEventListener("scroll", onClose, { passive: true });
		window.addEventListener("keydown", onKeyDown);
		return () => {
			window.removeEventListener("scroll", onClose);
			window.removeEventListener("keydown", onKeyDown);
		};
	}, [open, onClose]);

	return (
		<div ref={box} className="peek" data-open={open || undefined}>
			<WordPicture kind={item.kind} slug={item.slug} />
		</div>
	);
}
