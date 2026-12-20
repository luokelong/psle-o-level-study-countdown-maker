import type {
  CountdownDays,
  ExamTrack,
  MistakeEntry,
  MistakeRowCount,
  PaperSize,
  PlannerFormState,
  SubjectItem,
  ThemeId,
  ThemeOption,
} from '../types/print';

export const TOOL_TITLE = 'PSLE & O-Level Study Countdown Maker';
export const TOOL_SUBTITLE =
  'Customize countdown days, subjects, progress bars & error log';
export const TOOL_SLUG = 'psle-o-level-study-countdown-maker';

export const COUNTDOWN_DAY_OPTIONS: readonly CountdownDays[] = [30, 60, 90, 100];
export const MISTAKE_ROW_OPTIONS: readonly MistakeRowCount[] = [4, 5, 6, 7];

export const MIN_SUBJECTS = 2;
export const MAX_SUBJECTS = 8;

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'ink-saver',
    name: 'Ink Saver',
    description: 'Crisp black & white desk sheet for low-ink printing',
    isPro: false,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#111111]', 'bg-[#71717A]'],
  },
  {
    id: 'academic-navy',
    name: 'Academic Navy',
    description: 'Deep Oxford navy header with crisp slate rules',
    isPro: true,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#1B365D]', 'bg-[#DCE6F2]'],
  },
  {
    id: 'sage-study',
    name: 'Sage Study',
    description: 'Eye-comfort sage green tones for long desk sprints',
    isPro: true,
    swatchClasses: ['bg-[#FBFDFB]', 'bg-[#2F5D50]', 'bg-[#D7E8DE]'],
  },
  {
    id: 'warm-terracotta',
    name: 'Warm Terracotta',
    description: 'Warm sand stationery with muted terracotta accents',
    isPro: true,
    swatchClasses: ['bg-[#FCF8F4]', 'bg-[#B85D3B]', 'bg-[#EFE1D4]'],
  },
];

export const VALID_THEME_IDS = new Set<ThemeId>(
  THEME_OPTIONS.map((option) => option.id)
);

export const PSLE_PRESET_SUBJECTS: SubjectItem[] = [
  {
    id: 'psle-eng',
    name: 'English Language',
    focusNote: 'Synthesis, Cloze & Situational Writing',
    targetGrade: 'AL 1',
    progressPct: 40,
  },
  {
    id: 'psle-math',
    name: 'Mathematics',
    focusNote: 'Paper 2 Heuristics & Ratio / Percentage',
    targetGrade: 'AL 1',
    progressPct: 30,
  },
  {
    id: 'psle-sci',
    name: 'Science',
    focusNote: 'Open-Ended Keywords & Experimental Qns',
    targetGrade: 'AL 2',
    progressPct: 50,
  },
  {
    id: 'psle-mtl',
    name: 'Mother Tongue',
    focusNote: 'Comprehension, Idioms & Essay Practice',
    targetGrade: 'AL 2',
    progressPct: 30,
  },
];

export const OLEVEL_PRESET_SUBJECTS: SubjectItem[] = [
  {
    id: 'ol-eng',
    name: 'English Language',
    focusNote: 'Summary, Editing & Essay Structure',
    targetGrade: 'A1',
    progressPct: 40,
  },
  {
    id: 'ol-emath',
    name: 'Elementary Math',
    focusNote: 'Vectors, Mensuration & Real-World Qns',
    targetGrade: 'A1',
    progressPct: 50,
  },
  {
    id: 'ol-amath',
    name: 'Additional Math',
    focusNote: 'Calculus, Trig Proofs & Kinematics',
    targetGrade: 'A2',
    progressPct: 30,
  },
  {
    id: 'ol-sci',
    name: 'Physics / Chemistry',
    focusNote: 'Mole Concept, Kinematics & Practical',
    targetGrade: 'A1',
    progressPct: 40,
  },
  {
    id: 'ol-hum',
    name: 'Combined Humanities',
    focusNote: 'SBQ Inference & Structured Essays',
    targetGrade: 'A2',
    progressPct: 20,
  },
  {
    id: 'ol-mtl',
    name: 'Mother Tongue',
    focusNote: 'Oral Reading, Email & Comprehension',
    targetGrade: 'A2',
    progressPct: 40,
  },
];

