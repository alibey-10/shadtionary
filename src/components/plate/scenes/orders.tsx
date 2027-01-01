import type * as React from "react";
import { Icon, Tile, useDrawn } from "./bento";
import { GOODS, Good, type GoodName } from "./goods";
import { Kite } from "./kite";
import "./orders.css";

function ConfirmPart() {
	const [sent, set, ref] = useDrawn(false);
	return (
		<div ref={ref} data-p="order-confirmation" className="box ok" data-ay=".5">
			<span data-s="Success icon" data-side="left" className="tk">
				<Icon of="tick" size={30} />
			</span>
			<b data-s="Heading" data-side="right">
				Thank you, Mia
			</b>
			<p data-s="Order number" data-side="left">
				Your order is number <b>2048</b>
			</p>
			<div data-s="Order items" data-side="right" className="fx">
				<Good of="ember" className="box" />
				<Good of="reel" className="box" />
				<Good of="reel" className="box" />
			</div>
			<p data-s="Next steps" data-side="left">
				We pack it today. You get an email when it leaves.
			</p>
			<button
				data-s="Track button"
				data-side="right"
				type="button"
				className="btn go"
			>
				Track the parcel
			</button>
			<button
				data-s="Receipt link"
				data-side="left"
				type="button"
				className="lk"
				aria-pressed={sent}
				onClick={() => set(!sent)}
			>
				{sent ? "It is in your inbox" : "Send me the receipt"}
			</button>
		</div>
	);
}

const STOPS: [React.ComponentProps<typeof Icon>["of"], string, string][] = [
	["card", "Ordered", "June 12"],
	["parcel", "Packed", "June 13"],
	["truck", "On its way", "Today, 08:12"],
	["home", "Delivered", "June 18"],
];
const NEWS = [
	["Today, 08:12", "Left the depot in Porto"],
	["June 15, 21:40", "Reached the depot in Porto"],
	["June 13, 16:05", "Picked up from our workshop"],
];

function TrackerPart() {
	const [all, set, ref] = useDrawn(false);
	return (
		<div ref={ref} data-p="order-tracker" className="box trk" data-ay=".09">
			<small className="dim">Order 2048</small>
			<b data-s="Estimated delivery" data-side="left">
				Arrives on Thursday
			</b>
			<ol>
				{STOPS.map(([icon, name, when], i) => (
					<li
						key={name}
						data-done={i < 2 ? "" : undefined}
						aria-current={i === 2 ? "step" : undefined}
					>
						{i ? (
							<i
								data-s={i === 3 ? "Progress line" : undefined}
								data-side="top"
							/>
						) : null}
						<span
							data-s={
								i === 2 ? "Current step" : i ? undefined : "Completed step"
							}
							data-side={i ? "top" : "left"}
							className="ic"
						>
							<Icon of={icon} size={21} />
						</span>
						<b data-s={i === 3 ? "Step label" : undefined} data-side="right">
							{name}
						</b>
						<small
							data-s={i ? undefined : "Step date"}
							data-side="left"
							className="dim"
						>
							{when}
						</small>
					</li>
				))}
			</ol>
			<div className="news">
				{NEWS.slice(0, all ? 3 : 2).map(([when, what], i) => (
					<p
						key={when}
						data-s={i ? undefined : "Latest update"}
						data-side="left"
						className="fx"
					>
						<b>{what}</b>
						<small className="dim gap">{when}</small>
					</p>
				))}
			</div>
			<button
				data-s="All updates link"
				data-side="bottom"
				type="button"
				className="lk"
				aria-expanded={all}
				onClick={() => set(!all)}
			>
				{all ? "Fewer updates" : "All updates"}
				<Icon of={all ? "minus" : "plus"} size={13} />
			</button>
		</div>
	);
}

type Past = {
	no: number;
	day: string;
	sum: number;
	state: string;
	goods: GoodName[];
};
const PAST: Past[] = [
	{
		no: 2048,
		day: "June 12, 2026",
		sum: 104,
		state: "On its way",
		goods: ["ember", "reel", "reel"],
	},
	{
		no: 1873,
		day: "March 3, 2026",
		sum: 93,
		state: "Delivered",
		goods: ["jacket", "tail"],
	},
	{
		no: 1610,
		day: "August 21, 2025",
		sum: 102,
		state: "Sent back",
		goods: ["stunt", "tape"],
	},
];

