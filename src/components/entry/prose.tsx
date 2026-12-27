import { Link } from "@tanstack/react-router";
import type * as React from "react";
import type { Block, Row } from "@/lib/content.parse";

const MARK =
	/(`[^`]+`|\*\*.+?\*\*|(?<![\w*])\*[^*]+\*(?![\w*])|\[[^\]]+\]\([^)\s]+\))/;

/** Inline Markdown: bold, italic, code and links. */
export function Inline({ md }: { md: string }): React.ReactNode {
	return md.split(MARK).map((piece, i) => {
		const key = `${i}${piece}`;
		if (i % 2 === 0) return piece.replace(/\\([|*_`<>])/g, "$1");
		if (piece.startsWith("`"))
			return (
				<code key={key} className="ent-code">
					{piece.slice(1, -1)}
				</code>
			);
		if (piece.startsWith("**"))
			return (
				<strong key={key}>
					<Inline md={piece.slice(2, -2)} />
				</strong>
			);
		if (piece.startsWith("*"))
			return (
				<em key={key}>
					<Inline md={piece.slice(1, -1)} />
				</em>
			);
		const [, text = "", href = ""] = /^\[(.+)\]\((.+)\)$/.exec(piece) ?? [];
		return href.startsWith("/") ? (
			<Link key={key} to={href} className="ent-link">
				<Inline md={text} />
			</Link>
		) : (
			<a
				key={key}
				href={href}
				className="ent-link"
				target="_blank"
				rel="noopener noreferrer"
			>
				<Inline md={text} />
			</a>
		);
	});
}

/** Terms with an explanation each, one per line, ruled like a word list. */
export function Rows({ rows }: { rows: Row[] }) {
	return (
		<dl className="ent-rows">
			{rows.map((row) => (
				<div key={row.termMd + row.textMd}>
					<dt>
						<Inline md={row.termMd} />
					</dt>
					<dd>
						<Inline md={row.textMd} />
					</dd>
				</div>
			))}
		</dl>
	);
}

function List({ rows }: { rows: Row[] }) {
	return rows.every((row) => row.termMd) ? (
		<Rows rows={rows} />
	) : (
		<ul className="ent-list">
			{rows.map((row) => (
				<li key={row.termMd + row.textMd}>
					{row.termMd ? <strong>{row.termMd}. </strong> : null}
					<Inline md={row.textMd} />
				</li>
			))}
		</ul>
	);
}

/**
 * A Markdown table. On phones every row turns into its name with the values
 * side by side under it, so nothing scrolls sideways.
 */
function Table({ head, rows }: { head: string[]; rows: string[][] }) {
	const names = head.map((cell) => cell.replace(/\*\*/g, ""));
	return (
		<table
			className="ent-table"
			style={{ "--ent-cols": head.length - 1 } as React.CSSProperties}
		>
			<thead>
				<tr>
					{names.map((name) => (
						<th key={name} scope="col">
							<Inline md={name} />
						</th>
					))}
				</tr>
			</thead>
			<tbody>
				{rows.map(([label = "", ...cells]) => (
					<tr key={label}>
						<th scope="row">
							<Inline md={label.replace(/\*\*/g, "")} />
						</th>
						{names.slice(1).map((name, i) => (
							<td key={name} data-name={name}>
								<Inline md={cells[i] ?? ""} />
							</td>
						))}
					</tr>
				))}
			</tbody>
		</table>
	);
}

export function Blocks({ blocks }: { blocks: Block[] }) {
	return blocks.map((block, i) => {
		const key = `${i}${block.kind}`;
		switch (block.kind) {
			case "p":
				return (
					<p key={key}>
						<Inline md={block.md} />
					</p>
				);
			case "list":
				return <List key={key} rows={block.rows} />;
			default:
				return <Table key={key} head={block.head} rows={block.rows} />;
		}
	});
}

/** Part of an article: its heading in the margin, its text beside it. */
export function Section({
	title,
	children,
}: {
	title: React.ReactNode;
	children: React.ReactNode;
}) {
	return (
		<section className="ent-section">
			<h2 className="ent-title">{title}</h2>
			<div className="ent-text">{children}</div>
		</section>
	);
}
