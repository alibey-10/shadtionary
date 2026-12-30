import type { ReactNode } from "react";
import { MotionPlate } from "@/components/plate/motion-plate";
import { firstOf, type MotionKind } from "@/components/plate/motion-preview";
import "@/components/plate/plate.css";

/**
 * `/styles/quick-view` and `/transitions/quick-view`: all of them, one at a time,
 * between their names.
 */
export function QuickView({
	kind,
	item,
	onPick,
	title,
	children,
}: {
	kind: MotionKind;
	/** The slug of the one that is shown, if not the first. */
	item?: string;
	onPick: (slug: string) => void;
	title: string;
	/** What to do here, in a line. */
	children: ReactNode;
}) {
	return (
		<div className="home">
			<div className="fold">
				<div className="pbar">
					<div className="intro">
						<h1>{title}</h1>
						<div className="intro-line">
							<p>{children}</p>
						</div>
					</div>
				</div>
				<MotionPlate kind={kind} slug={item ?? firstOf(kind)} onPick={onPick} />
			</div>
		</div>
	);
}
