import * as React from "react";
import { Icon, Tile, useDrawn } from "./bento";
import { GOODS, Good, type GoodName } from "./goods";
import { Kite } from "./kite";
import { escapeTo } from "./on-visit";
import "./checkout.css";

type Row = { of: GoodName; text: string; n: number };
const BAG: Row[] = [
	{ of: "ember", text: "Medium, ember", n: 1 },
	{ of: "reel", text: "Holds 330 feet", n: 2 },
];

const totalOf = (rows: Row[]) =>
	rows.reduce((sum, { of, n }) => sum + GOODS[of].price * n, 0);

function CartPart() {
	const [rows, set, ref] = useDrawn(BAG);
	const change = (of: GoodName, by: number) =>
		set(rows.map((r) => (r.of === of ? { ...r, n: r.n + by } : r)));
	const count = rows.reduce((sum, r) => sum + r.n, 0);
	return (
		<div ref={ref} data-p="shopping-cart" className="box cart" data-ay=".12">
			<div className="fx hd">
				<b data-s="Heading" data-side="left" className="big">
					Your bag
				</b>
				<span className="dim">
					{count === 1 ? "1 thing" : `${count} things`}
				</span>
			</div>
			{rows.map(({ of, text, n }, i) => (
				<div
					key={of}
					data-s={i === 1 ? "Line item" : undefined}
					data-side="left"
					data-ax="0"
					data-ay=".12"
					className="fx ln"
				>
					<Good of={of} data-s={i ? undefined : "Thumbnail"} data-side="left" />
					<span className="nm">
						<b>{GOODS[of].name}</b>
						<br />
						<span
							data-s={i ? undefined : "Selected options"}
							data-side="top"
							data-ax=".85"
							className="dim"
						>
							{text}
						</span>
					</span>
					<span
						data-s={i ? undefined : "Quantity"}
						data-in={i ? undefined : "quantity-selector"}
						data-side="top"
						className="qty"
					>
						<button
							data-in-s={i ? undefined : "Decrease button"}
							data-side="left"
							type="button"
							aria-label={`One ${GOODS[of].name.toLowerCase()} less`}
							disabled={n < 2}
							onClick={() => change(of, -1)}
						>
							<Icon of="minus" size={13} />
						</button>
						<span data-in-s={i ? undefined : "Number input"} data-side="top">
							{n}
						</span>
						<button
							data-in-s={i ? undefined : "Increase button"}
							data-side="right"
							type="button"
							aria-label={`One ${GOODS[of].name.toLowerCase()} more`}
							disabled={n > 8}
							onClick={() => change(of, 1)}
						>
							<Icon of="plus" size={13} />
						</button>
					</span>
					<b
						data-s={i ? undefined : "Line total"}
						data-side="top"
						className="pr"
					>
						${GOODS[of].price * n}
					</b>
					<button
						data-s={i === 1 ? "Remove button" : undefined}
						data-side="right"
						type="button"
						className="ib"
						aria-label={`Remove the ${GOODS[of].name.toLowerCase()}`}
						onClick={() => set(rows.filter((r) => r.of !== of))}
					>
						<Icon of="trash" size={17} />
					</button>
				</div>
			))}
			{rows.length ? null : (
				<div className="none">
					<p>Nothing in here yet.</p>
					<button type="button" className="btn" onClick={() => set(BAG)}>
						Put it back
					</button>
				</div>
			)}
			<div className="fx ft">
				<span data-s="Subtotal" data-side="left">
					Subtotal <b>${totalOf(rows)}</b>
				</span>
				<button
					data-s="Checkout button"
					data-side="right"
					type="button"
					className="btn go gap"
					disabled={!rows.length}
				>
					Go to checkout <Icon of="right" size={14} />
				</button>
			</div>
		</div>
	);
}

