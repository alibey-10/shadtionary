import {
	ArrowRight02Icon,
	Cancel01Icon,
	Search01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Link, useRouterState } from "@tanstack/react-router";
import * as React from "react";

import { CopyButton } from "@/components/copy-button";
import { linkTo } from "@/components/plate/links";
import { urls } from "@/contstants/urls";
import { useClosest } from "@/hooks/use-closest";
import { mixUps } from "@/lib/mix-ups";
import type { Hit, SearchKind, SearchResult } from "@/lib/search";
import { promptForMissing } from "@/lib/words";

export const SEARCH_INPUT_ID = "site-search";

const SearchPreview = React.lazy(() => import("./search-preview"));
/** The word list is only needed once someone reaches for the search box. */
const loadSearch = () =>
	Promise.all([import("@/lib/search"), import("@/lib/describe")]).then(
		([{ search }, { toAsk, withPicks }]) => ({ search, toAsk, withPicks }),
	);
type Search = Awaited<ReturnType<typeof loadSearch>>;

const KIND_NAMES: Record<SearchKind, string> = {
	component: "Component",
	style: "Style",
	transition: "Transition",
	comparison: "Comparison",
};

type Option = {
	kind: SearchKind;
	slug: string;
	title: string;
	/** What someone might say for it, in the list shown at the start. */
	typed?: string;
	hit?: Hit;
};

const keyOf = ({ kind, slug }: Option) => `${kind}-${slug}`;

const starters: Option[] = [...mixUps];
const STARTERS_HEADING = "What people say, and what it is called";

/** Controls in which a letter or "/" already does something. */
const USES_LETTERS =
	'input:not([type="checkbox"], [type="radio"], [type="range"], [type="button"]), textarea, select, [contenteditable], [role="combobox"], [role="listbox"], [role="menu"], [role="menubar"], [role="tree"], [role="grid"]';

