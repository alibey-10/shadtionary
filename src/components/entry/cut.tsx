import * as React from "react";
import { type Scene, sceneFor } from "@/components/plate/scenes";
import "./cut.css";

/*
 * Small pictures of components, cut out of the labelled pages. The pages are
 * the only drawings this site has, so a cut copies the real thing from a page
 * that is already rendered instead of drawing it a second time.
 */

type Size = { w: number; h: number };
type Box = Size & { x: number; y: number };
type Finder = (slug: string) => HTMLElement | undefined;

const Source = React.createContext<Finder | null>(null);

/**
 * Holds the pages that the cuts inside it are taken from. A page that is
 * already visible among the children is reused; the others are rendered out of
 * sight, after the page has loaded.
 */
export function CutSource({
	slugs,
	shown,
	className,
	children,
}: {
	/** Every entry that is cut somewhere inside. */
	slugs: string[];
	/** The entry whose page is drawn among the children, if any. */
	shown?: string;
	className?: string;
	children: React.ReactNode;
}) {
	const root = React.useRef<HTMLDivElement>(null);
	const [pages, setPages] = React.useState<Scene[]>([]);
	const [finder, setFinder] = React.useState<Finder | null>(null);
	const wanted = slugs.join();

	React.useEffect(() => {
		let on = true;
		const live = shown ? sceneFor(shown) : undefined;
		const all = new Set(
			wanted.split(",").flatMap((slug) => sceneFor(slug) ?? []),
		);
		Promise.all([document.fonts.ready, ...[...all].map((s) => s.load())])
			.then(() => {
				if (!on) return;
				setPages([...all].filter((scene) => scene !== live));
				// Two frames, so that the hidden pages are laid out.
				requestAnimationFrame(() =>
					requestAnimationFrame(() => {
						if (!on) return;
						setFinder(
							() => (slug: string) =>
								root.current?.querySelector<HTMLElement>(
									`.sc [data-p="${slug}"]`,
								) ?? undefined,
						);
					}),
				);
			})
			// Without the code for a page there are no pictures from it.
			.catch(() => {});
		return () => {
			on = false;
		};
	}, [wanted, shown]);

	return (
		<div ref={root} className={className}>
			<Source value={finder}>{children}</Source>
			{pages.length ? (
				<div className="cut-source" aria-hidden="true" inert>
					{pages.map(({ id, loaded: View }) =>
						View ? <View key={id} /> : null,
					)}
				</div>
			) : null}
		</div>
	);
}

const boxOf = (el: Element, origin: DOMRect, k: number): Box => {
	const r = el.getBoundingClientRect();
	return {
		x: (r.x - origin.x) / k,
		y: (r.y - origin.y) / k,
		w: r.width / k,
		h: r.height / k,
	};
};

/** A copy of `el` that can live next to the original. */
function copyOf(el: HTMLElement, keep?: string) {
	const copy = el.cloneNode(true) as HTMLElement;
	for (const node of [copy, ...copy.querySelectorAll<HTMLElement>("*")]) {
		// Things that float above the component are entries of their own.
		if (
			node !== copy &&
			node.dataset.z &&
			node.dataset.p !== keep &&
			!node.querySelector(`[data-p="${keep}"]`)
		)
			node.style.visibility = "hidden";
		for (const name of ["id", "name", "data-p", "aria-live"])
			node.removeAttribute(name);
	}
	return copy;
}

type Picture = {
	node: HTMLElement;
	/** What the picture is about, and everything there is to see around it. */
	target: Box;
	all: Size;
};

function cut(
	owner: HTMLElement,
	slug: string,
	part?: string,
	page?: boolean,
): Picture | null {
	const scene = owner.closest<HTMLElement>(".sc");
	if (!scene) return null;
	const from = page ? scene : owner;
	const k = scene.getBoundingClientRect().width / scene.offsetWidth;
	const origin = from.getBoundingClientRect();
	const subject = part
		? [...owner.querySelectorAll(`[data-s="${CSS.escape(part)}"]`)].find(
				(el) => el.parentElement?.closest("[data-p]") === owner,
			)
		: owner;
	const all = boxOf(from, origin, k);
	let target = subject && boxOf(subject, origin, k);
	// Some parts are only a point for a line to end at, because they cover it all.
	if (target && target.w < 6 && target.h < 6) target = boxOf(owner, origin, k);
	if (!target?.w || !target.h || !k) return null;

	const copy = copyOf(from, slug);
	Object.assign(copy.style, {
		position: "absolute",
		inset: "0 auto auto 0",
		margin: "0",
		// A hair wider, or rounding could wrap a line that fits exactly.
		width: `${all.w + 0.5}px`,
		height: `${all.h}px`,
		maxWidth: "none",
		maxHeight: "none",
		translate: "none",
	});
	// The copy keeps its ancestors, because styles are inherited from them, but
	// they take no part in the layout.
	let node = copy;
	for (
		let up = from.parentElement;
		up && !page && up !== scene.parentElement;
		up = up.parentElement
	) {
		const shell = up.cloneNode(false) as HTMLElement;
		shell.removeAttribute("data-p");
		shell.removeAttribute("id");
		shell.style.display = "contents";
		shell.append(node);
		node = shell;
	}
	return { node, target, all };
}