function SummaryPart() {
	const [paid, set, ref] = useDrawn(false);
	return (
		<div ref={ref} data-p="order-summary" className="box os" data-ay=".08">
			<b data-s="Title" data-side="left" className="big">
				Your order
			</b>
			{BAG.map(({ of, n }, i) => (
				<div
					key={of}
					data-s={i ? undefined : "Line item"}
					data-side="left"
					data-ax="0"
					className="fx ln"
				>
					<Good of={of} />
					<span>
						<b>{GOODS[of].name}</b>
						<br />
						<span className="dim">{n === 1 ? "One" : "Two"}</span>
					</span>
					<b className="gap">${GOODS[of].price * n}</b>
				</div>
			))}
			<dl>
				<div>
					<dt>Subtotal</dt>
					<dd data-s="Subtotal" data-side="right">
						$100
					</dd>
				</div>
				<div>
					<dt data-s="Discount" data-side="left">
						Code BREEZE10
					</dt>
					<dd className="red">-$10</dd>
				</div>
				<div>
					<dt>Delivery</dt>
					<dd data-s="Delivery" data-side="right">
						$6
					</dd>
				</div>
				<div>
					<dt data-s="Tax" data-side="left">
						Tax
					</dt>
					<dd>$8</dd>
				</div>
				<div className="sum">
					<dt>Total</dt>
					<dd data-s="Total" data-side="right">
						$104
					</dd>
				</div>
			</dl>
			<button
				data-s="Checkout button"
				data-side="left"
				type="button"
				className={paid ? "btn" : "btn go"}
				onClick={() => set(!paid)}
			>
				{paid ? "On to payment" : "Go to checkout"}
			</button>
		</div>
	);
}

function MiniPart() {
	const id = React.useId();
	const [open, set, ref] = useDrawn(true);
	const bag = React.useRef<HTMLButtonElement>(null);
	return (
		<div ref={ref} className="shop">
			<div className="fx top">
				<svg viewBox="-75 -100 150 220" width="22" aria-hidden="true">
					<Kite tail={0} />
				</svg>
				<b>Updraft</b>
			</div>
			{/* biome-ignore lint/a11y/noStaticElementInteractions: Escape shuts the cart from any button in it */}
			<div
				data-p="mini-cart"
				className="mini"
				data-ay=".2"
				onKeyDown={(e) => open && escapeTo(e, bag.current)}
			>
				<button
					ref={bag}
					data-s="Cart icon"
					data-side="right"
					type="button"
					className="btn bg"
					aria-expanded={open}
					aria-controls={id}
					onClick={() => set(!open)}
				>
					<Icon of="bag" size={17} /> Bag
					<span data-s="Count" data-side="top">
						3
					</span>
				</button>
				<div id={id} className="box pan" data-shut={open ? undefined : ""}>
					<p data-s="Added to cart message" data-side="left" className="fx">
						<Icon of="tick" size={15} /> The reels are in your bag
					</p>
					{[BAG[1], BAG[0]].map(({ of, n }, i) => (
						<div
							key={of}
							data-s={i ? undefined : "Line item"}
							data-side="left"
							data-ax="0"
							className="fx ln"
						>
							<Good of={of} />
							<span>
								<b>{GOODS[of].name}</b>
								<br />
								<span className="dim">{n === 1 ? "One" : "Two"}</span>
							</span>
							<b className="gap">${GOODS[of].price * n}</b>
						</div>
					))}
					<p data-s="Subtotal" data-side="right" className="fx st">
						Subtotal <b className="gap">$100</b>
					</p>
					<div className="fx bt">
						<button
							data-s="View cart button"
							data-side="left"
							type="button"
							className="btn"
						>
							See bag
						</button>
						<button
							data-s="Checkout button"
							data-side="right"
							type="button"
							className="btn go"
						>
							Checkout
						</button>
					</div>
				</div>
			</div>
		</div>
	);
}

const CODES: Record<string, string> = {
	BREEZE10: "takes off $10",
	BEACH: "sends it for free",
};

