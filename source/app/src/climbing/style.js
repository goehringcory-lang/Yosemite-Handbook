// The few styles the climbing pictures and stories need, added once.
const CSS = `
.duo .t .cl-res { border-left: 5px solid var(--line); background: var(--soft); border-radius: 0 8px 8px 0; padding: 10px 14px; font-size: 17px; }
.duo .t .cl-res strong { display: block; }
.duo .t .cl-res.holds { border-color: #1f7a4d; }
.duo .t .cl-res.slips { border-color: #b0351c; }
.duo .t .cl-res.maybe { border-color: #c2700f; }
.duo .t .cl-ft { font: 650 18px/1.3 var(--disp); }
.al-pic.cl-nose > canvas.full { inset: 0; width: 100%; height: 100%; }
@media (min-width: 901px) { .duo > .t.cl-tbl { padding-top: 56px; } }
.duo > .v.cl-rope { background: #0b1726; }
/* a real photograph in the corner of a drawing, small or over all of it (photoBeside in common.js) */
.duo .v .cl-chip { position: absolute; inset: auto 14px 14px auto; z-index: 3; width: 136px; height: auto; margin: 0; padding: 0; border: 2px solid #fff; border-radius: 8px; overflow: hidden; background: #0f1d1c; color: #fff; font: 650 15px/1.2 var(--disp); text-align: left; cursor: pointer; box-shadow: 0 2px 12px rgba(0, 0, 0, .4); }
.duo .v .cl-chip.high { inset: 14px 14px auto auto; }
.duo .v .cl-chip[hidden] { display: none; }
.duo .v .cl-chip:hover { border-color: #ffd34d; }
.duo .v .cl-chip img { display: block; width: 100%; height: 88px; object-fit: cover; }
.duo .v .cl-chip span { display: block; padding: 6px 9px 7px; }
.duo .v .cl-chip[aria-expanded='true'] { inset: auto 14px 14px auto; width: auto; }
.duo .v .cl-chip[aria-expanded='true'] img { display: none; }
.duo .v .cl-chip[aria-expanded='true'] span { padding: 10px 13px 11px; }
.duo .v .cl-real { position: absolute; inset: 0; z-index: 2; width: auto; height: auto; margin: 0; display: grid; grid-template-rows: minmax(0, 1fr) auto; background: #0f1d1c; color: #eef4f1; }
.duo .v .cl-real img { width: 100%; height: 100%; padding: 12px 12px 0; object-fit: contain; }
.duo .v .cl-real figcaption { min-height: 66px; padding: 9px 196px 12px 16px; font-size: 15px; line-height: 1.35; }
.duo .v .cl-real figcaption strong { display: block; font-size: 17px; }
.duo .v .cl-real figcaption a { color: inherit; }
.cl-sec { margin-top: 6px; }
.cl-story .cl-when { font: 650 15px/1.2 var(--disp); letter-spacing: .07em; text-transform: uppercase; color: var(--mut); margin: 0; }
#below .fact.cl-story h4 { font-size: 21px; margin: 2px 0 8px; }
.cl-story p { margin: 0 0 10px; }
.cl-story .cl-ask { font-weight: 600; color: var(--hi); }
.cl-story.fact > .fsrc { grid-column: 1 / -1; }
.cl-sec h3 { margin: 26px 0 12px; }
.cl-set[open] { padding-bottom: 22px; }
.cl-set h3 { display: inline; margin: 0 8px 0 2px; }
.cl-set summary span { color: var(--mut); }
.cl-gal { display: grid; grid-template-columns: repeat(auto-fill, minmax(168px, 1fr)); gap: 18px 14px; align-items: start; }
.cl-gal figure { margin: 0; min-width: 0; }
.cl-gal figure.big { grid-column: 1 / -1; }
.cl-gal button { display: block; width: 100%; padding: 0; border: 0; border-radius: 6px; overflow: hidden; background: var(--soft); cursor: zoom-in; }
.cl-gal figure.big button { cursor: zoom-out; }
.cl-gal img { display: block; width: 100%; height: 150px; object-fit: cover; object-position: 50% 35%; }
.cl-gal figure.big img { width: auto; max-width: 100%; height: auto; max-height: 82vh; object-fit: contain; margin: 0 auto; }
.cl-gal figcaption { padding-top: 7px; font-size: 15px; line-height: 1.35; overflow-wrap: anywhere; }
.cl-gal figcaption strong { display: block; font-size: 16px; }
.cl-gal figcaption span { display: block; color: var(--mut); }
.cl-gal figcaption a { color: inherit; }
.cl-gal .lic { white-space: nowrap; }
.cl-sec ul { padding-left: 20px; }
@media (max-width: 900px) {
  .duo .v .cl-chip { width: 104px; inset: auto 9px 9px auto; font-size: 15px; }
  .duo .v .cl-chip.high { inset: 54px 9px auto auto; }
  .duo .v .cl-chip img { height: 60px; }
  .duo .v .cl-chip span { padding: 4px 7px 5px; }
  .duo .v .cl-chip[aria-expanded='true'] { inset: auto 9px 9px auto; }
  .duo .v .cl-real figcaption { padding: 7px 12px 60px; }
  #view:has(.cl-real) > #tblbtn { display: none; }
}
/* the drawing of the Nose has its title in the sky when it is narrow */
@container (max-width: 519px) { .duo .v .cl-chip.high { inset: auto 9px 9px auto; } }
@media (max-width: 600px) { .cl-gal { grid-template-columns: 1fr 1fr; gap: 16px 12px; } .cl-gal img { height: 120px; } }
`;

export function injectStyle() {
  if (document.getElementById('cl-style')) return;
  const s = document.createElement('style');
  s.id = 'cl-style';
  s.textContent = CSS;
  document.head.append(s);
}
