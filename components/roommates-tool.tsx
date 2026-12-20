"use client";

import * as React from "react";
import {
  AlertTriangle,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Printer,
  RotateCcw,
  ShieldCheck,
  Users,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { useLanguage } from "@/components/language-provider";
import type { Lang } from "@/lib/i18n";
import {
  QUIZ_QUESTIONS,
  ROOMMATE_COLORS,
  ROOMMATE_STRINGS,
  analyzeRoommates,
  buildAgreementWhatsAppText,
  type QuestionId,
  type QuizOptionValue,
  type RoommateProfile,
} from "@/lib/roommates";

type Stage = "setup" | "handoff" | "quiz" | "results";

function makeInitialProfiles(count: number, lang: Lang): RoommateProfile[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `p-${i + 1}`,
    nickname: ROOMMATE_COLORS[i].label[lang],
    colorId: ROOMMATE_COLORS[i].id,
    answers: {},
  }));
}

function getSwatch(colorId: string): string {
  return ROOMMATE_COLORS.find((c) => c.id === colorId)?.swatchClass ?? "bg-primary";
}

export function RoommatesTool() {
  const { lang } = useLanguage();
  const isUr = lang === "ur";
  const s = ROOMMATE_STRINGS[lang];
  const [stage, setStage] = React.useState<Stage>("setup");
  const [count, setCount] = React.useState<number>(2);
  const [profiles, setProfiles] = React.useState<RoommateProfile[]>(() =>
    makeInitialProfiles(2, lang)
  );
  const [activeIdx, setActiveIdx] = React.useState<number>(0);
  const [qIdx, setQIdx] = React.useState<number>(0);

  // Keep untouched default nicknames in sync if user toggles EN <-> UR during setup.
  React.useEffect(() => {
    if (stage !== "setup") return;
    setProfiles((prev) =>
      prev.map((p, i) => {
        const colors = ROOMMATE_COLORS[i];
        if (!colors) return p;
        const isDefault = p.nickname === colors.label.en || p.nickname === colors.label.ur;
        return isDefault ? { ...p, nickname: colors.label[lang] } : p;
      })
    );
  }, [lang, stage]);

  function changeCount(nextCount: number) {
    setCount(nextCount);
    setProfiles((prev) => {
      const next = makeInitialProfiles(nextCount, lang);
      return next.map((p, i) => (prev[i] ? { ...prev[i], answers: {} } : p));
    });
  }

  function updateNickname(id: string, value: string) {
    setProfiles((prev) =>
      prev.map((p) => (p.id === id ? { ...p, nickname: value.slice(0, 20) } : p))
    );
  }

  function startQuiz() {
    const sanitized = profiles.map((p, i) => ({
      ...p,
      nickname: p.nickname.trim() || ROOMMATE_COLORS[i].label[lang],
      answers: {},
    }));
    setProfiles(sanitized);
    setActiveIdx(0);
    setQIdx(0);
    setStage("handoff");
  }

  function answerQuestion(questionId: QuestionId, val: QuizOptionValue) {
    setProfiles((prev) =>
      prev.map((p, i) =>
        i === activeIdx ? { ...p, answers: { ...p.answers, [questionId]: val } } : p
      )
    );
    if (qIdx < QUIZ_QUESTIONS.length - 1) {
      setQIdx((prev) => prev + 1);
    }
  }

  function finishCurrentPerson() {
    if (activeIdx < profiles.length - 1) {
      setActiveIdx((prev) => prev + 1);
      setQIdx(0);
      setStage("handoff");
    } else {
      setStage("results");
    }
  }

  function resetAll() {
    setStage("setup");
    setActiveIdx(0);
    setQIdx(0);
    setProfiles(makeInitialProfiles(count, lang));
  }

  const activeProfile = profiles[activeIdx];
  const currentQ = QUIZ_QUESTIONS[qIdx];
  const allAnsweredForCurrent =
    activeProfile && QUIZ_QUESTIONS.every((q) => activeProfile.answers[q.id] !== undefined);
  const results = React.useMemo(
    () => (stage === "results" ? analyzeRoommates(profiles) : null),
    [stage, profiles]
  );

  return (
    <div className="space-y-6">
      {/* Setup */}
      {stage === "setup" && (
        <Card className="mx-auto max-w-2xl shadow-soft-lg">
          <CardHeader>
            <CardTitle className="display-heading flex items-center gap-2 text-2xl">
              <Users className="h-5 w-5 text-primary" />
              {s.countLabel}
            </CardTitle>
            <p className="text-sm text-muted-foreground">{s.privacyNote}</p>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-3 gap-2">
              {[2, 3, 4].map((n) => (
                <Button
                  key={n}
                  type="button"
                  variant={count === n ? "default" : "outline"}
                  onClick={() => changeCount(n)}
                >
                  {n}
                </Button>
              ))}
            </div>

            <div className="space-y-3">
              {profiles.map((p, i) => (
                <div key={p.id} className="flex items-center gap-3">
                  <span
                    className={`h-8 w-8 shrink-0 rounded-full ${getSwatch(p.colorId)}`}
                    aria-hidden
                  />
                  <div className="flex-1">
                    <Label className="sr-only">{s.nicknamePh}</Label>
                    <Input
                      value={p.nickname}
                      onChange={(e) => updateNickname(p.id, e.target.value)}
                      placeholder={`${s.nicknamePh} (${ROOMMATE_COLORS[i].label[lang]})`}
                      maxLength={20}
                    />
                  </div>
                </div>
              ))}
            </div>

            <Button type="button" size="lg" className="w-full" onClick={startQuiz}>
              {s.startBtn}
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Privacy Curtain / Pass-the-Phone */}
      {stage === "handoff" && activeProfile && (
        <Card className="mx-auto max-w-xl py-8 text-center shadow-soft-lg">
          <CardContent className="space-y-5">
            <span
              className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full text-xl font-bold text-white ${getSwatch(
                activeProfile.colorId
              )}`}
            >
              {activeProfile.nickname.slice(0, 2).toUpperCase()}
            </span>
            <div>
              <p className="text-sm text-muted-foreground">{s.passTitle}</p>
              <h2 className="display-heading mt-1 text-3xl font-bold">
                {activeProfile.nickname}
              </h2>
              <p className="mx-auto mt-3 max-w-sm text-sm text-muted-foreground">
                {s.passSub}
              </p>
            </div>
            <Button type="button" size="lg" onClick={() => setStage("quiz")}>
              {s.imReady}
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Quiz */}
      {stage === "quiz" && activeProfile && currentQ && (
        <Card className="mx-auto max-w-2xl shadow-soft-lg">
          <CardHeader className="space-y-3">
            <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-2 font-semibold text-foreground">
                <span
                  className={`h-3.5 w-3.5 rounded-full ${getSwatch(activeProfile.colorId)}`}
                />
                {activeProfile.nickname}
              </span>
              <span className="price">
                {s.questionProgress} {qIdx + 1} {s.of} {QUIZ_QUESTIONS.length}
              </span>
            </div>
            <Progress value={((qIdx + 1) / QUIZ_QUESTIONS.length) * 100} />
            <CardTitle className="display-heading pt-2 text-2xl sm:text-3xl">
              {currentQ.title[lang]}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {currentQ.options.map((opt) => {
              const selected = activeProfile.answers[currentQ.id] === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => answerQuestion(currentQ.id, opt.value)}
                  className={`w-full rounded-xl border-2 px-4 py-3.5 text-start text-sm font-medium transition-colors ${
                    selected
                      ? "border-primary bg-accent text-accent-foreground shadow-soft"
                      : "border-border bg-card hover:border-foreground/30 hover:bg-secondary"
                  }`}
                >
                  {opt.label[lang]}
                </button>
              );
            })}

            <div className="flex items-center justify-between gap-3 pt-4">
              <Button
                type="button"
                variant="ghost"
                disabled={qIdx === 0}
                onClick={() => setQIdx((prev) => Math.max(0, prev - 1))}
                aria-label={isUr ? "پچھلا سوال" : "Previous question"}
              >
                <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
              </Button>
              {qIdx < QUIZ_QUESTIONS.length - 1 ? (
                <Button
                  type="button"
                  variant="outline"
                  disabled={activeProfile.answers[currentQ.id] === undefined}
                  onClick={() => setQIdx((prev) => prev + 1)}
                  aria-label={isUr ? "اگلا سوال" : "Next question"}
                >
                  <ChevronRight className="h-4 w-4 rtl:rotate-180" />
                </Button>
              ) : (
                <Button
                  type="button"
                  disabled={!allAnsweredForCurrent}
                  onClick={finishCurrentPerson}
                >
                  {activeIdx < profiles.length - 1 ? s.finishPerson : s.seeResults}
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Results */}
      {stage === "results" && results && (
        <div className="space-y-6">
          {/* Matrix + overall score bar */}
          <Card className="overflow-hidden shadow-soft-lg">
            <div className="ta-strip ta-strip-thin w-full" />
            <CardHeader className="flex flex-wrap items-center justify-between gap-3 sm:flex-row">
              <div className="space-y-2">
                <CardTitle className="display-heading text-2xl">{s.matrixTitle}</CardTitle>
                <p className="text-sm text-muted-foreground">
                  {s.overallLabel}:{" "}
                  <span className="price font-bold text-foreground">
                    {results.overallScore}%
                  </span>
                </p>
                <Progress value={results.overallScore} className="h-2 w-48" />
              </div>
              <div className="no-print flex flex-wrap gap-2">
                <Button type="button" variant="outline" size="sm" onClick={resetAll}>
                  <RotateCcw className="h-4 w-4" />
                  {s.startOver}
                </Button>
              </div>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr>
                    <th className="p-2 text-start" />
                    {results.profiles.map((p) => (
                      <th key={p.id} className="p-2 text-center font-semibold">
                        {p.nickname}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {results.profiles.map((rowP, i) => (
                    <tr key={rowP.id} className="border-t">
                      <td className="p-2 font-semibold">{rowP.nickname}</td>
                      {results.matrix[i].map((score, j) => (
                        <td
                          key={j}
                          className={`price p-2 text-center font-semibold ${
                            i === j
                              ? "text-muted-foreground"
                              : score >= 75
                                ? "bg-success/10 text-success"
                                : score >= 50
                                  ? "bg-warning/20 text-foreground"
                                  : "bg-destructive/10 text-destructive"
                          }`}
                        >
                          {i === j ? "—" : `${score}%`}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>

          {/* Friction points */}
          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle className="display-heading text-2xl">{s.frictionTitle}</CardTitle>
            </CardHeader>
            <CardContent>
              {results.topFriction.length === 0 ? (
                <p className="rounded-xl bg-success/10 p-4 text-sm text-success">
                  {s.noFriction}
                </p>
              ) : (
                <div className="space-y-3">
                  {results.topFriction.map((fp) => (
                    <div
                      key={fp.questionId}
                      className="rounded-xl border bg-muted/30 p-4"
                    >
                      <div className="flex items-start gap-2">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
                        <div className="space-y-1">
                          <p className="font-semibold">{fp.title[lang]}</p>
                          <p className="text-xs text-muted-foreground">{fp.detail[lang]}</p>
                          <p className="pt-1 text-sm">{fp.compromise[lang]}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* House Agreement */}
          <section className="print-sheet rounded-2xl border bg-card p-6 shadow-soft">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b pb-4">
              <div>
                <h2 className="display-heading text-2xl font-bold">{s.agreementTitle}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{s.agreementSub}</p>
              </div>
              <Badge variant="outline">
                {results.profiles.map((p) => p.nickname).join(" · ")}
              </Badge>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <AgreementBlock title={s.secQuiet} rules={results.agreement.quietHours[lang]} isUr={isUr} />
              <AgreementBlock title={s.secChores} rules={results.agreement.chores[lang]} isUr={isUr} />
              <AgreementBlock title={s.secGuests} rules={results.agreement.guests[lang]} isUr={isUr} />
              <AgreementBlock title={s.secCosts} rules={results.agreement.sharedCosts[lang]} isUr={isUr} />
              <AgreementBlock title={s.secDeal} rules={results.agreement.dealBreakers[lang]} isUr={isUr} />
            </div>

            <Separator className="my-5" />

            <div className="no-print flex flex-wrap gap-2">
              <Button asChild size="sm">
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(
                    buildAgreementWhatsAppText(results, lang)
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle className="h-4 w-4" />
                  {s.whatsappBtn}
                </a>
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={() => window.print()}>
                <Printer className="h-4 w-4" />
                {s.printBtn}
              </Button>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">{s.legalNote}</p>
          </section>
        </div>
      )}

      {/* Safety Panel (always visible) */}
      <Card className="no-print border-success/40 bg-success/5 shadow-soft">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base text-success">
            <ShieldCheck className="h-5 w-5" />
            {s.safetyTitle}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-1.5 text-sm">
            {[s.s1, s.s2, s.s3, s.s4].map((line) => (
              <li key={line}>• {line}</li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}

function AgreementBlock({
  title,
  rules,
  isUr,
}: {
  title: string;
  rules: string[];
  isUr: boolean;
}) {
  return (
    <div className="rounded-xl bg-muted/40 p-3.5">
      <h3 className="text-sm font-bold">{title}</h3>
      <ul className="mt-2 space-y-2 text-xs leading-relaxed text-muted-foreground">
        {rules.map((r, i) => {
          const isCompromise = r.startsWith("[Compromise]") || r.startsWith("[درمیانی حل]");
          const cleanText = r.replace(/^\[(Compromise|درمیانی حل)\]\s*/, "");
          return (
            <li
              key={i}
              className={
                isCompromise
                  ? "rounded-lg border border-warning/45 bg-warning/15 p-2 text-foreground"
                  : ""
              }
            >
              {isCompromise && (
                <span className="me-1.5 inline-block rounded bg-warning px-1.5 py-0.5 text-[10px] font-bold text-warning-foreground">
                  {isUr ? "درمیانی حل" : "Compromise"}
                </span>
              )}
              {!isCompromise && "• "}
              {cleanText}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