function PromoPart() {
	const id = React.useId();
	const [{ text, on, wrong }, set, ref] = useDrawn({
		text: "",
		on: "BREEZE10",
		wrong: false,
	});
	return (
		<form
			// The state only needs an element inside the page.
			ref={ref as unknown as React.Ref<HTMLFormElement>}
			data-p="promo-code-field"
			className="bare promo"
			data-ax="1"
			data-ay=".5"
			onSubmit={(e) => {
				e.preventDefault();
				const code = text.trim().toUpperCase();
				if (!code) return;
				set(
					CODES[code]
						? { text: "", on: code, wrong: false }
						: { text, on, wrong: true },
				);
			}}
		>
			<label data-s="Label" data-side="left" htmlFor={id}>
				Do you have a code?
			</label>
			<div className="fx">
				<span
					data-s="Code field"
					data-side="left"
					className="fld fr"
					data-bad={wrong ? "" : undefined}
				>
					<input
						id={id}
						autoComplete="off"
						spellCheck={false}
						placeholder="Such as BEACH"
						aria-invalid={wrong}
						aria-describedby={`${id}e`}
						value={text}
						onChange={(e) => set({ text: e.target.value, on, wrong: false })}
					/>
				</span>
				<button
					data-s="Apply button"
					data-side="right"
					type="submit"
					className="btn blk"
				>
					Apply
				</button>
			</div>
			<div id={`${id}e`} className="fx res" aria-live="polite">
				{wrong ? (
					<b data-s="Error message" data-side="bottom" className="red">
						We do not know this code
					</b>
				) : on ? (
					<span data-s="Applied code" data-side="bottom" className="fx cd">
						<Icon of="tag" size={15} />
						<b>{on}</b> {CODES[on]}
						<button
							data-s="Remove button"
							data-side="right"
							type="button"
							aria-label="Remove the code"
							onClick={() => set({ text, on: "", wrong: false })}
						>
							<Icon of="cross" size={12} />
						</button>
					</span>
				) : (
					<span className="dim">BREEZE10 works, too</span>
				)}
			</div>
		</form>
	);
}

const WALLETS = ["Apple Pay", "Google Pay", "PayPal"];

function ExpressPart() {
	const [at, set, ref] = useDrawn(-1);
	return (
		<div
			ref={ref}
			data-p="express-checkout"
			className="bare xp"
			data-ax="1"
			data-ay=".48"
		>
			<b data-s="Heading" data-side="top">
				Pay in one step
			</b>
			<div className="g">
				{WALLETS.map((name, i) => (
					<button
						key={name}
						data-s={i ? undefined : "Wallet button"}
						data-side="left"
						type="button"
						aria-pressed={i === at}
						onClick={() => set(i === at ? -1 : i)}
					>
						{i === at ? "Opening" : name}
					</button>
				))}
			</div>
			<p data-s="Or divider" data-side="right" data-ax="1">
				<span>or fill in the form</span>
			</p>
		</div>
	);
}

const SPEEDS: [string, string, number][] = [
	["Standard", "Thursday, June 18", 6],
	["Express", "Tomorrow", 14],
];

function FormPart() {
	const id = React.useId();
	const [now, set, ref] = useDrawn({
		mail: "mia@updraft.example",
		name: "Mia Okafor",
		street: "12 Harbour Road",
		town: "Porto",
		zip: "4150",
		speed: 0,
	});
	const field = (
		key: "mail" | "name" | "street" | "town" | "zip",
		label: string,
		part?: string,
		side = "left",
	) => (
		<div className={`f-${key}`}>
			<label htmlFor={`${id}${key}`}>{label}</label>
			<span data-s={part} data-side={side} className="fld fr">
				<input
					id={`${id}${key}`}
					autoComplete="off"
					value={now[key]}
					onChange={(e) => set({ ...now, [key]: e.target.value })}
				/>
			</span>
		</div>
	);
	return (
		<div ref={ref} data-p="checkout-form" className="box ck1" data-ay=".04">
			<b data-s="Section title" data-side="left" className="big">
				Contact
			</b>
			{field("mail", "Email", "Email field", "right")}
			<b className="big">Address</b>
			<div
				data-s="Shipping address"
				data-side="left"
				data-ax="0"
				className="adr"
			>
				{field("name", "Full name")}
				{field("street", "Street")}
				{field("town", "City")}
				{field("zip", "ZIP code")}
			</div>
			<b className="big">Delivery</b>
			<div
				data-s="Delivery options"
				data-p="delivery-options"
				data-side="right"
				className="spd"
			>
				{SPEEDS.map(([name, when, price], i) => (
					<label
						key={name}
						data-s={now.speed === i ? "Selected option" : "Option"}
						data-side="left"
					>
						<input
							type="radio"
							name={`${id}speed`}
							checked={now.speed === i}
							onChange={() => set({ ...now, speed: i })}
						/>
						<span>
							<b>{name}</b>
							<br />
							<span
								data-s={i ? undefined : "Delivery time"}
								data-side="bottom"
								className="dim"
							>
								{when}
							</span>
						</span>
						<b
							data-s={i ? "Delivery price" : undefined}
							data-side="right"
							className="gap"
						>
							${price}
						</b>
					</label>
				))}
			</div>
			<div data-s="Payment section" data-side="left" className="fx pay">
				<b className="big">Payment</b>
				<span className="fx gap">
					<Icon of="card" size={19} /> Credit card ending in 4242
				</span>
			</div>
			<button
				data-s="Pay button"
				data-side="right"
				type="button"
				className="btn go"
			>
				Pay ${98 + SPEEDS[now.speed][2]}
			</button>
		</div>
	);
}