export const PSLE_SAMPLE_MISTAKES: MistakeEntry[] = [
  {
    subject: 'Math',
    topic: 'Before-After ratio model misread',
    takeaway: 'Underline unchanged quantity before drawing units',
  },
  {
    subject: 'Science',
    topic: 'Heat transfer — missed "conductor" keyword',
    takeaway: 'Link material property directly to faster heat loss',
  },
  {
    subject: 'English',
    topic: 'Synthesis & Transformation tense shift',
    takeaway: 'Check reporting verb tense and pronoun switch',
  },
  {
    subject: '',
    topic: '',
    takeaway: '',
  },
  {
    subject: '',
    topic: '',
    takeaway: '',
  },
  {
    subject: '',
    topic: '',
    takeaway: '',
  },
  {
    subject: '',
    topic: '',
    takeaway: '',
  },
];

export const OLEVEL_SAMPLE_MISTAKES: MistakeEntry[] = [
  {
    subject: 'A-Math',
    topic: 'Integration — forgot +c and chain factor',
    takeaway: 'Differentiate answer quickly to verify coefficients',
  },
  {
    subject: 'Chem',
    topic: 'Salt preparation method selection',
    takeaway: 'Check solubility table first: titration vs precipitation',
  },
  {
    subject: 'Humanities',
    topic: 'SBQ reliability lacked cross-reference',
    takeaway: 'Cite one matching source plus provenance purpose',
  },
  {
    subject: '',
    topic: '',
    takeaway: '',
  },
  {
    subject: '',
    topic: '',
    takeaway: '',
  },
  {
    subject: '',
    topic: '',
    takeaway: '',
  },
  {
    subject: '',
    topic: '',
    takeaway: '',
  },
];

export function cloneSubjects(items: SubjectItem[]): SubjectItem[] {
  return items.map((item) => ({ ...item }));
}

export function cloneMistakes(items: MistakeEntry[]): MistakeEntry[] {
  return items.map((item) => ({ ...item }));
}

export function createTrackPresetPatch(track: ExamTrack): Pick<
  PlannerFormState,
  'examTrack' | 'sheetTitle' | 'targetGoal' | 'examDate' | 'motto' | 'subjects' | 'mistakeEntries'
> {
  if (track === 'o-level') {
    return {
      examTrack: 'o-level',
      sheetTitle: 'O-Level Final Sprint Countdown',
      targetGoal: 'Target: L1R5 8',
      examDate: 'Oct 19, 2026',
      motto: 'Review every mistake until it becomes a guaranteed mark.',
      subjects: cloneSubjects(OLEVEL_PRESET_SUBJECTS),
      mistakeEntries: cloneMistakes(OLEVEL_SAMPLE_MISTAKES),
    };
  }
  return {
    examTrack: 'psle',
    sheetTitle: 'PSLE Final Sprint Countdown',
    targetGoal: 'Target: AL 6',
    examDate: 'Sep 24, 2026',
    motto: 'Steady daily practice beats last-minute cramming.',
    subjects: cloneSubjects(PSLE_PRESET_SUBJECTS),
    mistakeEntries: cloneMistakes(PSLE_SAMPLE_MISTAKES),
  };
}

export const DEFAULT_PLANNER_STATE: PlannerFormState = {
  ...createTrackPresetPatch('psle'),
  studentName: 'Ryan Tan',
  countdownDays: 60,
  daysCompleted: 0,
  highlightMilestones: true,
  mistakeRowCount: 5,
  prefillMistakes: false,
  paperSize: 'letter',
  themeId: 'ink-saver',
};

function clampProgressPct(value: unknown, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return fallback;
  }
  const rounded = Math.round(value / 10) * 10;
  return Math.max(0, Math.min(100, rounded));
}

function sanitizeSubjects(raw: unknown, fallback: SubjectItem[]): SubjectItem[] {
  if (!Array.isArray(raw)) {
    return cloneSubjects(fallback);
  }
  const cleaned: SubjectItem[] = [];
  for (let i = 0; i < raw.length && cleaned.length < MAX_SUBJECTS; i += 1) {
    const item = raw[i];
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      continue;
    }
    const rec = item as Record<string, unknown>;
    const id =
      typeof rec.id === 'string' && rec.id.trim().length > 0
        ? rec.id.slice(0, 32)
        : `subj-${i + 1}`;
    const name =
      typeof rec.name === 'string' ? rec.name.slice(0, 34) : `Subject ${i + 1}`;
    const focusNote =
      typeof rec.focusNote === 'string' ? rec.focusNote.slice(0, 48) : '';
    const targetGrade =
      typeof rec.targetGrade === 'string' ? rec.targetGrade.slice(0, 12) : '';
    const progressPct = clampProgressPct(rec.progressPct, 0);
    cleaned.push({ id, name, focusNote, targetGrade, progressPct });
  }
  return cleaned.length >= MIN_SUBJECTS ? cleaned : cloneSubjects(fallback);
}

