// The site's own visual recipe, written by the design stage and owned by the
// site's engineer from then on. PageRenderer links it in every page's <head>.
// The page's geometry is the platform's layout kit (app/frame.css); the site's
// look is this recipe and the styles its engineer writes. Rules that fetch,
// execute or cover the page are not allowed in it.
export const recipeStyles: string = ":root{--background:#12201c;--surface:#1c2e29;--text:#f4f1e6;--accent:#d6e34a;--secondary:#8fbfb4;--on-accent:#12201c;--line:#2c463f;--radius:12px}html,body{background:var(--background);color:var(--text);font-family:Figtree, sans-serif}h1,h2,h3{font-family:Outfit, sans-serif;font-weight:600}.ss-primary{background:var(--accent);color:var(--on-accent);min-height:48px;border-radius:10px}.ss-primary:hover{background:#e4ef6a}.ss-primary:active{background:#c4d13a}.ss-primary:focus-visible{outline:2px solid var(--text);outline-offset:3px}.ss-primary[aria-disabled=true]{opacity:.55}";