const WAYS = ["Credit card", "Bank transfer", "Pay later"];
const NOTES = [
	"",
	"You get our bank details by email. The kite leaves when the money is here.",
	"Fly first and pay within 30 days. It costs nothing extra.",
];

function PaymentPart() {
	const id = React.useId();
	const [now, set, ref] = useDrawn({
		way: 0,
		number: "4242 4242 4242 4242",
		until: "08 / 29",
		code: "",
	});
	const field = (
		key: "number" | "until" | "code",
		label: string,
		part: string,
		side: string,
		hint = "",
	) => (
		<div>
			<label htmlFor={`${id}${key}`}>{label}</label>
			<span data-s={part} data-side={side} className="fld fr">
				<input
					id={`${id}${key}`}
					autoComplete="off"
					data-1p-ignore=""
					inputMode="numeric"
					placeholder={hint}
					value={now[key]}
					onChange={(e) => set({ ...now, [key]: e.target.value })}
				/>
				{key === "number" ? (
					<Icon
						data-s="Card logo"
						data-side="right"
						of="card"
						size={21}
						className="gap"
					/>
				) : null}
			</span>
		</div>
	);
	return (
		<div ref={ref} data-p="payment-form" className="box pf" data-ay=".045">
			{WAYS.map((name, i) => (
				<div key={name} data-on={i === now.way ? "" : undefined}>
					<label
						data-s={i === now.way ? "Payment method" : undefined}
						data-side="left"
						className="fx way"
					>
						<input
							type="radio"
							name={`${id}way`}
							checked={i === now.way}
							onChange={() => set({ ...now, way: i })}
						/>
						{name}
						<Icon
							of={i === 0 ? "card" : i === 1 ? "home" : "calendar"}
							size={19}
							className="gap"
						/>
					</label>
					{i !== now.way ? null : i ? (
						<p className="note">{NOTES[i]}</p>
					) : (
						<div className="crd">
							{field("number", "Card number", "Card number field", "left")}
							<div className="two">
								{field("until", "Valid until", "Expiration date field", "left")}
								{field(
									"code",
									"Security code",
									"Security code field",
									"right",
									"3 digits",
								)}
							</div>
						</div>
					)}
				</div>
			))}
			<p data-s="Security note" data-side="bottom" className="fx safe">
				<Icon of="lock" size={15} /> We never see your card number
			</p>
		</div>
	);
}

export function Checkout() {
	return (
		<div className="sc bn bn-pay">
			<Tile at="1/1/3/8">
				<CartPart />
			</Tile>
			<Tile at="1/8/2/13">
				<PromoPart />
			</Tile>
			<Tile at="2/8/3/13">
				<ExpressPart />
			</Tile>
			<Tile at="3/1/4/6" className="mt">
				<MiniPart />
			</Tile>
			<Tile at="3/6/4/13">
				<PaymentPart />
			</Tile>
			<Tile at="4/1/5/8">
				<FormPart />
			</Tile>
			<Tile at="4/8/5/13">
				<SummaryPart />
			</Tile>
		</div>
	);
}
