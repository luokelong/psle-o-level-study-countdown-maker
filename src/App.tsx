import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download, Loader2, Lock, Plus, Trash2 } from 'lucide-react';
import { WorkspaceLayout } from './components/WorkspaceLayout';
import { StudyPlannerCanvas } from './components/StudyPlannerCanvas';
import {
  COUNTDOWN_DAY_OPTIONS,
  DEFAULT_PLANNER_STATE,
  MAX_SUBJECTS,
  MIN_SUBJECTS,
  MISTAKE_ROW_OPTIONS,
  THEME_OPTIONS,
  TOOL_SLUG,
  TOOL_SUBTITLE,
  TOOL_TITLE,
  createTrackPresetPatch,
  sanitizePlannerState,
} from './data/plannerPresets';
import type {
  CountdownDays,
  ExamTrack,
  HostContext,
  HostTier,
  MistakeEntry,
  PaperSize,
  PlannerFormState,
  SubjectItem,
  ToastNotice,
} from './types/print';
import {
  DEFAULT_HOST_CONTEXT,
  EXPORT_FALLBACK_TIMEOUT_MS,
  PAPER_CONFIGS,
  createExportRequestId,
  exportSvgStream,
  formatBytes,
  hasReceivedHostInit,
  isStandaloneWindow,
  subscribeExportComplete,
  subscribeHostInit,
} from './utils/printBridge';
import { buildStorageKey, usePersistedFormState } from './utils/formStorage';

const FORM_STORAGE_KEY = buildStorageKey(TOOL_SLUG, 1);
const SHEET_PAGE_COUNT = 1;

function toSafeFilename(rawTitle: string): string {
  const slug = rawTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return `${slug || TOOL_SLUG}.pdf`;
}

