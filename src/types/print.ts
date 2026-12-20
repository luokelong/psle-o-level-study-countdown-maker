export type PaperSize = 'letter' | 'a4';

export interface PaperConfig {
  id: PaperSize;
  shortLabel: string;
  label: string;
  widthPt: number;
  heightPt: number;
  marginPt: number;
}

export type ThemeId =
  | 'ink-saver'
  | 'academic-navy'
  | 'sage-study'
  | 'warm-terracotta';

export interface ThemeOption {
  id: ThemeId;
  name: string;
  description: string;
  isPro: boolean;
  swatchClasses: [string, string, string];
}

export type ExamTrack = 'psle' | 'o-level';

export type CountdownDays = 30 | 60 | 90 | 100;

export type MistakeRowCount = 4 | 5 | 6 | 7;

export interface SubjectItem {
  id: string;
  name: string;
  focusNote: string;
  targetGrade: string;
  progressPct: number;
}

export interface MistakeEntry {
  subject: string;
  topic: string;
  takeaway: string;
}

export interface PlannerFormState extends Record<string, unknown> {
  examTrack: ExamTrack;
  sheetTitle: string;
  studentName: string;
  targetGoal: string;
  examDate: string;
  motto: string;
  countdownDays: CountdownDays;
  daysCompleted: number;
  highlightMilestones: boolean;
  subjects: SubjectItem[];
  mistakeRowCount: MistakeRowCount;
  prefillMistakes: boolean;
  mistakeEntries: MistakeEntry[];
  paperSize: PaperSize;
  themeId: ThemeId;
}

export type HostTier = 'free' | 'pro';

export interface HostContext {
  tier: HostTier;
  remainingQuota: number;
}

export interface ExportMeta {
  pageSize: PaperSize;
  widthPt: number;
  heightPt: number;
  filename: string;
  isProTheme: boolean;
  requestId?: string;
}

export interface ExportPayload extends ExportMeta {
  requestId: string;
  svgs: string[];
}

export type ExportMode = 'ios' | 'android' | 'iframe' | 'standalone';

export interface ExportResult {
  mode: ExportMode;
  requestId: string;
  pageCount: number;
  totalBytes: number;
  payload: ExportPayload;
}

export type ExportCompleteStatus = 'success' | 'error' | 'cancelled';

export interface ExportCompleteEvent {
  requestId?: string;
  status: ExportCompleteStatus;
  message?: string;
}

export interface ToastNotice {
  id: number;
  title: string;
  detail: string;
  tone: 'success' | 'info' | 'error';
}
