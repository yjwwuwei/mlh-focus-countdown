# mlh-focus-countdown

A tiny, offline focus timer for MLH Global Hack Week: Open Source Week.

## Run

Open `index.html` in a browser. It works directly from `file://` and makes no network requests.

Enter whole minutes (0–999) and seconds (0–59), then choose **Start**. The same button pauses and resumes; **Reset** restores the configured duration. A completed timer shows a clear “Time’s up” message. The page uses a monotonic deadline, so delayed updates (such as in a background tab) do not make the countdown drift.

## Limitations

The timer is local to the open page and does not play an alarm or persist after the page is closed. Browser scheduling may delay the visual update in a background tab, but not the measured end time.

## Test

With Node.js, run `node --test`. Tests use the timer implementation embedded in `index.html`; no dependencies or build step are needed.
