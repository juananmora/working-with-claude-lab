# TODO-234: Overlapping category labels in the "Tickets by category" chart

**Type:** Bug
**Area:** Frontend
**Priority:** Low

## Story

On the wall screen, the category names under the bars of the "Tickets by category"
chart run into each other. With the five seed categories, "Billing question",
"Damaged on arrival" and "Missing parts" overlap and cannot be read, in both the
light and the dark theme. Whoever looks at the dashboard has to guess which bar is
which, and the chart is meant to show at a glance where support tickets come from.

The cause is in `renderTicketsChart` in `src/main/resources/static/app.js`: the
viewBox is 480 units wide, each category gets `480 / rows.length` units (96 with
five categories), and each label is a single `<text>` centred under its bar with no
limit on its width. Any label longer than its slot spills into its neighbours.

Found during the `/code-review` of TODO-231. It was already there before that
change, so it was kept out of that PR.

## Acceptance criteria

- **AC-1** With the five seed categories, no two category labels in `#chart-tickets`
  overlap, and each label can be read in full (or is shortened with an ellipsis and
  the full name is available, for example in a `<title>` tooltip).
- **AC-2** It still works with longer names and with more categories (try eight).
  The labels still do not overlap.
- **AC-3** The bars, the "N open / total" values and the existing chart tests keep
  working. The tallest column is still the category with most tickets.
- **AC-4** Labels keep their `bar-label` class and take their colour from CSS
  variables, so they follow the light and dark themes (TODO-231). No colours in
  JavaScript.

Fences:

- Frontend only. No Java changes.
- No new dependencies (no npm packages, no Maven dependencies).
- Both test suites stay green (`./mvnw test` and `npm test`).

## Open questions

- Wrap long labels onto two lines, shorten them with an ellipsis, or rotate them?

## Definition of done

- Run `./mvnw test` and `npm test` and report both counts.
- Add a Jest test that fails on today's layout (for example: label slots wider than
  the space each category gets) and passes after the fix.
- Restart the app so the reviewer can check the chart in both themes.
