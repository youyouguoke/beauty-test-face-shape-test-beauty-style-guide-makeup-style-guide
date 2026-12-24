// The face-shape scoring engine: a weighted rule set over the six quiz
// answers (input ids fst-q1 … fst-q6, values from the tool spec). Pure
// functions only, so the component and the checks score the same way.

export type ShapeId = "oval" | "round" | "square" | "heart" | "oblong" | "diamond";

type Q1 = "wider" | "same" | "narrower";
type Q2 = "wider" | "same" | "narrower";
type Q3 = "longer" | "equal" | "shorter";
type Q4 = "square" | "round" | "pointed";
type Q5 = "forehead" | "cheekbones" | "jaw";
type Q6 = "prominent" | "neutral" | "flat";

export type QuizAnswers = {
  "fst-q1": Q1 | "";
  "fst-q2": Q2 | "";
  "fst-q3": Q3 | "";
  "fst-q4": Q4 | "";
  "fst-q5": Q5 | "";
  "fst-q6": Q6 | "";
};

type ShapeScores = Record<ShapeId, number>;
const add = (s: ShapeScores, id: ShapeId, n: number) => {
  s[id] += n;
};

/** Weighted in-browser rule set. Answers closer to a shape add more. */
export function scoreQuiz(a: QuizAnswers): ShapeScores {
  const s: ShapeScores = { oval: 0, round: 0, square: 0, heart: 0, oblong: 0, diamond: 0 };
  // Q1 — forehead width against the cheekbones
  if (a["fst-q1"] === "wider") add(s, "heart", 2);
  else if (a["fst-q1"] === "same") { add(s, "oval", 1); add(s, "square", 1); }
  else if (a["fst-q1"] === "narrower") add(s, "diamond", 2);
  // Q2 — jawline width against the cheekbones
  if (a["fst-q2"] === "wider") { add(s, "square", 2); add(s, "round", 1); }
  else if (a["fst-q2"] === "same") { add(s, "oval", 1); add(s, "square", 1); }
  else if (a["fst-q2"] === "narrower") { add(s, "heart", 2); add(s, "diamond", 1); }
  // Q3 — face length against its width
  if (a["fst-q3"] === "longer") { add(s, "oblong", 2); add(s, "oval", 1); }
  else if (a["fst-q3"] === "equal") { add(s, "round", 2); add(s, "square", 1); }
  else if (a["fst-q3"] === "shorter") add(s, "round", 1);
  // Q4 — the chin
  if (a["fst-q4"] === "square") { add(s, "square", 2); add(s, "oblong", 1); }
  else if (a["fst-q4"] === "round") { add(s, "round", 2); add(s, "oval", 1); }
  else if (a["fst-q4"] === "pointed") { add(s, "heart", 2); add(s, "diamond", 2); }
  // Q5 — the widest part
  if (a["fst-q5"] === "forehead") add(s, "heart", 2);
  else if (a["fst-q5"] === "cheekbones") { add(s, "oval", 1); add(s, "diamond", 1); }
  else if (a["fst-q5"] === "jaw") { add(s, "square", 2); add(s, "round", 1); }
  // Q6 — the cheekbones themselves
  if (a["fst-q6"] === "prominent") { add(s, "diamond", 2); add(s, "heart", 1); }
  else if (a["fst-q6"] === "neutral") { add(s, "oval", 1); add(s, "square", 1); }
  else if (a["fst-q6"] === "flat") { add(s, "round", 1); add(s, "oblong", 2); }
  return s;
}

const PREFERENCE: ShapeId[] = ["oval", "round", "square", "heart", "oblong", "diamond"];

export const QUIZ_IDS = ["fst-q1", "fst-q2", "fst-q3", "fst-q4", "fst-q5", "fst-q6"] as const;

/** One shape per complete answer set; every answer matters. */
export function decideShape(a: QuizAnswers): ShapeId | null {
  if (QUIZ_IDS.some((id) => !a[id])) return null;
  const s = scoreQuiz(a);
  let best: ShapeId = "oval";
  for (const id of PREFERENCE) if (s[id] > s[best]) best = id;
  return best;
}

/** The contour outline of each shape, as one SVG path in a 120×150 box. */
export const CONTOURS: Record<ShapeId, string> = {
  oval:
    "M60 14 C82 14 90 44 88 76 C86 108 76 136 60 136 C44 136 34 108 32 76 C30 44 38 14 60 14 Z",
  round:
    "M60 26 C88 26 98 52 98 76 C98 102 84 126 60 126 C36 126 22 102 22 76 C22 52 32 26 60 26 Z",
  square:
    "M42 20 L78 20 Q90 20 90 36 L90 106 Q90 122 78 122 L42 122 Q30 122 30 106 L30 36 Q30 20 42 20 Z",
  heart:
    "M34 22 C48 12 72 12 86 22 C94 28 94 46 88 66 C82 92 72 122 60 134 C48 122 38 92 32 66 C26 46 26 28 34 22 Z",
  oblong:
    "M52 12 L68 12 C80 12 82 30 81 60 C80 92 76 128 60 138 C44 128 40 92 39 60 C38 30 40 12 52 12 Z",
  diamond:
    "M60 16 C68 16 76 30 84 52 C92 70 92 84 84 96 C74 116 66 134 60 136 C54 134 46 116 36 96 C28 84 28 70 36 52 C44 30 52 16 60 16 Z",
};
