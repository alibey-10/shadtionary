import {
	Add01Icon,
	ArrowLeft02Icon,
	ArrowRight02Icon,
	Cancel01Icon,
	MoreVerticalIcon,
	RefreshIcon,
	SquareLock02Icon,
	StarIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import "./browser-chrome.css";

/**
 * The top of the browser window that a page on the Plate is shown in: a tab
 * with its name, and its address. A picture, like the page below it, but not
 * part of the Scene. See "Browser window" in design.md.
 */
export function BrowserChrome({ name, path }: { name: string; path: string }) {
	return (
		<div className="bw" aria-hidden="true">
			<div className="bw-tabs">
				<div className="bw-lights">
					<i />
					<i />
					<i />
				</div>
				<div className="bw-tab">
					{/* The kite shop's own icon. */}
					<svg viewBox="0 0 16 16" width="17" height="17" aria-hidden="true">
						<path className="bw-kite" d="M8 .8 13.6 6.4 8 15.2 2.4 6.4Z" />
						<path className="bw-spar" d="M8 .8V15.2M2.4 6.4H13.6" />
					</svg>
					<span>{name} · Updraft</span>
					<HugeiconsIcon icon={Cancel01Icon} size={14} strokeWidth={2.4} />
				</div>
				<HugeiconsIcon icon={Add01Icon} size={18} strokeWidth={2.2} />
			</div>
			<div className="bw-tools">
				<HugeiconsIcon icon={ArrowLeft02Icon} size={21} strokeWidth={2} />
				<HugeiconsIcon
					className="bw-off"
					icon={ArrowRight02Icon}
					size={21}
					strokeWidth={2}
				/>
				<HugeiconsIcon icon={RefreshIcon} size={19} strokeWidth={2} />
				<div className="bw-address">
					<HugeiconsIcon icon={SquareLock02Icon} size={15} strokeWidth={2.2} />
					<span>
						<b>updraft.example</b>
						{path ? `/${path}` : null}
					</span>
					<HugeiconsIcon icon={StarIcon} size={17} strokeWidth={2} />
				</div>
				<HugeiconsIcon icon={MoreVerticalIcon} size={20} strokeWidth={2.4} />
			</div>
		</div>
	);
}