/** Where to put the drawing along one axis so that the target is in view. */
const along = (
	frame: number,
	pad: number,
	at: number,
	size: number,
	all: number,
	s: number,
) =>
	all * s <= frame - pad * 2
		? (frame - all * s) / 2
		: size * s > frame - pad * 2
			? // Too long: begin at its start, and let the end run out of the frame.
				pad - at * s
			: Math.min(
					pad,
					Math.max(frame - pad - all * s, frame / 2 - (at + size / 2) * s),
				);

/** At this scale the small print of a page can still be read. */
const READABLE = 0.7;

/**
 * One component, or one part of it with a ring around it. The frame's size
 * comes from CSS. Decorative: always put the name next to it.
 *
 * A component is always shown whole. One that would be a mere line that way,
 * such as a site header or a sidebar in a small frame, is shown in place on its
 * page.
 */
export function Cut({
	slug,
	part,
	page: asked,
	whole,
	most = 1.5,
	least,
	className = "",
}: {
	slug: string;
	part?: string;
	/** Show it in place on its page, with everything else dimmed. */
	page?: boolean;
	/** Never show it in place on its page, however thin a line it makes. */
	whole?: boolean;
	/** The largest scale. */
	most?: number;
	/**
	 * The smallest scale of a `part`, for a close crop: the end of a long part
	 * runs out of the frame. Long thin parts, such as an axis, are kept readable
	 * without it.
	 */
	least?: number;
	className?: string;
}) {
	const find = React.useContext(Source);
	const frame = React.useRef<HTMLDivElement>(null);

	React.useEffect(() => {
		const box = frame.current;
		if (!find || !box) return;
		let picture: Picture | null = null;
		/** Whether the picture is of the whole page. */
		let page = asked;
		const holder = document.createElement("div");
		const ring = document.createElement("i");
		holder.className = "cut-page";
		ring.className = "cut-ring";

		const place = () => {
			if (!picture) return;
			const { target: t, all } = picture;
			const W = box.clientWidth;
			const H = box.clientHeight;
			const pad = page ? 0 : Math.min(18, W * 0.07);
			const roomX = part ? 0.72 : page ? 0.8 : 1;
			const roomY = part ? 0.6 : page ? 0.86 : 1;
			const fit = Math.min(
				((W - pad * 2) * roomX) / t.w,
				((H - pad * 2) * roomY) / t.h,
				most,
			);
			const floor = page
				? W / all.w
				: part
					? (least ?? (t.w > t.h * 3 ? Math.min(most, READABLE) : 0))
					: 0;
			const s = Math.max(fit, floor);
			const x = along(W, pad, t.x, t.w, all.w, s);
			const y = along(H, pad, t.y, t.h, all.h, s);
			holder.style.transform = `translate(${x}px, ${y}px) scale(${s})`;
			if (!part && !page) return;
			const gap = part ? 4 : asked ? 0 : 3;
			Object.assign(ring.style, {
				left: `${t.x * s + x - gap}px`,
				top: `${t.y * s + y - gap}px`,
				width: `${t.w * s + gap * 2}px`,
				height: `${t.h * s + gap * 2}px`,
			});
		};
		const draw = () => {
			const owner = find(slug);
			picture = owner ? cut(owner, slug, part, asked) : null;
			if (owner && picture && !part && !asked && !whole) {
				const { w, h } = picture.target;
				const { clientWidth: W, clientHeight: H } = box;
				page =
					(W / w < 0.6 && (W / w) * h < H / 5) ||
					(H / h < 0.6 && (H / h) * w < W / 5);
				if (page) picture = cut(owner, slug, part, page);
			}
			box.dataset.of = part
				? "part"
				: asked
					? "page"
					: page
						? "place"
						: "component";
			box.toggleAttribute("data-empty", !picture);
			if (!picture) return;
			holder.replaceChildren(picture.node);
			box.replaceChildren(holder, ...(part || page ? [ring] : []));
			place();
		};

		const near = new IntersectionObserver(
			([entry]) => {
				if (!entry.isIntersecting) return;
				near.disconnect();
				draw();
			},
			{ rootMargin: "500px" },
		);
		near.observe(box);
		const sized = new ResizeObserver(place);
		sized.observe(box);
		return () => {
			near.disconnect();
			sized.disconnect();
			box.replaceChildren();
		};
	}, [find, slug, part, asked, whole, most, least]);

	return (
		<div
			ref={frame}
			className={`cut ${className}`}
			data-of={part ? "part" : asked ? "page" : "component"}
			aria-hidden="true"
			inert
		/>
	);
}