/** The search box in the site header, a combobox over every word on the site. */
export function SiteSearch() {
	const linkedQuery = useRouterState({
		select: ({ location }) =>
			location.pathname === "/" ? location.search.q : undefined,
	});
	const [search, setSearch] = React.useState<Search | null>(null);
	const [open, setOpen] = React.useState(false);
	const [text, setText] = React.useState("");
	/** The option someone moved to. */
	const [chosen, setChosen] = React.useState<string>();
	/** The query whose list must stay, because someone is choosing from it. */
	const [kept, setKept] = React.useState<string>();
	const [pictured, setPictured] = React.useState(false);
	const root = React.useRef<HTMLDivElement>(null);
	const input = React.useRef<HTMLInputElement>(null);
	/** Enter was pressed before the word list or the AI had an answer. */
	const goWhenReady = React.useRef(false);
	const id = React.useId();

	const query = text.trim();
	const found = query && search ? search.search(query) : null;
	const { picks, asking } = useClosest(
		open && search && found && kept !== query ? search.toAsk(query, found) : "",
	);
	const result = search && found ? search.withPicks(found, picks) : null;
	const lacking = Boolean(result?.missing);
	const options: Option[] = result
		? result.hits.map((hit) => ({ ...hit.item, hit }))
		: query
			? []
			: starters;
	const active = Math.max(
		options.findIndex((option) => keyOf(option) === chosen),
		query && options.length ? 0 : -1,
	);
	const current = options[active];
	const listId = `${id}list`;
	const optionId = (index: number) => `${id}option${index}`;
	const showList = open && options.length > 0;

	const load = () => {
		void loadSearch().then((module) => setSearch(module));
	};
	const show = () => {
		load();
		// The picture beside the results only fits next to them on wide screens.
		setPictured(window.matchMedia("(min-width: 720px)").matches);
		setOpen(true);
	};
	const type = (value: string) => {
		goWhenReady.current = false;
		setText(value);
		setChosen(undefined);
		setKept(undefined);
		show();
	};
	/** Closes the search and empties it. */
	const leave = () => {
		type("");
		setOpen(false);
		input.current?.blur();
	};
	const move = (index: number) => {
		setChosen(keyOf(options[index]));
		if (asking) setKept(query);
		document
			.getElementById(optionId(index))
			?.scrollIntoView({ block: "nearest" });
	};

	// Someone may have started typing before this script was there.
	// biome-ignore lint/correctness/useExhaustiveDependencies: once
	React.useEffect(() => {
		const field = input.current;
		if (linkedQuery || !field) return;
		if (field.value) type(field.value);
		else if (field === document.activeElement) show();
	}, []);

	React.useEffect(() => {
		if (!search || asking || !goWhenReady.current) return;
		// "Not in the dictionary yet" is an answer to read, not a page to open.
		if (lacking) goWhenReady.current = false;
		// After this render, because following a link renders at once.
		const id = setTimeout(() => {
			if (!goWhenReady.current) return;
			goWhenReady.current = false;
			root.current?.querySelector<HTMLElement>("[role=option]")?.click();
		});
		return () => clearTimeout(id);
	}, [search, asking, lacking]);

	// Old links to the home page carry their search in the address.
	// biome-ignore lint/correctness/useExhaustiveDependencies: only when the address changes
	React.useEffect(() => {
		if (!linkedQuery) return;
		type(linkedQuery);
		input.current?.focus();
	}, [linkedQuery]);

	// biome-ignore lint/correctness/useExhaustiveDependencies: `show` only sets state
	React.useEffect(() => {
		const onKeyDown = (event: KeyboardEvent) => {
			const shortcut =
				event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey);
			const slash =
				event.key === "/" &&
				!event.metaKey &&
				!event.ctrlKey &&
				!(event.target as Element).closest?.(USES_LETTERS);
			if (!shortcut && !slash) return;
			event.preventDefault();
			input.current?.focus();
			input.current?.select();
			show();
		};
		const onPointerDown = (event: PointerEvent) => {
			if (!root.current?.contains(event.target as Node)) setOpen(false);
		};
		document.addEventListener("keydown", onKeyDown);
		document.addEventListener("pointerdown", onPointerDown);
		return () => {
			document.removeEventListener("keydown", onKeyDown);
			document.removeEventListener("pointerdown", onPointerDown);
		};
	}, []);

	const onKeyDown = (event: React.KeyboardEvent) => {
		if (event.nativeEvent.isComposing) return;
		const last = options.length - 1;
		if (event.key === "ArrowDown" || event.key === "ArrowUp") {
			event.preventDefault();
			if (!open) return show();
			if (last < 0) return;
			const next = active + (event.key === "ArrowDown" ? 1 : -1);
			move(next > last ? 0 : next < 0 ? last : next);
		} else if (event.key === "Enter") {
			event.preventDefault();
			// The option is a link, so let it do what a click would.
			if (!search || (asking && !chosen)) goWhenReady.current = Boolean(query);
			else if (open && current)
				document.getElementById(optionId(active))?.click();
		} else if (event.key === "Escape") {
			event.preventDefault();
			if (open && query) setOpen(false);
			else if (query) type("");
			else leave();
		}
	};

	return (
		<search
			ref={root}
			className="finder"
			data-open={open || undefined}
			onBlur={(event) => {
				const next = event.relatedTarget;
				if (next && !event.currentTarget.contains(next)) setOpen(false);
			}}
		>
			{/* A real form, so Enter also works before this script has loaded. */}
			<form
				className="finder-bar"
				action="/"
				onSubmit={(event) => event.preventDefault()}
			>
				<label className="finder-field">
					<HugeiconsIcon icon={Search01Icon} strokeWidth={2.2} />
					<input
						ref={input}
						id={SEARCH_INPUT_ID}
						name="q"
						type="text"
						role="combobox"
						aria-label="Search the dictionary"
						aria-expanded={showList}
						aria-controls={listId}
						aria-autocomplete="list"
						aria-activedescendant={
							showList && current ? optionId(active) : undefined
						}
						placeholder="Describe it or type a name"
						autoComplete="off"
						autoCorrect="off"
						autoCapitalize="none"
						spellCheck={false}
						enterKeyHint="go"
						value={text}
						onChange={(event) => type(event.target.value)}
						onFocus={show}
						onClick={show}
						onPointerEnter={load}
						onKeyDown={onKeyDown}
					/>
					{text ? null : (
						<>
							<span className="finder-short" aria-hidden="true">
								Describe it
							</span>
							<kbd>/</kbd>
						</>
					)}
				</label>
				{text ? (
					<button
						type="button"
						className="finder-clear"
						aria-label="Clear the search"
						onClick={() => {
							type("");
							input.current?.focus();
						}}
					>
						<HugeiconsIcon icon={Cancel01Icon} strokeWidth={2.2} />
					</button>
				) : null}
				<button type="button" className="finder-done" onClick={leave}>
					Close
				</button>
			</form>

			<output className="sr-only">
				{open && result && !asking ? describe(result, query) : ""}
			</output>

			{open ? (
				<div className="finder-panel">
					<div className="finder-found">
						{result ? (
							<Summary result={result} query={query} asking={asking} />
						) : query ? null : (
							<>
								{pictured ? null : <Hint />}
								<p className="finder-head">{STARTERS_HEADING}</p>
							</>
						)}
						{options.length ? (
							<div
								id={listId}
								role="listbox"
								aria-label={query ? "Words found" : STARTERS_HEADING}
							>
								{options.map((option, index) => (
									<Link
										key={keyOf(option)}
										{...linkTo(option)}
										id={optionId(index)}
										role="option"
										aria-selected={index === active}
										tabIndex={-1}
										className="finder-option"
										preload={false}
										onPointerMove={() =>
											index !== active && setChosen(keyOf(option))
										}
										onClick={(event) => {
											if (!event.metaKey && !event.ctrlKey) leave();
										}}
									>
										<OptionText option={option} />
									</Link>
								))}
							</div>
						) : null}
						{result?.missing && !asking && !result.missing.idea ? (
							<div className="finder-prompt">
								<CopyButton
									text={promptForMissing(result.missing)}
									className="pbtn small"
								>
									Copy a prompt for it
								</CopyButton>
							</div>
						) : null}
						{result && !asking && (result.missing || !options.length) ? (
							<p className="finder-ask">
								<a
									href={`${urls.githubNewIssue}?title=${encodeURIComponent(`Add a word: ${query}`)}`}
									target="_blank"
									rel="noopener noreferrer"
								>
									Ask on GitHub to add “{query}”
								</a>
							</p>
						) : null}
					</div>
					{pictured ? (
						<div className="finder-preview">
							{current ? (
								<React.Suspense>
									<SearchPreview kind={current.kind} slug={current.slug} />
								</React.Suspense>
							) : (
								<Hint />
							)}
						</div>
					) : null}
				</div>
			) : null}
		</search>
	);
}

