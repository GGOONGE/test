import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  RotateCcw,
  TriangleAlert,
  XCircle,
} from 'lucide-react';

type Judgment = '합격' | '보충 시험' | '불합격';

interface CalculationResult {
  totalScore: number;
  passingScore: number;
  baseScore: number;
  bonusScore: number;
  judgment: Judgment;
  shortfall: number;
}

function roundClean(value: number): number {
  return Math.round(value * 10000) / 10000;
}

function formatScore(value: number): string {
  return Number.isInteger(value) ? String(value) : String(roundClean(value));
}

function parseNonNegativeNumber(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === '') {
    return null;
  }
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return null;
  }
  return parsed;
}

export default function App() {
  const [baseInput, setBaseInput] = useState<string>('');
  const [bonusInput, setBonusInput] = useState<string>('');
  const [passingInput, setPassingInput] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<CalculationResult | null>(null);

  const handleCalculate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const baseScore = parseNonNegativeNumber(baseInput);
    const bonusScore = parseNonNegativeNumber(bonusInput);
    const passingScore = parseNonNegativeNumber(passingInput);

    if (baseScore === null || bonusScore === null || passingScore === null) {
      setErrorMessage('값을 확인해 주세요.');
      setResult(null);
      return;
    }

    const totalScore = roundClean(baseScore + bonusScore);
    const supplementFloor = roundClean(passingScore - 10);

    let judgment: Judgment;
    if (totalScore >= passingScore) {
      judgment = '합격';
    } else if (totalScore >= supplementFloor) {
      judgment = '보충 시험';
    } else {
      judgment = '불합격';
    }

    const shortfall = judgment === '합격' ? 0 : roundClean(passingScore - totalScore);

    setErrorMessage(null);
    setResult({
      totalScore,
      passingScore,
      baseScore,
      bonusScore,
      judgment,
      shortfall,
    });
  };

  const handleReset = () => {
    setBaseInput('');
    setBonusInput('');
    setPassingInput('');
    setErrorMessage(null);
    setResult(null);
  };

  const renderJudgmentIcon = (judgment: Judgment) => {
    if (judgment === '합격') {
      return <CheckCircle2 className="h-6 w-6 text-emerald-600 shrink-0" aria-hidden="true" />;
    }
    if (judgment === '보충 시험') {
      return <TriangleAlert className="h-6 w-6 text-amber-600 shrink-0" aria-hidden="true" />;
    }
    return <XCircle className="h-6 w-6 text-rose-600 shrink-0" aria-hidden="true" />;
  };

  const getJudgmentTone = (judgment: Judgment) => {
    if (judgment === '합격') {
      return {
        surface: 'bg-emerald-50/70 border-emerald-200',
        text: 'text-emerald-800',
        bar: 'bg-emerald-600',
      };
    }
    if (judgment === '보충 시험') {
      return {
        surface: 'bg-amber-50/70 border-amber-200',
        text: 'text-amber-800',
        bar: 'bg-amber-500',
      };
    }
    return {
      surface: 'bg-rose-50/70 border-rose-200',
      text: 'text-rose-800',
      bar: 'bg-rose-600',
    };
  };

  const getProgressMetrics = (calc: CalculationResult) => {
    const scaleMax = Math.max(calc.passingScore * 1.25, calc.totalScore * 1.1, 100);
    const totalPercent = Math.min(100, Math.max(0, (calc.totalScore / scaleMax) * 100));
    const passingPercent = Math.min(100, Math.max(0, (calc.passingScore / scaleMax) * 100));
    const supplementStart = Math.max(0, calc.passingScore - 10);
    const supplementPercent = Math.min(100, Math.max(0, (supplementStart / scaleMax) * 100));
    return {
      totalPercent,
      passingPercent,
      supplementPercent,
      supplementStart: roundClean(supplementStart),
    };
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col">
      {/* Top Bar: Required App Title & Type on the left, Creator Name on the right */}
      <header className="w-full bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            합격 점수 계산기 (A형)
          </h1>
          <span className="text-sm sm:text-base font-medium text-slate-600 whitespace-nowrap shrink-0">
            제작자: 안준서
          </span>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-6 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Zone: Score Input Form */}
          <section
            aria-labelledby="input-section-title"
            className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between pb-5 border-b border-slate-100">
                <h2 id="input-section-title" className="text-lg font-semibold text-slate-900">
                  점수 입력
                </h2>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors duration-150 py-1.5 px-2.5 rounded-lg hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>초기화</span>
                </button>
              </div>

              <form onSubmit={handleCalculate} noValidate className="mt-6 space-y-5">
                <div>
                  <label
                    htmlFor="base-score"
                    className="block text-sm font-medium text-slate-700 mb-2"
                  >
                    기본 점수
                  </label>
                  <div className="relative">
                    <input
                      id="base-score"
                      name="baseScore"
                      type="text"
                      inputMode="decimal"
                      autoComplete="off"
                      placeholder="0 이상의 점수를 입력하세요"
                      value={baseInput}
                      onChange={(e) => setBaseInput(e.target.value)}
                      className="w-full min-h-[46px] px-4 py-2.5 pr-12 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 font-mono-num text-base focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 transition-colors duration-150"
                    />
                    <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm text-slate-400">
                      점
                    </span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="bonus-score"
                    className="block text-sm font-medium text-slate-700 mb-2"
                  >
                    가산점
                  </label>
                  <div className="relative">
                    <input
                      id="bonus-score"
                      name="bonusScore"
                      type="text"
                      inputMode="decimal"
                      autoComplete="off"
                      placeholder="0 이상의 점수를 입력하세요"
                      value={bonusInput}
                      onChange={(e) => setBonusInput(e.target.value)}
                      className="w-full min-h-[46px] px-4 py-2.5 pr-12 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 font-mono-num text-base focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 transition-colors duration-150"
                    />
                    <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm text-slate-400">
                      점
                    </span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="passing-score"
                    className="block text-sm font-medium text-slate-700 mb-2"
                  >
                    합격 기준 점수
                  </label>
                  <div className="relative">
                    <input
                      id="passing-score"
                      name="passingScore"
                      type="text"
                      inputMode="decimal"
                      autoComplete="off"
                      placeholder="0 이상의 점수를 입력하세요"
                      value={passingInput}
                      onChange={(e) => setPassingInput(e.target.value)}
                      className="w-full min-h-[46px] px-4 py-2.5 pr-12 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 font-mono-num text-base focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 transition-colors duration-150"
                    />
                    <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm text-slate-400">
                      점
                    </span>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full min-h-[48px] px-6 py-3 rounded-lg bg-blue-700 hover:bg-blue-800 active:scale-[0.99] text-white font-semibold text-base transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 cursor-pointer whitespace-nowrap"
                  >
                    계산하기
                  </button>
                </div>
              </form>
            </div>
          </section>

          {/* Right Zone: Judgment Output & Rubric Summary */}
          <section
            aria-labelledby="result-section-title"
            className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between gap-6"
          >
            <div>
              <div className="pb-5 border-b border-slate-100">
                <h2 id="result-section-title" className="text-lg font-semibold text-slate-900">
                  판정 결과
                </h2>
              </div>

              <div className="mt-6" aria-live="polite">
                {errorMessage ? (
                  <div
                    role="alert"
                    className="flex items-center gap-3 p-4 rounded-lg border border-rose-200 bg-rose-50 text-rose-800"
                  >
                    <AlertCircle className="h-5 w-5 text-rose-600 shrink-0" aria-hidden="true" />
                    <p className="text-sm font-semibold">{errorMessage}</p>
                  </div>
                ) : result ? (
                  <div className="space-y-6">
                    {(() => {
                      const tone = getJudgmentTone(result.judgment);
                      const progress = getProgressMetrics(result);
                      return (
                        <>
                          <div className={`p-5 rounded-lg border ${tone.surface}`}>
                            <div className="flex items-center justify-between gap-4">
                              <div>
                                <p className="text-xs font-medium text-slate-500">총점</p>
                                <p className="mt-1 text-3xl font-bold text-slate-900 font-mono-num">
                                  {formatScore(result.totalScore)}
                                  <span className="text-base font-medium text-slate-600 ml-1">
                                    점
                                  </span>
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="text-xs font-medium text-slate-500">판정</p>
                                <div className="mt-1 inline-flex items-center gap-2">
                                  {renderJudgmentIcon(result.judgment)}
                                  <span className={`text-2xl font-bold ${tone.text}`}>
                                    {result.judgment}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {result.judgment !== '합격' && (
                              <div className="mt-4 pt-3.5 border-t border-slate-900/10 flex items-center justify-between">
                                <span className="text-xs font-medium text-slate-600">
                                  부족분 안내
                                </span>
                                <p className={`text-sm font-semibold font-mono-num ${tone.text}`}>
                                  합격까지 {formatScore(result.shortfall)}점 부족
                                </p>
                              </div>
                            )}
                          </div>

                          {/* Score Breakdown & Visual Threshold Gauge */}
                          <div className="space-y-3">
                            <div className="flex items-center justify-between text-xs text-slate-600 font-mono-num">
                              <span>
                                기본 {formatScore(result.baseScore)}점 + 가산{' '}
                                {formatScore(result.bonusScore)}점
                              </span>
                              <span>합격 기준 {formatScore(result.passingScore)}점</span>
                            </div>

                            <div className="relative h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                              <div
                                className={`h-full transition-all duration-200 ${tone.bar}`}
                                style={{ width: `${progress.totalPercent}%` }}
                              />
                              {progress.supplementStart > 0 && (
                                <div
                                  className="absolute inset-y-0 w-0.5 bg-amber-500/80"
                                  style={{ left: `${progress.supplementPercent}%` }}
                                  title={`보충 시험 하한 (${formatScore(progress.supplementStart)}점)`}
                                />
                              )}
                              <div
                                className="absolute inset-y-0 w-0.5 bg-slate-800"
                                style={{ left: `${progress.passingPercent}%` }}
                                title={`합격 기준 (${formatScore(result.passingScore)}점)`}
                              />
                            </div>

                            <div className="flex items-center justify-between text-xs text-slate-500 font-mono-num">
                              <span>0점</span>
                              {progress.supplementStart > 0 && (
                                <span>보충 하한 {formatScore(progress.supplementStart)}점</span>
                              )}
                              <span>합격 기준 {formatScore(result.passingScore)}점</span>
                            </div>
                          </div>
                        </>
                      );
                    })()}
                  </div>
                ) : (
                  <div className="py-10 px-4 text-center rounded-lg border border-dashed border-slate-200 bg-slate-50/50">
                    <ClipboardCheck
                      className="h-8 w-8 text-slate-400 mx-auto mb-3"
                      aria-hidden="true"
                    />
                    <p className="text-sm font-medium text-slate-700">
                      세 항목의 점수를 입력하고 계산하기를 눌러주세요.
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      총점, 판정 결과 및 합격 기준 부족분이 표시됩니다.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Clean Hairline-Divided Criteria Reference */}
            <div className="pt-5 border-t border-slate-200">
              <h3 className="text-xs font-semibold text-slate-500 mb-3">판정 기준 안내</h3>
              <dl className="divide-y divide-slate-100 text-xs">
                <div className="py-2 flex items-center justify-between gap-4">
                  <dt className="font-semibold text-emerald-700">합격</dt>
                  <dd className="text-slate-600 font-mono-num">총점 ≧ 합격 기준 점수</dd>
                </div>
                <div className="py-2 flex items-center justify-between gap-4">
                  <dt className="font-semibold text-amber-700">보충 시험</dt>
                  <dd className="text-slate-600 font-mono-num">
                    기준 점수 - 10 ≦ 총점 &lt; 기준 점수
                  </dd>
                </div>
                <div className="py-2 flex items-center justify-between gap-4">
                  <dt className="font-semibold text-rose-700">불합격</dt>
                  <dd className="text-slate-600 font-mono-num">총점 &lt; 기준 점수 - 10</dd>
                </div>
              </dl>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
