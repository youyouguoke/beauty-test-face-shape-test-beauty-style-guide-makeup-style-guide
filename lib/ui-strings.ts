// Visitor-facing words for chrome and the face-shape tool. Pages pass
// uiStringsFor(language) into client components. A client file never imports site-config.

export type UiStrings = {
  skipToContent: string;
  menuOpen: string;
  menuClose: string;
  choosePhoto: string;
  dropHint: string;
  photoReady: string;
  needPhoto: string;
  seeShape: string;
  working: string;
  workingDetail: string;
  replacePhoto: string;
  download: string;
  trySample: string;
  sampleLabel: string;
  undoSample: string;
  resultEyebrow: string;
  noFace: string;
  modelMissing: string;
  runtimeError: string;
  retry: string;
  fileTooBig: string;
  notAnImage: string;
  ratiosLabel: string;
  offerTitle: string;
  offerBullet1: string;
  offerBullet2: string;
  offerBullet3: string;
  offerWorkaround: string;
  waitTitle: string;
  waitFree: string;
  waitPaid: string;
  hideWait: string;
  zoomIn: string;
  zoomOut: string;
  panHint: string;
};

const EN: UiStrings = {
  skipToContent: "Skip to content",
  menuOpen: "Menu",
  menuClose: "Close",
  choosePhoto: "Choose a photo",
  dropHint: "Drop a front-facing photo here, or choose one from your device.",
  photoReady: "Photo ready",
  needPhoto: "Choose a photo",
  seeShape: "See my face shape",
  working: "Reading the photo",
  workingDetail: "Marking the face and comparing the widths.",
  replacePhoto: "Replace photo",
  download: "Download result",
  trySample: "Try the sample photo",
  sampleLabel: "Sample",
  undoSample: "Undo sample",
  resultEyebrow: "Your result",
  noFace: "No face shape could be read from this photo. Use a straight-on photo of one face, with the forehead and jaw visible.",
  modelMissing: "The face reader could not load. Check your connection and try again.",
  runtimeError: "The photo could not be read. Try another photo.",
  retry: "Try again",
  fileTooBig: "That file is over 12 MB. Choose a smaller photo.",
  notAnImage: "Choose a photo (JPEG, PNG or WebP).",
  ratiosLabel: "Measured ratios",
  offerTitle: "Keep a written style note for this shape",
  offerBullet1: "100 style reports a month on Pro",
  offerBullet2: "A written note you can take to a stylist",
  offerBullet3: "First month $0.99, then $4.99 a month",
  offerWorkaround: "The face shape name on this page stays free.",
  waitTitle: "A style note is ready sooner on Pro",
  waitFree: "Free, on this device",
  waitPaid: "Pro",
  hideWait: "Hide",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  panHint: "Drag the photo to frame the face.",
};

export function uiStringsFor(_language?: string): UiStrings {
  return EN;
}