function OptionText({ option }: { option: Option }) {
	if (option.typed)
		return (
			<>
				<span className="finder-typed">“{option.typed}”</span>
				<HugeiconsIcon icon={ArrowRight02Icon} strokeWidth={2} />
				<b>{option.title}</b>
			</>
		);
	const { via, item } = option.hit ?? {};
	return (
		<>
			<b>{option.title}</b>
			<span className="finder-kind">{KIND_NAMES[option.kind]}</span>
			<span className="finder-aka">
				{via ? (
					<>
						also called <mark>{via}</mark>
					</>
				) : item?.aliases.length ? (
					`also called ${item.aliases.join(", ")}`
				) : (
					item?.body[0]
				)}
			</span>
		</>
	);
}

/** What the search did with the query, when it is not obvious from the list. */
function Summary({
	result,
	query,
	asking,
}: {
	result: SearchResult & { picked?: boolean };
	query: string;
	asking: boolean;
}) {
	const { corrected, missing, hits, unsure, picked } = result;
	if (asking)
		return <p className="finder-head">Asking AI for the closest match…</p>;
	if (missing)
		return (
			<div className="finder-note">
				<p>{missing.note}</p>
				<p>
					Not in the dictionary yet.
					{hits.length > 1 ? " These come closest:" : ""}
					{hits.length === 1 ? " This comes closest:" : ""}
				</p>
			</div>
		);
	if (!hits.length)
		return (
			<div className="finder-note">
				<p>
					<b>No word found for “{query}”.</b>
				</p>
				<p>
					Try describing what you see, like “box on hover” or “swipe between
					images”.
				</p>
			</div>
		);
	if (picked)
		return (
			<p className="finder-head">
				Closest {hits.length === 1 ? "match" : "matches"}, chosen by AI
			</p>
		);
	if (unsure)
		return <p className="finder-head">No exact match. These come closest:</p>;
	return corrected ? (
		<p className="finder-head">Showing results for “{corrected}”</p>
	) : null;
}

function Hint() {
	return (
		<div className="finder-hint">
			<p>
				<b>Describe what you see</b>
			</p>
			<p>You do not need the right word.</p>
		</div>
	);
}

function describe({ hits, corrected, missing }: SearchResult, query: string) {
	const count =
		hits.length === 0
			? `No word found for ${query}`
			: hits.length === 1
				? "1 word found"
				: `${hits.length} words found`;
	return [missing?.note, corrected && `Searched for ${corrected}`, count]
		.filter(Boolean)
		.join(". ");
}
