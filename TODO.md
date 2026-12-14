# TODO

Pending work before and after publishing. Missing items on the page show a visible `TODO(demian)` marker; none may remain when it goes live (none left as of 14 Dec).

## Before publishing (blocking)

- [ ] **Corrected English CV.** Replace `downloads/CV_Demian_Cruz_EN.pdf` with the corrected version (LinkedIn `/in/demian-cruz-r/`, 2 pages). Then remove the `downloads/CV_*.pdf` line from `.gitignore` and commit it. Until then the CV is local only and the "Download CV" button gives 404 once published.
- [ ] **Football predictor figure.** Re-read `data/processed/live.json` the day the site goes live and update the result and its date in `data/projects.json` (current text: 14 Dec 2026, n = 312, RPS 0.204 vs 0.200). Never pick a league where the model wins.
- [ ] **Backup and replace V1.** Branch `v1-archive` and a tag on the current `demianc14.github.io`, then explicit OK before touching `main`. No force push.

## Done (14 Dec 2026)

- [x] D3 screenshot added to the D1–D4 tab.
- [x] Consolidated workbook screenshot added.
- [x] Workshop workbook published as `downloads/MetalurgicaAndina-taller-abril-mayo.xlsx` (copy without the course instructions sheet; checked: no local paths, no e-mails, no external links, no `#REF!`).
- [x] D7 customer names and the bot screenshots are sample data (confirmed).

## After publishing (check live)

- [ ] "View Excel file" opens in Office Online (it only works with the public URL).
- [ ] All downloads respond 200 on GitHub Pages; Lighthouse mobile > 90 on the live URL.
- [ ] Open Graph preview (LinkedIn Post Inspector).

## Known issues and notes

- The football predictor's latest GitHub Pages deploy (14 Dec) failed ("No artifacts named github-pages"); the live web shows data updated 13 Dec.
- Personal Finance Bot: the site uses the figures in the repo README (category 2 of 82). An earlier inventory said 2 of 83 and "33 of 35" for asking when it should; that last figure is no longer in the README and is not used.
- The `.pbix` data models are compressed and were not inspected; check the data source paths in Power BI Desktop (File → Options → Data source settings).
- Local check (14 Dec): Lighthouse mobile 99 / 100 / 100 / 100; no console errors; no horizontal overflow at 375, 768 and 1280 px; all 23 verification URLs open (DataCamp blocks scripts, so its 19 were opened in a browser).
- Redesign check (14 Dec): Lighthouse mobile 100 / 100 / 100 / 100; no console errors; no horizontal overflow at 360, 768 and 1280 px; tabs, lightbox (previous/next, arrow keys, focus return) and mobile menu work by keyboard.
- `prefers-reduced-motion` was not tested with the OS setting on.
