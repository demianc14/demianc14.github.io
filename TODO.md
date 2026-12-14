# TODO

Pending work before and after publishing. The site shows a visible `TODO(demian)` marker for each missing item; none may remain when it goes live.

## Before publishing (blocking)

- [ ] **D3 screenshot.** Save it as `capturas/D3-produccion-marzo.png` (outside this repo); it is converted to WebP and added to the D1–D4 tab.
- [ ] **Consolidated workbook screenshot.** Save it as `capturas/Excel-consolidado.png`.
- [ ] **Workshop workbook.** Save a copy of the workshop `.xlsx` without the course "Instrucciones" sheet in `02_excel/public/`. Then: remove the local path from the copy, add it as `downloads/MetalurgicaAndina-taller-abril-mayo.xlsx` and set `"xlsx"` in `data/projects.json`.
- [ ] **Corrected English CV.** Replace `downloads/CV_Demian_Cruz_EN.pdf` with the corrected version (without "Practical AI Skills for Everyone", LinkedIn `/in/demian-cruz-r/`, 2 pages). Then remove the `downloads/CV_*.pdf` line from `.gitignore` and commit it. Until then the CV is local only and the "Download CV" button gives 404 once published.
- [ ] **D7 customer names.** Confirm that the customer names visible in the D7 screenshots are sample data from the course.
- [ ] **Football predictor figure.** Re-read `data/processed/live.json` the day the site goes live and update the result and its date in `data/projects.json` (current text: 14 Dec 2026, n = 312, RPS 0.204 vs 0.200). Never pick a league where the model wins.
- [ ] **Backup and replace V1.** Branch `v1-archive` and a tag on the current `demianc14.github.io`, then explicit OK before touching `main`. No force push.

## After publishing (check live)

- [ ] "View Excel file" opens in Office Online (it only works with the public URL).
- [ ] All downloads respond 200 on GitHub Pages; Lighthouse mobile > 90 on the live URL.
- [ ] Open Graph preview (LinkedIn Post Inspector).

## Known issues and notes

- The football predictor's latest GitHub Pages deploy (14 Dec) failed ("No artifacts named github-pages"); the live web shows data updated 13 Dec.
- Personal Finance Bot: the site uses the figures in the repo README (category 2 of 82). An earlier inventory said 2 of 83 and "33 of 35" for asking when it should; that last figure is no longer in the README and is not used.
- The `.pbix` data models are compressed and were not inspected; check the data source paths in Power BI Desktop (File → Options → Data source settings).
- Local check (14 Dec): Lighthouse mobile 99 / 100 / 100 / 100; no console errors; no horizontal overflow at 375, 768 and 1280 px; all 23 verification URLs open (DataCamp blocks scripts, so its 19 were opened in a browser).
- `prefers-reduced-motion` was not tested with the OS setting on.