export default function App() {
  const [formState, setFormState] = usePersistedFormState<PlannerFormState>(
    FORM_STORAGE_KEY,
    DEFAULT_PLANNER_STATE,
    sanitizePlannerState
  );
  const {
    examTrack,
    sheetTitle,
    studentName,
    targetGoal,
    examDate,
    motto,
    countdownDays,
    daysCompleted,
    highlightMilestones,
    subjects,
    mistakeRowCount,
    prefillMistakes,
    mistakeEntries,
    paperSize,
    themeId,
  } = formState;
  const pageCount = SHEET_PAGE_COUNT;

  const updateFormField = useCallback(
    <K extends keyof PlannerFormState>(field: K, value: PlannerFormState[K]) => {
      setFormState((prev) =>
        prev[field] === value ? prev : { ...prev, [field]: value }
      );
    },
    [setFormState]
  );

  const [hostContext, setHostContext] = useState<HostContext>(DEFAULT_HOST_CONTEXT);
  const showDevTierToggle = useMemo(
    () => import.meta.env.DEV && isStandaloneWindow(),
    []
  );
  const [devTierOverride, setDevTierOverride] = useState<HostTier | null>(null);
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const svgRefs = useRef<(SVGSVGElement | null)[]>([]);
  const toastTimerRef = useRef<number | null>(null);
  const isExportingRef = useRef(false);
  const activeExportRef = useRef<{
    requestId: string;
    filename: string;
    pageCount: number;
    paperLabel: string;
  } | null>(null);
  const exportTimerRef = useRef<number | null>(null);
  const exportRafRef = useRef<number | null>(null);
  const afterPrintCleanupRef = useRef<(() => void) | null>(null);

  const clearExportPending = useCallback(() => {
    if (exportTimerRef.current !== null) {
      window.clearTimeout(exportTimerRef.current);
      exportTimerRef.current = null;
    }
    if (exportRafRef.current !== null) {
      window.cancelAnimationFrame(exportRafRef.current);
      exportRafRef.current = null;
    }
    if (afterPrintCleanupRef.current) {
      afterPrintCleanupRef.current();
      afterPrintCleanupRef.current = null;
    }
  }, []);

  useEffect(() => {
    return subscribeHostInit((incoming) => {
      setHostContext(incoming);
    });
  }, []);

  useEffect(() => {
    svgRefs.current.length = pageCount;
  }, [pageCount]);

  useEffect(() => {
    return () => {
      clearExportPending();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [clearExportPending]);

  const showToast = useCallback((notice: Omit<ToastNotice, 'id'>) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), ...notice });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 5500);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const finishExport = useCallback(
    (notice?: Omit<ToastNotice, 'id'>) => {
      clearExportPending();
      activeExportRef.current = null;
      isExportingRef.current = false;
      setIsExporting(false);
      if (notice) {
        showToast(notice);
      }
    },
    [clearExportPending, showToast]
  );

  useEffect(() => {
    return subscribeExportComplete((event) => {
      if (!isExportingRef.current) {
        return;
      }
      const active = activeExportRef.current;
      if (event.requestId && active?.requestId && event.requestId !== active.requestId) {
        return;
      }

      if (event.status === 'error') {
        finishExport({
          tone: 'error',
          title: 'PDF export failed',
          detail:
            event.message ?? 'Unable to generate your vector PDF. Please try again.',
        });
        return;
      }

      if (event.status === 'cancelled') {
        finishExport(
          event.message
            ? {
                tone: 'info',
                title: 'Export cancelled',
                detail: event.message,
              }
            : undefined
        );
        return;
      }

      const pageWord = active?.pageCount === 1 ? 'page' : 'pages';
      finishExport({
        tone: 'success',
        title: 'Vector PDF downloaded',
        detail:
          event.message ??
          (active
            ? `${active.filename} · ${active.pageCount} ${pageWord} · ${active.paperLabel}`
            : 'Your vector PDF is ready.'),
      });
    });
  }, [finishExport]);

  const handleRegisterSvg = useCallback((pageIndex: number, el: SVGSVGElement | null) => {
    svgRefs.current[pageIndex] = el;
  }, []);

  const handleSwitchExamTrack = useCallback(
    (nextTrack: ExamTrack) => {
      if (nextTrack === examTrack) {
        return;
      }
      const preset = createTrackPresetPatch(nextTrack);
      setFormState((prev) => ({
        ...prev,
        ...preset,
      }));
      showToast({
        tone: 'info',
        title:
          nextTrack === 'psle'
            ? 'Loaded PSLE preset'
            : 'Loaded GCE O-Level preset',
        detail:
          nextTrack === 'psle'
            ? 'Applied 4 core PSLE subjects and AL score goal.'
            : 'Applied 6 core O-Level subjects and L1R5 goal.',
      });
    },
    [examTrack, setFormState, showToast]
  );

  const handleCountdownDaysChange = useCallback(
    (nextDays: CountdownDays) => {
      setFormState((prev) => ({
        ...prev,
        countdownDays: nextDays,
        daysCompleted: Math.min(prev.daysCompleted, nextDays),
      }));
    },
    [setFormState]
  );

  const handleUpdateSubject = useCallback(
    <K extends keyof SubjectItem>(index: number, field: K, value: SubjectItem[K]) => {
      setFormState((prev) => {
        const nextSubjects = prev.subjects.map((item, idx) =>
          idx === index ? { ...item, [field]: value } : item
        );
        return { ...prev, subjects: nextSubjects };
      });
    },
    [setFormState]
  );

  const handleAddSubject = useCallback(() => {
    setFormState((prev) => {
      if (prev.subjects.length >= MAX_SUBJECTS) {
        return prev;
      }
      const nextIndex = prev.subjects.length + 1;
      const newSubject: SubjectItem = {
        id: `subj-${Date.now()}-${nextIndex}`,
        name:
          prev.examTrack === 'psle'
            ? 'Higher Mother Tongue'
            : `Elective Subject ${nextIndex}`,
        focusNote: 'Key syllabus topics & timed papers',
        targetGrade: prev.examTrack === 'psle' ? 'Dist' : 'A1',
        progressPct: 0,
      };
      return {
        ...prev,
        subjects: [...prev.subjects, newSubject],
      };
    });
  }, [setFormState]);

  const handleRemoveSubject = useCallback(
    (index: number) => {
      setFormState((prev) => {
        if (prev.subjects.length <= MIN_SUBJECTS) {
          return prev;
        }
        return {
          ...prev,
          subjects: prev.subjects.filter((_, idx) => idx !== index),
        };
      });
    },
    [setFormState]
  );

  const handleClearAllProgress = useCallback(() => {
    setFormState((prev) => ({
      ...prev,
      subjects: prev.subjects.map((item) => ({ ...item, progressPct: 0 })),
    }));
  }, [setFormState]);

  const handleUpdateMistake = useCallback(
    <K extends keyof MistakeEntry>(index: number, field: K, value: MistakeEntry[K]) => {
      setFormState((prev) => {
        const nextEntries = prev.mistakeEntries.map((entry, idx) =>
          idx === index ? { ...entry, [field]: value } : entry
        );
        return { ...prev, mistakeEntries: nextEntries };
      });
    },
    [setFormState]
  );

  const handleClearMistakes = useCallback(() => {
    setFormState((prev) => ({
      ...prev,
      mistakeEntries: prev.mistakeEntries.map(() => ({
        subject: '',
        topic: '',
        takeaway: '',
      })),
    }));
  }, [setFormState]);

  const handleReset = useCallback(() => {
    setFormState(DEFAULT_PLANNER_STATE);
    showToast({
      tone: 'info',
      title: 'Workspace reset',
      detail: 'Restored default PSLE 60-day sprint planner, US Letter, and Ink Saver theme.',
    });
  }, [setFormState, showToast]);

  const paper = PAPER_CONFIGS[paperSize];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const effectiveTier: HostTier =
    showDevTierToggle && devTierOverride !== null ? devTierOverride : hostContext.tier;
  const showProLock = activeTheme.isPro && effectiveTier === 'free';

  const handleExport = () => {
    if (isExportingRef.current) {
      return;
    }

    const requestId = createExportRequestId();
    const filename = toSafeFilename(sheetTitle);
    const activePaper = paper;
    const isProTheme = activeTheme.isPro;

    isExportingRef.current = true;
    setIsExporting(true);
    activeExportRef.current = {
      requestId,
      filename,
      pageCount,
      paperLabel: activePaper.shortLabel,
    };

    exportRafRef.current = window.requestAnimationFrame(() => {
      exportRafRef.current = window.requestAnimationFrame(() => {
        exportRafRef.current = null;
        if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
          return;
        }

        let result;
        try {
          const activeRefs = svgRefs.current.slice(0, pageCount);
          result = exportSvgStream(activeRefs, {
            pageSize: activePaper.id,
            widthPt: activePaper.widthPt,
            heightPt: activePaper.heightPt,
            filename,
            isProTheme,
            requestId,
          });
        } catch {
          finishExport({
            tone: 'error',
            title: 'PDF export failed',
            detail: 'Unable to serialize vector sheets for export. Please try again.',
          });
          return;
        }

        if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
          return;
        }

        if (result.pageCount === 0) {
          finishExport({
            tone: 'error',
            title: 'No printable vector sheets found',
            detail: 'Unable to serialize SVG stream from the preview stage.',
          });
          return;
        }

        const sizeLabel = formatBytes(result.totalBytes);
        const proFlag = isProTheme ? 'Pro theme' : 'Free theme';
        const pageWord = result.pageCount === 1 ? 'page' : 'pages';

        const shouldUseDevPdfDownload =
          import.meta.env.DEV &&
          (result.mode === 'standalone' ||
            (result.mode === 'iframe' && !hasReceivedHostInit()));

        if (import.meta.env.DEV && shouldUseDevPdfDownload) {
          void (async () => {
            try {
              const { exportDevVectorPdf } = await import('./utils/devPdfExport');
              const pdfResult = await exportDevVectorPdf(result.payload);
              if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
                return;
              }
              finishExport({
                tone: 'success',
                title: 'Vector PDF downloaded',
                detail: `${pdfResult.filename} · ${pdfResult.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${formatBytes(pdfResult.pdfBytes)}`,
              });
            } catch {
              if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
                return;
              }
              finishExport({
                tone: 'error',
                title: 'PDF export failed',
                detail: 'Unable to compile your vector PDF in dev mode. Please try again.',
              });
            }
          })();
          return;
        }

        if (result.mode === 'standalone') {
          const completeStandalone = () => {
            finishExport({
              tone: 'success',
              title: 'Vector SVG stream generated',
              detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${proFlag} · ${sizeLabel}`,
            });
          };

          const handleAfterPrint = () => {
            completeStandalone();
          };
          window.addEventListener('afterprint', handleAfterPrint, { once: true });
          afterPrintCleanupRef.current = () => {
            window.removeEventListener('afterprint', handleAfterPrint);
          };

          if (typeof window.print === 'function') {
            window.print();
          }

          exportTimerRef.current = window.setTimeout(() => {
            completeStandalone();
          }, 500);
          return;
        }

        const bridgeTitle =
          result.mode === 'iframe'
            ? 'Sent to PrintReady host'
            : result.mode === 'android'
              ? 'Sent to Android print bridge'
              : 'Sent to iOS print bridge';

        exportTimerRef.current = window.setTimeout(() => {
          finishExport({
            tone: 'info',
            title: bridgeTitle,
            detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${sizeLabel}`,
          });
        }, EXPORT_FALLBACK_TIMEOUT_MS);
      });
    });
  };

  const inputBaseClass =
    'w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors';

  const compactInputClass =
    'w-full min-h-[38px] px-2.5 py-1.5 text-base lg:text-xs text-slate-900 bg-white border border-slate-200 rounded-lg placeholder:text-slate-400 hover:border-slate-300 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors';

  const headerActions = (
    <>
      <span className="text-xs font-medium text-slate-500 sm:hidden">Paper Size</span>

      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {showDevTierToggle ? (
          <div
            role="group"
            aria-label="Simulate host tier"
            className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
          >
            {(['free', 'pro'] as const).map((tierValue) => {
              const active = effectiveTier === tierValue;
              return (
                <button
                  key={tierValue}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDevTierOverride(tierValue)}
                  className={`min-h-[28px] sm:min-h-[30px] px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    active
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tierValue}
                </button>
              );
            })}
          </div>
        ) : null}

        <div
          role="group"
          aria-label="Paper size"
          className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
        >
          {(['letter', 'a4'] as PaperSize[]).map((sizeKey) => {
            const cfg = PAPER_CONFIGS[sizeKey];
            const isSelected = paperSize === sizeKey;
            return (
              <button
                key={sizeKey}
                type="button"
                aria-pressed={isSelected}
                onClick={() => updateFormField('paperSize', sizeKey)}
                className={`min-h-[28px] sm:min-h-[30px] px-2.5 sm:px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cfg.shortLabel}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );

  const primaryAction = (
    <button
      type="button"
      onClick={handleExport}
      disabled={isExporting}
      aria-busy={isExporting}
      className="w-full lg:w-auto lg:min-w-[204px] min-h-[42px] lg:min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 active:bg-slate-950 disabled:bg-slate-900/75 disabled:text-white/90 disabled:hover:bg-slate-900/75 disabled:cursor-not-allowed shadow-xs transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap touch-manipulation cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
    >
      {isExporting ? (
        <Loader2 className="w-4 h-4 text-slate-200 shrink-0 animate-spin" aria-hidden="true" />
      ) : showProLock ? (
        <Lock className="w-4 h-4 text-slate-300 shrink-0" aria-hidden="true" />
      ) : (
        <Download className="w-4 h-4 text-slate-200 shrink-0" aria-hidden="true" />
      )}
      <span className="truncate">
        {isExporting ? 'Generating PDF...' : 'Download Vector PDF'}
      </span>
    </button>
  );

  const controls = (
    <>
      {/* 1. Exam Track & Header */}
      <section aria-labelledby="section-header" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-header" className="text-xs font-semibold text-slate-900">
            1. Exam Track &amp; Header
          </h2>
          <button
            type="button"
            onClick={handleReset}
            className="text-xs font-medium text-slate-400 hover:text-slate-900 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded px-1 py-0.5"
          >
            Reset
          </button>
        </div>

        {/* Exam Preset Switcher */}
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-slate-700 block">
            Exam Track Preset
          </span>
          <div
            role="group"
            aria-label="Exam track preset"
            className="grid grid-cols-2 gap-1 p-1 bg-slate-100 border border-slate-200/80 rounded-xl"
          >
            {(
              [
                { id: 'psle', label: 'PSLE (Primary 6)' },
                { id: 'o-level', label: 'GCE O-Level' },
              ] as const
            ).map((option) => {
              const active = examTrack === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleSwitchExamTrack(option.id)}
                  className={`min-h-[34px] px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    active
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="sheet-title" className="text-xs font-medium text-slate-700">
              Sheet Title
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {sheetTitle.length}/64
            </span>
          </div>
          <input
            id="sheet-title"
            type="text"
            value={sheetTitle}
            maxLength={64}
            onChange={(e) => updateFormField('sheetTitle', e.target.value)}
            placeholder="PSLE Final Sprint Countdown"
            className={inputBaseClass}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="student-name" className="text-xs font-medium text-slate-700">
                Student Name
              </label>
              <span className="text-[11px] text-slate-400 font-mono font-tabular">
                {studentName.length}/40
              </span>
            </div>
            <input
              id="student-name"
              type="text"
              value={studentName}
              maxLength={40}
              onChange={(e) => updateFormField('studentName', e.target.value)}
              placeholder="Ryan Tan"
              className={inputBaseClass}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="target-goal" className="text-xs font-medium text-slate-700">
                Target Score
              </label>
              <span className="text-[11px] text-slate-400 font-mono font-tabular">
                {targetGoal.length}/40
              </span>
            </div>
            <input
              id="target-goal"
              type="text"
              value={targetGoal}
              maxLength={40}
              onChange={(e) => updateFormField('targetGoal', e.target.value)}
              placeholder={examTrack === 'psle' ? 'Target: AL 6' : 'Target: L1R5 8'}
              className={inputBaseClass}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="exam-date" className="text-xs font-medium text-slate-700">
              First Exam Date
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {examDate.length}/32
            </span>
          </div>
          <input
            id="exam-date"
            type="text"
            value={examDate}
            maxLength={32}
            onChange={(e) => updateFormField('examDate', e.target.value)}
            placeholder="Sep 24, 2026"
            className={inputBaseClass}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="study-motto" className="text-xs font-medium text-slate-700">
              Desk Motto
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {motto.length}/76
            </span>
          </div>
          <input
            id="study-motto"
            type="text"
            value={motto}
            maxLength={76}
            onChange={(e) => updateFormField('motto', e.target.value)}
            placeholder="Steady daily practice beats last-minute cramming."
            className={inputBaseClass}
          />
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 2. Countdown Grid */}
      <section aria-labelledby="section-countdown" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-countdown" className="text-xs font-semibold text-slate-900">
            2. Countdown Grid
          </h2>
          <span className="text-[11px] text-slate-500 font-mono font-tabular">
            {Math.max(0, countdownDays - daysCompleted)} left
          </span>
        </div>

        <div className="space-y-1.5">
          <span className="text-xs font-medium text-slate-700 block">
            Sprint Duration
          </span>
          <div
            role="group"
            aria-label="Countdown sprint duration"
            className="grid grid-cols-4 gap-1 p-1 bg-slate-100 border border-slate-200/80 rounded-xl"
          >
            {COUNTDOWN_DAY_OPTIONS.map((days) => {
              const active = countdownDays === days;
              return (
                <button
                  key={days}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleCountdownDaysChange(days)}
                  className={`min-h-[34px] px-2 py-1.5 rounded-lg text-xs font-medium font-tabular whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    active
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {days}d
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="days-completed" className="text-xs font-medium text-slate-700">
              Pre-Crossed Days Done
            </label>
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-slate-500 font-mono font-tabular">
                {daysCompleted}/{countdownDays}
              </span>
              {daysCompleted > 0 ? (
                <button
                  type="button"
                  onClick={() => updateFormField('daysCompleted', 0)}
                  className="text-[11px] font-medium text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
                >
                  Clear
                </button>
              ) : null}
            </div>
          </div>
          <input
            id="days-completed"
            type="range"
            min={0}
            max={countdownDays}
            step={1}
            value={daysCompleted}
            onChange={(e) =>
              updateFormField('daysCompleted', Number(e.target.value))
            }
            className="w-full accent-slate-900 cursor-pointer"
          />
        </div>

        <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={highlightMilestones}
            onChange={(e) =>
              updateFormField('highlightMilestones', e.target.checked)
            }
            className="w-4 h-4 rounded border-slate-300 accent-slate-900 cursor-pointer"
          />
          <span>Highlight milestone days (30, 14, 7 &amp; 1 day left)</span>
        </label>
      </section>

      <div className="border-t border-slate-100" />

      {/* 3. Subject Progress */}
      <section aria-labelledby="section-subjects" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-subjects" className="text-xs font-semibold text-slate-900">
            3. Subject Progress ({subjects.length}/{MAX_SUBJECTS})
          </h2>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleClearAllProgress}
              className="text-[11px] font-medium text-slate-500 hover:text-slate-900 transition-colors whitespace-nowrap cursor-pointer"
            >
              Blank 0%
            </button>
            <button
              type="button"
              onClick={handleAddSubject}
              disabled={subjects.length >= MAX_SUBJECTS}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-900 hover:text-slate-700 disabled:text-slate-300 disabled:cursor-not-allowed transition-colors whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add</span>
            </button>
          </div>
        </div>

        <div className="space-y-2.5">
          {subjects.map((subject, index) => (
            <div
              key={subject.id}
              className="p-2.5 rounded-xl bg-slate-50/80 border border-slate-200/90 space-y-2"
            >
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={subject.name}
                  maxLength={34}
                  aria-label={`Subject ${index + 1} name`}
                  onChange={(e) =>
                    handleUpdateSubject(index, 'name', e.target.value)
                  }
                  placeholder="Subject name"
                  className={`${compactInputClass} flex-1 font-medium`}
                />
                <input
                  type="text"
                  value={subject.targetGrade}
                  maxLength={12}
                  aria-label={`Subject ${index + 1} target grade`}
                  onChange={(e) =>
                    handleUpdateSubject(index, 'targetGrade', e.target.value)
                  }
                  placeholder={examTrack === 'psle' ? 'AL 1' : 'A1'}
                  className={`${compactInputClass} w-[70px] shrink-0 text-center font-mono`}
                />
                <button
                  type="button"
                  onClick={() => handleRemoveSubject(index)}
                  disabled={subjects.length <= MIN_SUBJECTS}
                  aria-label={`Remove ${subject.name || `subject ${index + 1}`}`}
                  className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-slate-400 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              <input
                type="text"
                value={subject.focusNote}
                maxLength={48}
                aria-label={`Subject ${index + 1} focus topics`}
                onChange={(e) =>
                  handleUpdateSubject(index, 'focusNote', e.target.value)
                }
                placeholder="Focus papers or weak chapters"
                className={compactInputClass}
              />

              <div className="flex items-center gap-2.5 pt-0.5">
                <span className="text-[11px] font-medium text-slate-500 whitespace-nowrap">
                  Mastery
                </span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={10}
                  value={subject.progressPct}
                  aria-label={`${subject.name || `Subject ${index + 1}`} mastery percentage`}
                  onChange={(e) =>
                    handleUpdateSubject(index, 'progressPct', Number(e.target.value))
                  }
                  className="flex-1 accent-slate-900 cursor-pointer"
                />
                <span className="w-9 text-right text-[11px] font-mono font-semibold text-slate-700 font-tabular">
                  {subject.progressPct}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 4. Mistake Review Log */}
      <section aria-labelledby="section-mistakes" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-mistakes" className="text-xs font-semibold text-slate-900">
            4. Mistake Review Log
          </h2>
          {prefillMistakes ? (
            <button
              type="button"
              onClick={handleClearMistakes}
              className="text-[11px] font-medium text-slate-500 hover:text-slate-900 transition-colors whitespace-nowrap cursor-pointer"
            >
              Clear Notes
            </button>
          ) : null}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-slate-700 block">
              Log Rows
            </span>
            <div
              role="group"
              aria-label="Mistake review row count"
              className="grid grid-cols-4 gap-0.5 p-1 bg-slate-100 border border-slate-200/80 rounded-xl"
            >
              {MISTAKE_ROW_OPTIONS.map((count) => {
                const active = mistakeRowCount === count;
                return (
                  <button
                    key={count}
                    type="button"
                    aria-pressed={active}
                    onClick={() => updateFormField('mistakeRowCount', count)}
                    className={`min-h-[30px] px-1 py-1 rounded-lg text-xs font-medium font-tabular transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                      active
                        ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {count}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-medium text-slate-700 block">
              Row Content
            </span>
            <div
              role="group"
              aria-label="Mistake log content mode"
              className="grid grid-cols-2 gap-0.5 p-1 bg-slate-100 border border-slate-200/80 rounded-xl"
            >
              {(
                [
                  { prefill: false, label: 'Blank' },
                  { prefill: true, label: 'Pre-Fill' },
                ] as const
              ).map((opt) => {
                const active = prefillMistakes === opt.prefill;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    aria-pressed={active}
                    onClick={() => updateFormField('prefillMistakes', opt.prefill)}
                    className={`min-h-[30px] px-2 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                      active
                        ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {prefillMistakes ? (
          <div className="space-y-2">
            {Array.from({ length: mistakeRowCount }, (_, idx) => {
              const entry = mistakeEntries[idx] ?? {
                subject: '',
                topic: '',
                takeaway: '',
              };
              return (
                <div
                  key={idx}
                  className="p-2.5 rounded-xl bg-slate-50/80 border border-slate-200/90 space-y-1.5"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono text-slate-400 w-4 shrink-0">
                      #{idx + 1}
                    </span>
                    <input
                      type="text"
                      value={entry.subject}
                      maxLength={18}
                      aria-label={`Mistake row ${idx + 1} subject`}
                      onChange={(e) =>
                        handleUpdateMistake(idx, 'subject', e.target.value)
                      }
                      placeholder="Subject (e.g. Math)"
                      className={`${compactInputClass} w-28 shrink-0`}
                    />
                    <input
                      type="text"
                      value={entry.topic}
                      maxLength={56}
                      aria-label={`Mistake row ${idx + 1} topic or error`}
                      onChange={(e) =>
                        handleUpdateMistake(idx, 'topic', e.target.value)
                      }
                      placeholder="Mistake trigger / topic"
                      className={`${compactInputClass} flex-1`}
                    />
                  </div>
                  <input
                    type="text"
                    value={entry.takeaway}
                    maxLength={64}
                    aria-label={`Mistake row ${idx + 1} key fix`}
                    onChange={(e) =>
                      handleUpdateMistake(idx, 'takeaway', e.target.value)
                    }
                    placeholder="Key takeaway or correction rule"
                    className={compactInputClass}
                  />
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-[11px] text-slate-500 leading-relaxed">
            Prints clean ruled rows with a Redone checkbox so you can log mistakes by hand after each practice paper.
          </p>
        )}
      </section>

      <div className="border-t border-slate-100" />

      {/* 5. Print Themes */}
      <section aria-labelledby="section-theme" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-theme" className="text-xs font-semibold text-slate-900">
            5. Print Themes
          </h2>
          <span className="text-[11px] text-slate-500 whitespace-nowrap">
            Live preview
          </span>
        </div>

        <div role="radiogroup" aria-label="Print theme" className="space-y-2.5">
          {THEME_OPTIONS.map((option) => {
            const isSelected = themeId === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => updateFormField('themeId', option.id)}
                className={`w-full p-3 rounded-xl border-2 text-left transition-colors flex items-center gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'border-slate-900 bg-slate-50/90 shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                }`}
              >
                <div
                  className="w-10 h-10 rounded-lg border border-slate-200 bg-white flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <div className="flex items-center gap-1">
                    {option.swatchClasses.map((bgClass, idx) => (
                      <span
                        key={idx}
                        className={`w-2 h-5 rounded-xs border border-slate-900/10 block ${bgClass}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-900 whitespace-nowrap">
                      {option.name}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span
                      className={`text-[11px] font-medium whitespace-nowrap ${
                        option.isPro ? 'text-slate-700' : 'text-slate-500'
                      }`}
                    >
                      {option.isPro ? 'Pro' : 'Free'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">
                    {option.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );

  const proNotice = showProLock ? (
    <div className="bg-amber-50/90 border-b border-amber-200/90 px-4 sm:px-6 py-2 flex items-center gap-2 text-xs text-amber-950">
      <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden="true" />
      <p className="leading-snug min-w-0">
        <span className="font-semibold">Pro Theme</span>
        <span aria-hidden="true" className="mx-1.5 text-amber-400">
          ·
        </span>
        <span>Free to preview, Pro required to download.</span>
      </p>
    </div>
  ) : undefined;

  const printGuide = (
    <section
      aria-labelledby="print-guide-heading"
      className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 text-xs text-slate-600"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
        <h2 id="print-guide-heading" className="text-sm font-semibold text-slate-900">
          Desk Print &amp; Paper Guide
        </h2>
        <span className="text-[11px] text-slate-500 font-tabular">
          Recommended · 28–45 lb (100–160 gsm) matte paper
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 leading-relaxed">
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            1. Print at 100% / Actual Size
          </strong>
          Select &ldquo;Actual Size&rdquo; in your PDF viewer and match your tray to US Letter or
          A4 so countdown boxes and checkboxes stay crisp and unclipped.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            2. Pin Above Your Study Desk
          </strong>
          Heavier 120–160 gsm matte paper resists highlighter bleed when shading progress blocks and
          stays flat on corkboards or study walls.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            3. Daily Sprint Routine
          </strong>
          Cross off one countdown box each evening, shade a 10% block per completed paper set, and
          tick Redone only after solving a logged mistake cleanly.
        </div>
      </div>
    </section>
  );

  return (
    <WorkspaceLayout
      toolTitle={TOOL_TITLE}
      toolSubtitle={TOOL_SUBTITLE}
      paper={paper}
      pageCount={pageCount}
      controls={controls}
      headerActions={headerActions}
      primaryAction={primaryAction}
      proNotice={proNotice}
      printGuide={printGuide}
      toast={toast}
      onDismissToast={dismissToast}
      renderPreview={(sheetWidthClass) => (
        <StudyPlannerCanvas
          state={formState}
          paper={paper}
          hostTier={effectiveTier}
          sheetWidthClass={sheetWidthClass}
          onRegisterSvg={handleRegisterSvg}
        />
      )}
    />
  );
}
