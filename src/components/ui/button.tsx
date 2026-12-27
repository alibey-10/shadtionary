import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
	"group/button inline-flex shrink-0 items-center justify-center rounded-[10px] border-2 border-transparent text-[15px] font-semibold whitespace-nowrap select-none disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4.5",
	{
		variants: {
			variant: {
				default:
					"border-foreground bg-foreground text-(--pl-paper) hover:border-primary hover:bg-primary hover:text-primary-foreground",
				outline:
					"border-foreground bg-card text-foreground hover:bg-muted aria-expanded:bg-muted aria-pressed:bg-foreground aria-pressed:text-(--pl-paper)",
				secondary:
					"bg-secondary text-secondary-foreground hover:bg-(--pl-n2) aria-expanded:bg-(--pl-n2)",
				ghost: "hover:bg-muted aria-expanded:bg-muted",
				destructive: "border-destructive text-destructive hover:bg-muted",
				link: "text-foreground underline underline-offset-4 hover:decoration-2",
			},
			size: {
				default: "h-10 gap-2 px-4",
				xs: "h-7 gap-1 rounded-[7px] px-2 text-sm [&_svg:not([class*='size-'])]:size-3.5",
				sm: "h-9 gap-1.5 rounded-[9px] px-3 [&_svg:not([class*='size-'])]:size-4",
				lg: "h-11 gap-2 px-5 text-base",
				icon: "size-10",
				"icon-xs":
					"size-7 rounded-[7px] [&_svg:not([class*='size-'])]:size-3.5",
				"icon-sm": "size-9 rounded-[9px]",
				"icon-lg": "size-11",
			},
		},
		defaultVariants: {
			variant: "default",
			size: "default",
		},
	},
);

function Button({
	className,
	variant = "default",
	size = "default",
	...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
	return (
		<ButtonPrimitive
			data-slot="button"
			className={cn(buttonVariants({ variant, size, className }))}
			{...props}
		/>
	);
}

export { Button, buttonVariants };
