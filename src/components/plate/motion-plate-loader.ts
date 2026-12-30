import * as React from "react";
import type { MotionPlate } from "./motion-plate";

type Plate = typeof MotionPlate;

let loading: Promise<Plate> | undefined;

const load = () => {
	loading ??= import("./motion-plate").then(
		(m) => {
			motionPlate.loaded = m.MotionPlate;
			return m.MotionPlate;
		},
		(error) => {
			// So that it can be tried again.
			loading = undefined;
			throw error;
		},
	);
	return loading;
};

/** The styles and transitions view, kept out of the code of the other pages. */
export const motionPlate: {
	/** Set once it is here: then it shows at once, without an empty moment. */
	loaded?: Plate;
	Lazy: React.LazyExoticComponent<Plate>;
	load: () => Promise<Plate>;
} = {
	Lazy: React.lazy(async () => ({ default: await load() })),
	load,
};
