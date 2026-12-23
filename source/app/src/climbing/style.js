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
.cl-sec { margin-top: 6px; }
.cl-story .cl-when { font: 650 15px/1.2 var(--disp); letter-spacing: .07em; text-transform: uppercase; color: var(--mut); margin: 0; }
#below .fact.cl-story h4 { font-size: 21px; margin: 2px 0 8px; }
.cl-story p { margin: 0 0 10px; }
.cl-story .cl-ask { font-weight: 600; color: var(--hi); }
.cl-story.fact > .fsrc { grid-column: 1 / -1; }
.cl-gal { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 22px 18px; align-items: start; }
.cl-gal figure { margin: 0; min-width: 0; }
.cl-gal figure.big { grid-column: 1 / -1; }
.cl-gal button { display: block; width: 100%; padding: 0; border: 0; border-radius: 6px; overflow: hidden; background: var(--soft); cursor: zoom-in; }
.cl-gal figure.big button { cursor: zoom-out; }
.cl-gal img { display: block; width: 100%; height: 220px; object-fit: cover; }
.cl-gal figure.big img { width: auto; max-width: 100%; height: auto; max-height: 82vh; object-fit: contain; margin: 0 auto; }
.cl-gal figcaption { padding-top: 7px; font-size: 15px; line-height: 1.35; }
.cl-gal figcaption strong { display: block; font-size: 16px; }
.cl-gal figcaption span { display: block; color: var(--mut); }
.cl-gal figcaption a { color: inherit; }
.cl-sec ul { padding-left: 20px; }
@media (max-width: 600px) { .cl-gal { grid-template-columns: 1fr; } .cl-gal img { height: auto; max-height: 70vh; } }
@media print { .cl-gal img { height: auto; } }
`;

export function injectStyle() {
  if (document.getElementById('cl-style')) return;
  const s = document.createElement('style');
  s.id = 'cl-style';
  s.textContent = CSS;
  document.head.append(s);
}
