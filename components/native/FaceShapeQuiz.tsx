"use client";

import { useMemo, useState } from "react";
import type { UiStrings } from "@/lib/ui-strings";
import { track } from "@/lib/shipsite-events";
import { CONTOURS, decideShape, type QuizAnswers, type ShapeId } from "@/lib/quiz";

const QUESTIONS: {
  id: keyof QuizAnswers;
  labelKey: keyof UiStrings;
  options: { value: string; labelKey: keyof UiStrings }[];
}[] = [
  {
    id: "fst-q1",
    labelKey: "quizQuestion1",
    options: [
      { value: "wider", labelKey: "optQ1Wider" },
      { value: "same", labelKey: "optQ1Same" },
      { value: "narrower", labelKey: "optQ1Narrower" },
    ],
  },
  {
    id: "fst-q2",
    labelKey: "quizQuestion2",
    options: [
      { value: "wider", labelKey: "optQ2Wider" },
      { value: "same", labelKey: "optQ2Same" },
      { value: "narrower", labelKey: "optQ2Narrower" },
    ],
  },
  {
    id: "fst-q3",
    labelKey: "quizQuestion3",
    options: [
      { value: "longer", labelKey: "optQ3Longer" },
      { value: "equal", labelKey: "optQ3Equal" },
      { value: "shorter", labelKey: "optQ3Shorter" },
    ],
  },
  {
    id: "fst-q4",
    labelKey: "quizQuestion4",
    options: [
      { value: "square", labelKey: "optQ4Square" },
      { value: "round", labelKey: "optQ4Round" },
      { value: "pointed", labelKey: "optQ4Pointed" },
    ],
  },
  {
    id: "fst-q5",
    labelKey: "quizQuestion5",
    options: [
      { value: "forehead", labelKey: "optQ5Forehead" },
      { value: "cheekbones", labelKey: "optQ5Cheekbones" },
      { value: "jaw", labelKey: "optQ5Jaw" },
    ],
  },
  {
    id: "fst-q6",
    labelKey: "quizQuestion6",
    options: [
      { value: "prominent", labelKey: "optQ6Prominent" },
      { value: "neutral", labelKey: "optQ6Neutral" },
      { value: "flat", labelKey: "optQ6Flat" },
    ],
  },
];

type Status = "idle" | "working" | "success" | "error";