function HistoryPart() {
	const [again, set, ref] = useDrawn<number[]>([]);
	return (
		<div ref={ref} data-p="order-history" className="hist" data-ay=".04">
			{PAST.map(({ no, day, sum, state, goods }, i) => (
				<div
					key={no}
					data-s={i === 2 ? "Order" : undefined}
					data-side="left"
					data-ax="0"
					className="box"
				>
					<div className="fx hd">
						<b data-s={i ? undefined : "Order number"} data-side="left">
							Order {no}
						</b>
						<span
							data-s={i ? undefined : "Date"}
							data-side="top"
							className="dim"
						>
							{day}
						</span>
						<span
							data-s={i ? undefined : "Status"}
							data-side="right"
							className="gap stt"
							data-on={i ? undefined : ""}
						>
							{state}
						</span>
					</div>
					<div className="fx bd">
						<span
							data-s={i === 1 ? "Thumbnails" : undefined}
							data-side="left"
							className="fx"
						>
							{goods.map((of, n) => (
								// biome-ignore lint/suspicious/noArrayIndexKey: static list
								<Good key={n} of={of} on={n % 2 ? "n1" : "n2"} />
							))}
						</span>
						<b data-s={i ? undefined : "Total"} data-side="top" className="gap">
							${sum}
						</b>
						<button
							data-s={i === 2 ? "Buy again button" : undefined}
							data-side="right"
							type="button"
							className="btn"
							aria-pressed={i ? again.includes(no) : undefined}
							onClick={() =>
								i &&
								set(
									again.includes(no)
										? again.filter((n) => n !== no)
										: [...again, no],
								)
							}
						>
							{i === 0
								? "Track"
								: again.includes(no)
									? "In your bag"
									: "Buy again"}
						</button>
					</div>
				</div>
			))}
		</div>
	);
}

const LINES: [GoodName, number][] = [
	["ember", 1],
	["reel", 2],
];

function InvoicePart() {
	const [saved, set, ref] = useDrawn(false);
	return (
		<div ref={ref} data-p="invoice" className="inv" data-ax="1" data-ay=".1">
			<div className="box">
				<div className="fx">
					<div data-s="Seller" data-side="left" className="fx sel">
						<svg viewBox="-75 -100 150 220" width="25" aria-hidden="true">
							<Kite tail={0} />
						</svg>
						<span>
							<b>Updraft</b>
							<br />
							<small className="dim">3 Pier Street, Porto</small>
						</span>
					</div>
					<span data-s="Payment status" data-side="right" className="paid gap">
						Paid
					</span>
				</div>
				<b data-s="Invoice number" data-side="left" className="big">
					Invoice 2026-2048
				</b>
				<div className="who">
					<p data-s="Customer" data-side="left">
						<small className="dim">For</small>
						<br />
						Mia Okafor
					</p>
					<p data-s="Date" data-side="right">
						<small className="dim">Date</small>
						<br />
						June 12, 2026
					</p>
				</div>
				<table>
					<tbody>
						{LINES.map(([of, n], i) => (
							<tr
								key={of}
								data-s={i ? undefined : "Line item"}
								data-side="left"
								data-ax="-.017"
							>
								<td>
									{n} × {GOODS[of].name}
								</td>
								<td>${n * GOODS[of].price}.00</td>
							</tr>
						))}
						<tr>
							<td>Code BREEZE10</td>
							<td>-$10.00</td>
						</tr>
						<tr>
							<td>Delivery</td>
							<td>$6.00</td>
						</tr>
						<tr data-s="Tax" data-side="right" data-ax="1.017">
							<td>Tax, 8.3%</td>
							<td>$8.00</td>
						</tr>
					</tbody>
					<tfoot>
						<tr data-s="Total" data-side="left" data-ax="0">
							<td>Total</td>
							<td>$104.00</td>
						</tr>
					</tfoot>
				</table>
			</div>
			<button
				data-s="Download button"
				data-side="right"
				type="button"
				className="btn"
				onClick={() => set(!saved)}
			>
				<Icon of={saved ? "tick" : "file"} size={16} />
				{saved ? "Saved" : "Save as PDF"}
			</button>
		</div>
	);
}

export function Orders() {
	return (
		<div className="sc bn bn-ord">
			<Tile at="1/1/2/6">
				<ConfirmPart />
			</Tile>
			<Tile at="1/6/2/13">
				<TrackerPart />
			</Tile>
			<Tile at="2/1/3/8">
				<HistoryPart />
			</Tile>
			<Tile at="2/8/3/13">
				<InvoicePart />
			</Tile>
		</div>
	);
}
