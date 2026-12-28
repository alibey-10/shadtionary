A progress bar is a line that fills up to show how much of something is done. A number next to it, such as 62%, often says the same.

Use it when you can measure how far along something is, such as an upload. When you cannot, use a [Spinner](/content/spinner). For the steps of a form, such as "2 of 4", there is the [Stepper](/content/stepper).

## Also known as

- **Loading bar** — also the thin line across the top of a page that is loading
- **Progress indicator** — also used for spinners
- **Percentage bar**
- **Progress** — the name in shadcn/ui
- **Meter** — a different thing: it shows an amount, such as how full a disk is

## Component Anatomy

| Part | Role |
|------|------|
| **Progress** (Root) | The whole progress bar with its text |
| **ProgressLabel** | Says what is being done, such as "Uploading photo" |
| **ProgressValue** | How much is done, as a number |
| **ProgressTrack** | The full length of the line, for all of the work |
| **ProgressIndicator** | The filled part, which grows as the work gets done |

## Common use cases

Use a progress bar when people **wait for something that can be measured**:

- **Uploads and downloads** — how much of the file has arrived
- **Installing** — how far the setup has got
- **Long jobs** — 340 of 900 photos sorted
- **Goals** — how much of a course or a profile is finished

Avoid a progress bar when you cannot tell how much is left (use a spinner), when a page is loading its content (use a skeleton), or when the wait is over in a second.

**It only moves forward**: a bar that jumps back or waits at 99% is not believed the next time. **What is left**, such as "2 minutes to go", often helps more than the percentage. **At the end**, say that it is done and what comes next.

## In a prompt

It fills from left to right as the work gets done and never goes back. At 100% it says that it is finished.