export default function FaceShapeQuiz({ strings: t }: { strings: UiStrings }) {
  const [answers, setAnswers] = useState<QuizAnswers>({
    "fst-q1": "", "fst-q2": "", "fst-q3": "", "fst-q4": "", "fst-q5": "", "fst-q6": "",
  });
  const [status, setStatus] = useState<Status>("idle");
  const [result, setResult] = useState<ShapeId | null>(null);
  const [startedAt, setStartedAt] = useState(0);

  const complete = useMemo(
    () => Object.values(answers).every((v) => v !== ""),
    [answers],
  );

  const answeredCount = Object.values(answers).filter((v) => v !== "").length;

  function setAnswer(id: keyof QuizAnswers, value: string) {
    setAnswers((prev) => ({ ...prev, [id]: value as never }));
    if (status === "error") setStatus("idle");
  }

  function run() {
    if (!complete) {
      setStatus("error");
      return;
    }
    setStartedAt(Date.now());
    setStatus("working");
    // The scoring runs in the browser; the working state is drawn so the
    // state change is visible even though the computation is instant.
    window.setTimeout(() => {
      const shape = decideShape(answers);
      if (!shape) {
        setStatus("error");
        return;
      }
      setResult(shape);
      setStatus("success");
      window.requestAnimationFrame(() => {
        document.getElementById("fst-result")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    }, Math.max(0, 500 - (Date.now() - startedAt)));
  }

  function restart() {
    setAnswers({ "fst-q1": "", "fst-q2": "", "fst-q3": "", "fst-q4": "", "fst-q5": "", "fst-q6": "" });
    setResult(null);
    setStatus("idle");
  }

  const notReady = !complete && status !== "success";

  return (
    <div
      className="fst-quiz"
      data-capability="face-shape-quiz"
      data-operation="quiz-score"
      data-state={status === "idle" && answeredCount > 0 ? "selected_or_uploaded" : status}
      data-tool-output={status === "success" && result ? result : undefined}
    >
      <form
        className="fst-quiz__form fst-card"
        onSubmit={(e) => {
          e.preventDefault();
          run();
        }}
        aria-label={t.quizTitle}
      >
        <div className="fst-quiz__grid">
          {QUESTIONS.map((q, i) => (
              <fieldset key={q.id} id={q.id} tabIndex={-1} className="fst-question">
                <legend className="fst-question__label">
                  <span className="fst-question__num" aria-hidden="true">
                    {i + 1}
                  </span>
                  {t[q.labelKey]}
                </legend>
                <div className="fst-question__options">
                  <select
                    name={q.id}
                    data-tool-input={q.id}
                    value={answers[q.id]}
                    onChange={(e) => setAnswer(q.id, e.target.value)}
                    aria-label={`${t.quizChoosePlaceholder} — ${t[q.labelKey]}`}
                    className="fst-question__select"
                    style={{ maxWidth: "none" }}
                  >
                    <option value="">{t.quizChoosePlaceholder}</option>
                    {q.options.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {t[opt.labelKey]}
                      </option>
                    ))}
                  </select>
                </div>
              </fieldset>
          ))}
        </div>

        {status === "error" && (
          <p className="fst-quiz__error" role="alert" data-task-reason="incomplete">
            {t.quizErrorIncomplete}
          </p>
        )}

        <button
          id="fst-start"
          type="button"
          data-jtbd-action="score"
          className="fst-quiz__go"
          aria-busy={status === "working"}
          onClick={(e) => {
            if (notReady) {
              e.preventDefault();
              setStatus("error");
              const firstEmpty = QUESTIONS.find((q) => !answers[q.id]);
              if (firstEmpty) {
                const targetId = firstEmpty.id;
                document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth", block: "center" });
                document.getElementById(targetId)?.focus({ preventScroll: true });
              }
            } else {
              run();
            }
          }}
        >
          {status === "working"
            ? t.quizWorking
            : notReady
              ? t.quizNotReady
              : t.quizStart}
        </button>
      </form>

      {status === "success" && result && (
        <section id="fst-result" className="fst-result" aria-label={t.quizResultLabel} data-tool-output={result}>
          <div className="fst-result__contour" aria-hidden="true">
            <svg viewBox="0 0 120 150" className="fst-contour" data-shape={result}>
              <path d={CONTOURS[result]} className="fst-contour__path" />
            </svg>
          </div>
          <div className="fst-result__body">
            <p className="fst-result__eyebrow">{t.quizResultLabel}</p>
            <h3 className="fst-result__name">{t[`resultShape${result.charAt(0).toUpperCase()}${result.slice(1)}` as keyof UiStrings]}</h3>
            <p className="fst-result__lead">{t[`resultLead${result.charAt(0).toUpperCase()}${result.slice(1)}` as keyof UiStrings]}</p>
            <dl className="fst-result__tips">
              <div>
                <dt>{t.contourTitle}</dt>
                <dd>{t[`contour${result.charAt(0).toUpperCase()}${result.slice(1)}` as keyof UiStrings]}</dd>
              </div>
              <div>
                <dt>{t.browsTitle}</dt>
                <dd>{t[`brows${result.charAt(0).toUpperCase()}${result.slice(1)}` as keyof UiStrings]}</dd>
              </div>
              <div>
                <dt>{t.hairTitle}</dt>
                <dd>{t[`hair${result.charAt(0).toUpperCase()}${result.slice(1)}` as keyof UiStrings]}</dd>
              </div>
            </dl>
            <p className="fst-result__more">
              Want the full contour, blush and brow map for your shape? Read{" "}
              <a href="/makeup-for-your-face-shape/">Makeup for Your Face Shape</a>.
            </p>
            <div className="fst-result__actions">
              <a
                data-shipsite-export="txt"
                data-tool-download="txt"
                onClick={() => track("export", { format: "txt" })}
                download={`face-shape-${result}.txt`}
                href={`data:text/plain;charset=utf-8,${encodeURIComponent(
                  [
                    t[`resultShape${result.charAt(0).toUpperCase()}${result.slice(1)}` as keyof UiStrings],
                    t[`resultLead${result.charAt(0).toUpperCase()}${result.slice(1)}` as keyof UiStrings],
                    `${t.contourTitle}: ${t[`contour${result.charAt(0).toUpperCase()}${result.slice(1)}` as keyof UiStrings]}`,
                    `${t.browsTitle}: ${t[`brows${result.charAt(0).toUpperCase()}${result.slice(1)}` as keyof UiStrings]}`,
                    `${t.hairTitle}: ${t[`hair${result.charAt(0).toUpperCase()}${result.slice(1)}` as keyof UiStrings]}`,
                  ].join("\n"),
                )}`}
              >
                {t.quizDownload}
              </a>
              <p className="fst-result__hint">{t.quizRetake}</p>
              <button type="button" className="fst-quiz__again" onClick={restart}>
                {t.quizRestart}
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