function sanitizeMistakeEntries(
  raw: unknown,
  fallback: MistakeEntry[]
): MistakeEntry[] {
  if (!Array.isArray(raw)) {
    return cloneMistakes(fallback);
  }
  const result: MistakeEntry[] = [];
  for (let i = 0; i < 7; i += 1) {
    const item = raw[i];
    const fb = fallback[i] ?? { subject: '', topic: '', takeaway: '' };
    if (item && typeof item === 'object' && !Array.isArray(item)) {
      const rec = item as Record<string, unknown>;
      result.push({
        subject:
          typeof rec.subject === 'string' ? rec.subject.slice(0, 18) : fb.subject,
        topic: typeof rec.topic === 'string' ? rec.topic.slice(0, 56) : fb.topic,
        takeaway:
          typeof rec.takeaway === 'string'
            ? rec.takeaway.slice(0, 64)
            : fb.takeaway,
      });
    } else {
      result.push({ ...fb });
    }
  }
  return result;
}

export function sanitizePlannerState(
  raw: Record<string, unknown>,
  defaults: PlannerFormState
): PlannerFormState {
  const examTrack: ExamTrack =
    raw.examTrack === 'o-level' || raw.examTrack === 'psle'
      ? raw.examTrack
      : defaults.examTrack;

  const countdownDays: CountdownDays =
    raw.countdownDays === 30 ||
    raw.countdownDays === 60 ||
    raw.countdownDays === 90 ||
    raw.countdownDays === 100
      ? raw.countdownDays
      : defaults.countdownDays;

  const rawCompleted =
    typeof raw.daysCompleted === 'number' && Number.isFinite(raw.daysCompleted)
      ? Math.floor(raw.daysCompleted)
      : defaults.daysCompleted;
  const daysCompleted = Math.max(0, Math.min(countdownDays, rawCompleted));

  const mistakeRowCount: MistakeRowCount =
    raw.mistakeRowCount === 4 ||
    raw.mistakeRowCount === 5 ||
    raw.mistakeRowCount === 6 ||
    raw.mistakeRowCount === 7
      ? raw.mistakeRowCount
      : defaults.mistakeRowCount;

  const paperSize: PaperSize =
    raw.paperSize === 'letter' || raw.paperSize === 'a4'
      ? raw.paperSize
      : defaults.paperSize;

  const themeId: ThemeId =
    typeof raw.themeId === 'string' && VALID_THEME_IDS.has(raw.themeId as ThemeId)
      ? (raw.themeId as ThemeId)
      : defaults.themeId;

  return {
    examTrack,
    sheetTitle:
      typeof raw.sheetTitle === 'string'
        ? raw.sheetTitle.slice(0, 64)
        : defaults.sheetTitle,
    studentName:
      typeof raw.studentName === 'string'
        ? raw.studentName.slice(0, 40)
        : defaults.studentName,
    targetGoal:
      typeof raw.targetGoal === 'string'
        ? raw.targetGoal.slice(0, 40)
        : defaults.targetGoal,
    examDate:
      typeof raw.examDate === 'string'
        ? raw.examDate.slice(0, 32)
        : defaults.examDate,
    motto:
      typeof raw.motto === 'string' ? raw.motto.slice(0, 76) : defaults.motto,
    countdownDays,
    daysCompleted,
    highlightMilestones:
      typeof raw.highlightMilestones === 'boolean'
        ? raw.highlightMilestones
        : defaults.highlightMilestones,
    subjects: sanitizeSubjects(raw.subjects, defaults.subjects),
    mistakeRowCount,
    prefillMistakes:
      typeof raw.prefillMistakes === 'boolean'
        ? raw.prefillMistakes
        : defaults.prefillMistakes,
    mistakeEntries: sanitizeMistakeEntries(
      raw.mistakeEntries,
      defaults.mistakeEntries
    ),
    paperSize,
    themeId,
  };
}
