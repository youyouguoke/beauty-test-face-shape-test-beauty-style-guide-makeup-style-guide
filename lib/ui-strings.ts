// The words the site's own code writes, in every language the site serves.
//
// Page copy lives in content/*.json. Everything else a visitor reads comes
// from here: a tool's labels, buttons, placeholders, progress and result
// states, error messages and their fixes, aria-labels, the header's and the
// footer's own words. A component never writes a sentence inline.
//
// How a page uses it: the page (a server component) knows its language
// (the resolved locale's code, or siteConfig.language) and passes
// `uiStringsFor(language)` to its "use client" tool as a prop; the tool
// renders `t.someKey`.

/** Every string the site's code uses, in the primary language. */
const primary = {
  // Header / chrome
  skipToContent: "Skip to the quiz",
  menuOpen: "Open menu",
  menuClose: "Close menu",
  navHome: "Face Shape Test",
  footerTagline: "A free face shape quiz with styling tips for your result.",

  // Quiz questions (from the tool spec)
  quizTitle: "Your face shape in six questions",
  quizIntro: "Pick what fits closer for each one. Nothing leaves your browser.",
  quizQuestion1: "Compared with your cheekbones, your forehead is…",
  quizQuestion2: "Compared with your cheekbones, your jawline is…",
  quizQuestion3: "Compared with its width, your face is…",
  quizQuestion4: "Your chin is…",
  quizQuestion5: "The widest part of your face is your…",
  quizQuestion6: "Your cheekbones are…",
  optQ1Wider: "Noticeably wider",
  optQ1Same: "About the same",
  optQ1Narrower: "Noticeably narrower",
  optQ2Wider: "Noticeably wider",
  optQ2Same: "About the same width",
  optQ2Narrower: "Noticeably narrower",
  optQ3Longer: "Clearly longer than it is wide",
  optQ3Equal: "About as long as it is wide",
  optQ3Shorter: "A little wider than it is long",
  optQ4Square: "Squared off",
  optQ4Round: "Rounded",
  optQ4Pointed: "Pointed",
  optQ5Forehead: "Forehead",
  optQ5Cheekbones: "Cheekbones",
  optQ5Jaw: "Jawline",
  optQ6Prominent: "Prominent, the most striking feature",
  optQ6Neutral: "Neither prominent nor flat",
  optQ6Flat: "Fairly flat",
  quizChoosePlaceholder: "Choose an answer",

  // Quiz states
  quizNotReady: "Answer all six questions to see your shape",
  quizStart: "See my face shape",
  quizRestart: "Start over",
  quizDownload: "Download my result",
  quizDownloadFile: "face-shape-result.txt",
  quizWorking: "Scoring your answers…",
  quizErrorIncomplete: "Please answer all six questions — you left one or more blank, and the scoring needs every one to return a shape.",
  quizResultLabel: "Your result",
  quizRetake: "Change an answer and see the result follow",
  resultShapeOval: "Oval",
  resultShapeRound: "Round",
  resultShapeSquare: "Square",
  resultShapeHeart: "Heart",
  resultShapeOblong: "Oblong",
  resultShapeDiamond: "Diamond",
  resultLeadOval: "Your proportions are close to the classic oval: slightly longer than wide, with a jaw a touch narrower than the cheekbones.",
  resultLeadRound: "Your face is about as long as it is wide, with a soft jawline and fullness at the cheeks.",
  resultLeadSquare: "Your forehead, cheekbones and jawline sit close to the same width, with strong, clean angles.",
  resultLeadHeart: "Your forehead and cheekbones are the widest part of your face, tapering to a pointed chin.",
  resultLeadOblong: "Your face is noticeably longer than it is wide, with a high forehead and few sharp angles.",
  resultLeadDiamond: "Your cheekbones are the widest point of your face, with a narrower forehead and a pointed chin.",
  contourTitle: "Contouring",
  browsTitle: "Brow shape",
  hairTitle: "Hairstyle direction",
  contourOval: "You need very little: a whisper of bronzer under the cheekbones keeps the balance you already have.",
  contourRound: "Sweep contour from temple to jaw in a diagonal to add the angles your proportions soften.",
  contourSquare: "Soften the corners: diffuse bronzer on the outer forehead and jaw edges rather than hard lines.",
  contourHeart: "Contour the sides of the forehead and temples; add a little blush low on the cheeks to balance the taper.",
  contourOblong: "Blush and bronzer across the tops of the cheekbones, applied horizontally, visually shorten the face.",
  contourDiamond: "Contour below the cheekbones' widest point and add blush to the forehead and chin to fill the narrow ends.",
  browsOval: "A soft, classic arch — no changes needed.",
  browsRound: "A higher, defined arch adds vertical lines that lengthen the face.",
  browsSquare: "A curved, softer arch balances the angles of the jaw and forehead.",
  browsHeart: "A slightly rounded, low arch keeps the upper face from looking wider than the chin.",
  browsOblong: "A flatter, straighter brow shortens the face visually.",
  browsDiamond: "A curved brow with a soft peak rounds the widest point of the face.",
  hairOval: "Most lengths and parts work; you can follow the trends rather than rules.",
  hairRound: "Length past the jaw, side parts and volume at the crown add the length your face wants.",
  hairSquare: "Soft layers, waves or a side-swept fringe round off the strong angles.",
  hairHeart: "Chin-length bobs and waves at the jaw add width below the cheekbones.",
  hairOblong: "Blunt bobs, fringe and horizontal volume widen the face; avoid adding height at the crown.",
  hairDiamond: "A fringe and ear-level width balance the narrow forehead and chin.",

  // Free-report meter and paywall copy (contract facts)
  reportFreeGuest: "Style reports: 1 a day without signing in, 30 a month when you do. The quiz and its tips are always free.",
  reportLimitReached: "You've used today's free report. Sign in for 30 a month, or check pricing.",
  reportGenerate: "Write my style report",
  reportWorking: "Writing your report…",
  reportError: "The report didn't come back. Check your connection and try again — your quiz answers are still here.",

  // Contact form
  contactName: "Your name",
  contactEmail: "Your email",
  contactMessage: "Your message",
  contactSend: "Send message",
  contactSending: "Sending…",
  contactOk: "Thanks — your message is stored and we'll reply by email.",
  contactError: "That didn't go through. Check your connection and try again.",
  contactErrEmail: "Add a valid email so we can reply.",
  contactErrMessage: "Write a few words in the message field.",
} satisfies Record<string, string>;

export type UiStringKey = keyof typeof primary;
export type UiStrings = Record<UiStringKey, string>;

/** Each secondary language, keyed by its locale code ("es", "pt"). */
const translations: Record<string, Partial<UiStrings>> = {
};

/** The strings of one language, the primary text filling any key it lacks. */
export function uiStringsFor(language: string): UiStrings {
  const code = (language || "").trim().toLowerCase();
  const own = translations[code] ?? translations[code.split("-")[0]] ?? {};
  return { ...primary, ...own } as UiStrings;
}

/** Fill "{name}" slots: formatMessage(t.toolErrorTooLarge, { limit: "50 MB" }). */
export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (slot, name: string) => (name in values ? String(values[name]) : slot));
}

/** A number as this language writes it (1,234.5 or 1.234,5). */
export function formatNumber(value: number, language: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(language || "en", options).format(value);
}

/** A price in its own currency, as this language writes it (R$ 29,90, 9,99 €). */
export function formatPrice(amount: number, currency: string, language: string): string {
  return new Intl.NumberFormat(language || "en", { style: "currency", currency }).format(amount);
}
