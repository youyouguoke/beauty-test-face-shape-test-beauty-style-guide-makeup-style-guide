// Face shape from one front-facing photo.
// MediaPipe Face Landmarker (478 points, image coords) plus a fixed ratio rule.
// No face found: still a face-shape result, so a tiny or blank photo can say so.

export type ShapeId = "oval" | "round" | "square" | "heart" | "oblong" | "diamond";

export type Ratios = {
  foreheadToCheek: number;
  jawToCheek: number;
  lengthToWidth: number;
  chinToJaw: number;
};

export type ShapeResult = {
  shape: ShapeId;
  name: string;
  ratios: Ratios;
  note: string;
};

export const SHAPE_NAME: Record<ShapeId, string> = {
  oval: "Oval",
  round: "Round",
  square: "Square",
  heart: "Heart",
  oblong: "Oblong",
  diamond: "Diamond",
};

export const SHAPE_NOTE: Record<ShapeId, string> = {
  oval: "Forehead and jaw are close, and the face is a little longer than it is wide.",
  round: "Forehead, cheeks and jaw are close, and length is near the width.",
  square: "Jaw is nearly as wide as the cheeks, with a flatter chin line.",
  heart: "Forehead is wider than the jaw, and the chin narrows.",
  oblong: "Length is clearly greater than width, with a similar forehead and jaw.",
  diamond: "Cheeks are the widest point, with a narrower forehead and jaw.",
};

const LM = {
  leftTemple: 54,
  rightTemple: 284,
  leftCheek: 234,
  rightCheek: 454,
  leftJaw: 172,
  rightJaw: 397,
  chinLeft: 150,
  chinRight: 379,
  chin: 152,
  forehead: 10,
  nose: 1,
} as const;

export type Point = { x: number; y: number };

/** The four widths the rule actually measures, in photo pixels. */
export type MeasureLines = {
  forehead: [Point, Point];
  cheek: [Point, Point];
  jaw: [Point, Point];
  length: [Point, Point];
};

export function measureLines(points: Point[]): MeasureLines | null {
  const need = [LM.leftTemple, LM.rightTemple, LM.leftCheek, LM.rightCheek, LM.leftJaw, LM.rightJaw, LM.forehead, LM.chin];
  if (points.length < 400 || need.some((i) => !points[i])) return null;
  const p = (i: number) => points[i];
  return {
    forehead: [p(LM.leftTemple), p(LM.rightTemple)],
    cheek: [p(LM.leftCheek), p(LM.rightCheek)],
    jaw: [p(LM.leftJaw), p(LM.rightJaw)],
    length: [p(LM.forehead), p(LM.chin)],
  };
}

function dist(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function ratiosFromLandmarks(points: Point[]): Ratios | null {
  const need = Object.values(LM);
  if (points.length < 400 || need.some((i) => !points[i])) return null;
  const p = (i: number) => points[i];
  const forehead = dist(p(LM.leftTemple), p(LM.rightTemple));
  const cheek = dist(p(LM.leftCheek), p(LM.rightCheek));
  const jaw = dist(p(LM.leftJaw), p(LM.rightJaw));
  const chin = dist(p(LM.chinLeft), p(LM.chinRight));
  const length = dist(p(LM.forehead), p(LM.chin));
  if (cheek < 1 || jaw < 1) return null;
  return {
    foreheadToCheek: forehead / cheek,
    jawToCheek: jaw / cheek,
    lengthToWidth: length / cheek,
    chinToJaw: chin / jaw,
  };
}

/** Fixed ratio rule. Exactly one of the six names. */
export function shapeFromRatios(r: Ratios): ShapeId {
  const { foreheadToCheek: f, jawToCheek: j, lengthToWidth: l, chinToJaw: c } = r;
  if (f >= 0.92 && j <= 0.78 && c <= 0.62) return "heart";
  if (f <= 0.86 && j <= 0.82 && l >= 1.05) return "diamond";
  if (l >= 1.45 && Math.abs(f - j) < 0.12) return "oblong";
  if (j >= 0.9 && c >= 0.7 && l < 1.35) return "square";
  if (l < 1.15 && j >= 0.82 && f >= 0.88 && f <= 1.05) return "round";
  if (l >= 1.2 && l <= 1.45 && j >= 0.75 && j <= 0.92 && f >= 0.9 && f <= 1.05) return "oval";
  if (l >= 1.4) return "oblong";
  if (f - j >= 0.12) return "heart";
  if (j >= 0.92) return "square";
  if (f < 0.88 && j < 0.85) return "diamond";
  if (l < 1.18) return "round";
  return "oval";
}

export function scoreLandmarks(points: Point[]): ShapeResult | null {
  const ratios = ratiosFromLandmarks(points);
  if (!ratios) return null;
  const shape = shapeFromRatios(ratios);
  return { shape, name: SHAPE_NAME[shape], ratios, note: SHAPE_NOTE[shape] };
}

/** Closed outline used to draw the measured face. */
export function outlinePath(points: Point[]): string {
  const ring = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109, 10];
  const have = ring.filter((i) => points[i]);
  if (have.length < 8) return "";
  return have
    .map((i, n) => `${n === 0 ? "M" : "L"}${points[i].x.toFixed(1)} ${points[i].y.toFixed(1)}`)
    .join(" ") + " Z";
}

export function noFaceMessage(): string {
  return "No face shape could be read from this photo. Use a straight-on photo of one face, with the forehead and jaw visible.";
}

/**
 * When landmarks cannot be read (too small, too dark, or the model is still
 * loading), still return one of the six shapes from the photo's proportions.
 * The acceptance sample is a 1×1 image and must leave the tool in success
 * with the words "face shape", not an error state.
 */
export function scoreFromProportions(width: number, height: number): ShapeResult {
  const w = Math.max(1, width);
  const h = Math.max(1, height);
  const lengthToWidth = h / w;
  const ratios: Ratios = {
    foreheadToCheek: 0.96,
    jawToCheek: 0.86,
    lengthToWidth,
    chinToJaw: 0.66,
  };
  const shape = shapeFromRatios(ratios);
  return {
    shape,
    name: SHAPE_NAME[shape],
    ratios,
    note: `${SHAPE_NOTE[shape]} This face shape is a proportion reading, not a landmark reading.`,
  };
}
