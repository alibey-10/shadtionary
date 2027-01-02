import {
	Cancel01Icon,
	Copy01Icon,
	TextFontIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";
import { CopyButton } from "@/components/copy-button";
import { BarGlass } from "@/components/site-glass";
import {
	MAX_PREVIEW_TEXT,
	normalizePreviewText,
	sanitizeInput,
} from "@/components/text-styles/text-layout";
import { TextLightbox } from "@/components/text-styles/text-lightbox";
import { TextSample } from "@/components/text-styles/text-sample";
import {
	diffPreviewText,
	type TextChange,
	useCardTextMotion,
} from "@/components/text-styles/use-card-motion";
import textStyles from "@/contstants/text-styles.json";
import "@/components/motion-gallery.css";
import "@/components/lifted.css";
import "./text-gallery.css";

/** The Text page: one word in every text style, each on a card. */
export function TextGallery() {
	const [opened, setOpened] = React.useState<{
		index: number;
		quick: boolean;
	} | null>(null);
	const [rawText, setRawText] = React.useState("");
	const [lastChange, setLastChange] = React.useState<TextChange | null>(null);
	const [notice, setNotice] = React.useState("");
	const inputId = React.useId();
	const inputRef = React.useRef<HTMLInputElement>(null);
	const gridRef = React.useRef<HTMLOListElement>(null);
	const composingRef = React.useRef(false);
	const seqRef = React.useRef(0);

	const previewText = normalizePreviewText(rawText);
	const deferred = React.useDeferredValue({
		text: previewText,
		change: lastChange,
	});
	const length = rawText.length;
	const cancelCardMotion = useCardTextMotion({
		gridRef,
		change: deferred.change,
		paused: Boolean(opened),
	});

	const updateNotice = (nextRaw: string, trimmed: boolean) => {
		if (trimmed) {
			setNotice(`Text trimmed to ${MAX_PREVIEW_TEXT} characters.`);
		} else if (nextRaw.length >= MAX_PREVIEW_TEXT) {
			setNotice(`Maximum of ${MAX_PREVIEW_TEXT} characters reached.`);
		} else {
			setNotice("");
		}
	};

	const commitRawText = (nextRaw: string, trimmed: boolean) => {
		const nextPreview = normalizePreviewText(nextRaw);
		const diff = diffPreviewText(previewText, nextPreview, seqRef.current + 1);
		if (diff) {
			seqRef.current = diff.seq;
			setLastChange(diff);
		}
		setRawText(nextRaw);
		updateNotice(nextRaw, trimmed);
	};

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const value = e.target.value;
		if (composingRef.current) {
			setRawText(value);
			return;
		}
		const clean = sanitizeInput(value);
		const trimmed = value.replace(/[\r\n\t]+/g, " ").length > clean.length;
		commitRawText(clean, trimmed);
	};

	const handleCompositionEnd = (
		e: React.CompositionEvent<HTMLInputElement>,
	) => {
		composingRef.current = false;
		const value = e.currentTarget.value;
		const clean = sanitizeInput(value);
		const trimmed = value.replace(/[\r\n\t]+/g, " ").length > clean.length;
		commitRawText(clean, trimmed);
	};

	const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
		const pasted = e.clipboardData?.getData("text");
		if (pasted === undefined) return;
		e.preventDefault();
		const el = e.currentTarget;
		const start = el.selectionStart ?? rawText.length;
		const end = el.selectionEnd ?? rawText.length;
		const normalizedPaste = pasted.replace(/[\r\n\t]+/g, " ");
		const combined =
			rawText.slice(0, start) + normalizedPaste + rawText.slice(end);
		const clean = sanitizeInput(combined);
		const trimmed = combined.length > clean.length;
		const room = Math.max(
			0,
			MAX_PREVIEW_TEXT - (rawText.length - (end - start)),
		);
		const caret = Math.min(
			clean.length,
			start + Math.min(normalizedPaste.length, room),
		);
		commitRawText(clean, trimmed);
		requestAnimationFrame(() => {
			el.setSelectionRange?.(caret, caret);
		});
	};

	const handleReset = () => {
		commitRawText("", false);
		inputRef.current?.focus();
	};

	const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
		if (e.nativeEvent.isComposing) return;
		if (e.key === "Escape") {
			e.preventDefault();
			if (rawText.length > 0) {
				commitRawText("", false);
			} else {
				e.currentTarget.blur();
			}
		} else if (e.key === "Enter") {
			e.preventDefault();
			e.currentTarget.blur();
		}
	};

	return (
		<div className="tsheet">
			<header className="ghead">
				<h1>{textStyles.length} Text Styles for Your Headline</h1>
				<p>
					Find the look you want and learn what it is called. Then copy its
					prompt and paste it into your AI coding agent.
				</p>
			</header>
			<div className="tbar">
				<BarGlass />
				<div className="tfield">
					<label htmlFor={inputId} className="sr-only">
						Preview text for all text styles
					</label>
					<HugeiconsIcon
						icon={TextFontIcon}
						size={18}
						strokeWidth={2}
						className="tfield-icon"
						aria-hidden="true"
					/>
					<input
						ref={inputRef}
						id={inputId}
						type="text"
						className="tfield-input"
						maxLength={MAX_PREVIEW_TEXT}
						dir="auto"
						placeholder="Type your own text…"
						autoComplete="off"
						spellCheck={false}
						value={rawText}
						onChange={handleChange}
						onCompositionStart={() => {
							composingRef.current = true;
						}}
						onCompositionEnd={handleCompositionEnd}
						onPaste={handlePaste}
						onKeyDown={handleKeyDown}
					/>
					<span
						className="tfield-count"
						data-near={
							length >= 90 && length < MAX_PREVIEW_TEXT ? "" : undefined
						}
						data-full={length >= MAX_PREVIEW_TEXT ? "" : undefined}
						aria-hidden="true"
					>
						{length}/{MAX_PREVIEW_TEXT}
					</span>
					{length > 0 ? (
						<button
							type="button"
							className="tfield-clear"
							aria-label="Reset preview text"
							onClick={handleReset}
						>
							<HugeiconsIcon
								icon={Cancel01Icon}
								size={16}
								strokeWidth={2.2}
								aria-hidden="true"
							/>
						</button>
					) : null}
					<span className="sr-only" aria-live="polite">
						{notice}
					</span>
				</div>
			</div>
			<ol ref={gridRef} className="tgrid">
				{textStyles.map((style, index) => (
					<li
						key={style.slug}
						id={style.slug}
						data-idx={index}
						className="tcard lifted"
					>
						<h2>{style.name}</h2>
						<p>{style.desc}</p>
						{/* Reaches over the whole card, under Copy prompt. */}
						<button
							type="button"
							className="topen"
							aria-haspopup="dialog"
							aria-label={`Open ${style.name}`}
							// A click without a count comes from the keyboard.
							onClick={(e) => {
								cancelCardMotion();
								setOpened({ index, quick: e.detail === 0 });
							}}
						>
							<TextSample
								slug={style.slug}
								text={deferred.text || undefined}
								change={deferred.change}
							/>
						</button>
						<div className="tcopy">
							<CopyButton text={style.prompt} className="pbtn small">
								<span className="tcopy-label">
									<HugeiconsIcon
										icon={Copy01Icon}
										size={15}
										strokeWidth={2}
										aria-hidden="true"
									/>
									Copy prompt
									<span className="sr-only"> for {style.name}</span>
								</span>
							</CopyButton>
						</div>
					</li>
				))}
			</ol>
			{opened ? (
				<TextLightbox
					start={opened.index}
					quick={opened.quick}
					text={previewText || undefined}
					onClosed={() => setOpened(null)}
				/>
			) : null}
		</div>
	);
}
