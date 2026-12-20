import type {
  CountdownDays,
  HostTier,
  PaperConfig,
  PlannerFormState,
  ThemeId,
} from '../types/print';
import { THEME_OPTIONS } from '../data/plannerPresets';

interface PlannerVectorPalette {
  pageFill: string;
  headerBgFill: string | null;
  headerTopBarFill: string | null;
  headerTitleFill: string;
  headerSubtitleFill: string;
  headerMetaFill: string;
  headerBadgeBg: string;
  headerBadgeBorder: string;
  headerBadgeNumFill: string;
  headerBadgeLabelFill: string;
  accentFill: string;
  accentTextOnFill: string;
  headingFill: string;
  bodyFill: string;
  mutedFill: string;
  ruleStroke: string;
  gridStroke: string;
  milestoneBg: string;
  milestoneStroke: string;
  milestoneText: string;
  completedBg: string;
  completedSlash: string;
  completedText: string;
  tableHeaderBg: string;
  tableHeaderText: string;
  emptyBlockFill: string;
  titleFont: string;
  bodyFont: string;
  monoFont: string;
}

const PLANNER_PALETTES: Record<ThemeId, PlannerVectorPalette> = {
  'ink-saver': {
    pageFill: '#FFFFFF',
    headerBgFill: null,
    headerTopBarFill: '#111111',
    headerTitleFill: '#111111',
    headerSubtitleFill: '#3F3F46',
    headerMetaFill: '#52525B',
    headerBadgeBg: '#FFFFFF',
    headerBadgeBorder: '#111111',
    headerBadgeNumFill: '#111111',
    headerBadgeLabelFill: '#3F3F46',
    accentFill: '#111111',
    accentTextOnFill: '#FFFFFF',
    headingFill: '#111111',
    bodyFill: '#18181B',
    mutedFill: '#63636B',
    ruleStroke: '#D4D4D8',
    gridStroke: '#A1A1AA',
    milestoneBg: '#F4F4F5',
    milestoneStroke: '#18181B',
    milestoneText: '#111111',
    completedBg: '#F4F4F5',
    completedSlash: '#71717A',
    completedText: '#71717A',
    tableHeaderBg: '#F4F4F5',
    tableHeaderText: '#18181B',
    emptyBlockFill: '#FFFFFF',
    titleFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    monoFont: '"Courier", monospace',
  },
  'academic-navy': {
    pageFill: '#FFFFFF',
    headerBgFill: '#1B365D',
    headerTopBarFill: null,
    headerTitleFill: '#FFFFFF',
    headerSubtitleFill: '#D9E4F2',
    headerMetaFill: '#B8CBE0',
    headerBadgeBg: '#122746',
    headerBadgeBorder: '#4A6E9C',
    headerBadgeNumFill: '#FFFFFF',
    headerBadgeLabelFill: '#C9D9EC',
    accentFill: '#1B365D',
    accentTextOnFill: '#FFFFFF',
    headingFill: '#1B365D',
    bodyFill: '#1E293B',
    mutedFill: '#52667E',
    ruleStroke: '#CBD5E1',
    gridStroke: '#9FB3C8',
    milestoneBg: '#EBF2FA',
    milestoneStroke: '#1B365D',
    milestoneText: '#1B365D',
    completedBg: '#F1F5F9',
    completedSlash: '#64748B',
    completedText: '#64748B',
    tableHeaderBg: '#EEF3F8',
    tableHeaderText: '#1B365D',
    emptyBlockFill: '#FFFFFF',
    titleFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    monoFont: '"Courier", monospace',
  },
  'sage-study': {
    pageFill: '#FBFDFB',
    headerBgFill: '#E8F2EC',
    headerTopBarFill: '#2F5D50',
    headerTitleFill: '#1A3A31',
    headerSubtitleFill: '#3B6055',
    headerMetaFill: '#4C7064',
    headerBadgeBg: '#FFFFFF',
    headerBadgeBorder: '#2F5D50',
    headerBadgeNumFill: '#2F5D50',
    headerBadgeLabelFill: '#3B6055',
    accentFill: '#2F5D50',
    accentTextOnFill: '#FFFFFF',
    headingFill: '#22473D',
    bodyFill: '#1F332C',
    mutedFill: '#58756A',
    ruleStroke: '#CCE0D5',
    gridStroke: '#9EC0B0',
    milestoneBg: '#E2F0E8',
    milestoneStroke: '#2F5D50',
    milestoneText: '#1D3F35',
    completedBg: '#EEF5F1',
    completedSlash: '#688B7D',
    completedText: '#688B7D',
    tableHeaderBg: '#E8F2EC',
    tableHeaderText: '#22473D',
    emptyBlockFill: '#FFFFFF',
    titleFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    monoFont: '"Courier", monospace',
  },
  'warm-terracotta': {
    pageFill: '#FCF8F4',
    headerBgFill: '#F4E7DC',
    headerTopBarFill: '#B85D3B',
    headerTitleFill: '#3B271E',
    headerSubtitleFill: '#6B4C3D',
    headerMetaFill: '#7D5C4C',
    headerBadgeBg: '#FFFFFF',
    headerBadgeBorder: '#B85D3B',
    headerBadgeNumFill: '#B85D3B',
    headerBadgeLabelFill: '#6B4C3D',
    accentFill: '#B85D3B',
    accentTextOnFill: '#FFFFFF',
    headingFill: '#8F4327',
    bodyFill: '#3B271E',
    mutedFill: '#7D5E4F',
    ruleStroke: '#E4D2C3',
    gridStroke: '#C9AE9B',
    milestoneBg: '#F6E5D8',
    milestoneStroke: '#B85D3B',
    milestoneText: '#8F4327',
    completedBg: '#F3EAE3',
    completedSlash: '#9A7B6B',
    completedText: '#9A7B6B',
    tableHeaderBg: '#F4E7DC',
    tableHeaderText: '#7A3820',
    emptyBlockFill: '#FFFFFF',
    titleFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    monoFont: '"Courier", monospace',
  },
};

interface CountdownGridSpec {
  cols: number;
  rows: number;
  gap: number;
  tileH: number;
  fontSize: number;
}

const COUNTDOWN_GRID_SPECS: Record<CountdownDays, CountdownGridSpec> = {
  30: { cols: 10, rows: 3, gap: 4, tileH: 25, fontSize: 10 },
  60: { cols: 12, rows: 5, gap: 3.5, tileH: 21.5, fontSize: 9 },
  90: { cols: 15, rows: 6, gap: 3, tileH: 20.5, fontSize: 8.5 },
  100: { cols: 20, rows: 5, gap: 2.5, tileH: 21.5, fontSize: 8 },
};

const MILESTONE_DAYS = new Set<number>([1, 7, 14, 30]);

function clampText(text: string, maxChars: number): string {
  const cleaned = text.trim();
  if (cleaned.length <= maxChars) {
    return cleaned;
  }
  return `${cleaned.slice(0, maxChars - 1).trimEnd()}…`;
}

export interface StudyPlannerCanvasProps {
  state: PlannerFormState;
  paper: PaperConfig;
  hostTier?: HostTier;
  sheetWidthClass?: string;
  onRegisterSvg: (pageIndex: number, el: SVGSVGElement | null) => void;
}

export function StudyPlannerCanvas({
  state,
  paper,
  hostTier = 'free',
  sheetWidthClass = 'sheet-fit-letter',
  onRegisterSvg,
}: StudyPlannerCanvasProps) {
  const palette = PLANNER_PALETTES[state.themeId];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === state.themeId) ?? THEME_OPTIONS[0];
  const showFreeWatermark = hostTier !== 'pro' && !activeTheme.isPro;

  const { widthPt, heightPt, marginPt } = paper;
  const innerX = marginPt;
  const innerY = marginPt;
  const innerW = widthPt - marginPt * 2;
  const innerH = heightPt - marginPt * 2;
  const centerX = widthPt / 2;

  const aspectClass =
    paper.id === 'a4' ? 'aspect-[595.28/841.89]' : 'aspect-[612/792]';

  // Header geometry
  const hasHeaderBg = palette.headerBgFill !== null;
  const headerH = 88;
  const headerPadX = hasHeaderBg ? 16 : 2;
  const badgeW = 88;
  const badgeH = 60;
  const badgeX = innerX + innerW - headerPadX - badgeW;
  const badgeY = innerY + 14;

  const daysRemaining = Math.max(0, state.countdownDays - state.daysCompleted);
  const trackLabel =
    state.examTrack === 'psle' ? 'PSLE EXAM SPRINT' : 'GCE O-LEVEL SPRINT';
  const kickerText = state.targetGoal.trim()
    ? `${trackLabel}  ·  ${clampText(state.targetGoal.toUpperCase(), 32)}`
    : trackLabel;
  const displayTitle = clampText(
    state.sheetTitle.trim() ||
      (state.examTrack === 'psle'
        ? 'PSLE Final Sprint Countdown'
        : 'O-Level Final Sprint Countdown'),
    40
  );
  const displayMotto = clampText(
    state.motto.trim() || 'Steady daily practice builds calm exam confidence.',
    70
  );

  const metaParts: string[] = [];
  if (state.studentName.trim()) {
    metaParts.push(`Student: ${clampText(state.studentName, 26)}`);
  }
  if (state.examDate.trim()) {
    metaParts.push(`Exam Date: ${clampText(state.examDate, 22)}`);
  }
  const metaLine =
    metaParts.length > 0
      ? metaParts.join('   |   ')
      : 'Student: ______________________   |   Exam Date: ______________';

  // Section 1: Countdown Grid geometry
  const section1Y = innerY + headerH + 16;
  const gridSpec = COUNTDOWN_GRID_SPECS[state.countdownDays];
  const gridY = section1Y + 21;
  const tileW = (innerW - (gridSpec.cols - 1) * gridSpec.gap) / gridSpec.cols;
  const gridH =
    gridSpec.rows * gridSpec.tileH + (gridSpec.rows - 1) * gridSpec.gap;

  // Section 2: Subject Revision Progress geometry
  const section2Y = gridY + gridH + 16;
  const subjStartY = section2Y + 22;
  const isTwoColSubjects = state.subjects.length >= 6;
  const subjRows = isTwoColSubjects
    ? Math.ceil(state.subjects.length / 2)
    : state.subjects.length;
  const subjRowH = isTwoColSubjects
    ? subjRows <= 3
      ? 35
      : 30
    : state.subjects.length <= 4
      ? 27
      : 24;
  const subjSectionH = subjRows * subjRowH;

  // Section 3: Mistake Review Log geometry (adapts cleanly to remaining vertical space)
  const footerY = innerY + innerH - 6;
  const footerRuleY = footerY - 13;
  const section3Y = subjStartY + subjSectionH + 14;
  const tableHeaderY = section3Y + 16;
  const tableHeaderH = 18;
  const rowsStartY = tableHeaderY + tableHeaderH;
  const availableMistakeH = Math.max(
    state.mistakeRowCount * 22,
    footerRuleY - 12 - rowsStartY
  );
  const mistakeRowH = Math.min(38, availableMistakeH / state.mistakeRowCount);
  const totalTableH = tableHeaderH + mistakeRowH * state.mistakeRowCount;

  // Mistake Log columns
  const colSubjectW = Math.round(innerW * 0.16);
  const colTopicW = Math.round(innerW * 0.37);
  const colRedoneW = 46;
  const colTakeawayW = innerW - colSubjectW - colTopicW - colRedoneW;

  const col1X = innerX;
  const col2X = col1X + colSubjectW;
  const col3X = col2X + colTopicW;
  const col4X = col3X + colTakeawayW;

  const footerLeftText = state.examDate.trim()
    ? `Exam Date: ${clampText(state.examDate, 24)}`
    : `${state.examTrack === 'psle' ? 'PSLE' : 'O-Level'} Desk Sprint Sheet`;
  const footerRightText = `${
    state.examTrack === 'psle' ? 'PSLE' : 'O-Level'
  } Revision Sheet · ${paper.shortLabel}`;

  return (
    <div
      className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/8`}
    >
      <svg
        ref={(el) => onRegisterSvg(0, el)}
        xmlns="http://www.w3.org/2000/svg"
        width={widthPt}
        height={heightPt}
        viewBox={`0 0 ${widthPt} ${heightPt}`}
        preserveAspectRatio="xMidYMid meet"
        className="w-full h-auto block"
        role="img"
        aria-label={`${displayTitle} - ${state.countdownDays}-Day Study Countdown Sheet`}
      >
        {/* Full-bleed flat sheet background */}
        <rect x={0} y={0} width={widthPt} height={heightPt} fill={palette.pageFill} />

        {/* HEADER BLOCK */}
        <g>
          {palette.headerBgFill ? (
            <rect
              x={innerX}
              y={innerY}
              width={innerW}
              height={headerH}
              rx={3}
              fill={palette.headerBgFill}
            />
          ) : null}

          {palette.headerTopBarFill ? (
            <rect
              x={innerX}
              y={innerY}
              width={innerW}
              height={2.5}
              fill={palette.headerTopBarFill}
            />
          ) : null}

          {!palette.headerBgFill ? (
            <line
              x1={innerX}
              y1={innerY + headerH}
              x2={innerX + innerW}
              y2={innerY + headerH}
              stroke={palette.ruleStroke}
              strokeWidth={0.75}
            />
          ) : null}

          {/* Left Header Copy */}
          <text
            x={innerX + headerPadX}
            y={innerY + 21}
            fill={palette.headerMetaFill}
            fontFamily={palette.bodyFont}
            fontSize={7.5}
            fontWeight={700}
            letterSpacing={0.8}
            dominantBaseline="alphabetic"
          >
            {kickerText}
          </text>

          <text
            x={innerX + headerPadX}
            y={innerY + 44}
            fill={palette.headerTitleFill}
            fontFamily={palette.titleFont}
            fontSize={19}
            fontWeight={700}
            dominantBaseline="alphabetic"
          >
            {displayTitle}
          </text>

          <text
            x={innerX + headerPadX}
            y={innerY + 60}
            fill={palette.headerSubtitleFill}
            fontFamily={palette.bodyFont}
            fontSize={9}
            fontWeight={400}
            dominantBaseline="alphabetic"
          >
            {displayMotto}
          </text>

          <text
            x={innerX + headerPadX}
            y={innerY + 76}
            fill={palette.headerMetaFill}
            fontFamily={palette.monoFont}
            fontSize={8}
            fontWeight={400}
            dominantBaseline="alphabetic"
          >
            {metaLine}
          </text>

          {/* Right Focal Days Counter Box */}
          <rect
            x={badgeX}
            y={badgeY}
            width={badgeW}
            height={badgeH}
            rx={3}
            fill={palette.headerBadgeBg}
            stroke={palette.headerBadgeBorder}
            strokeWidth={1.1}
          />
          <text
            x={badgeX + badgeW / 2}
            y={badgeY + 34}
            fill={palette.headerBadgeNumFill}
            fontFamily={palette.monoFont}
            fontSize={25}
            fontWeight={700}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            {String(daysRemaining)}
          </text>
          <text
            x={badgeX + badgeW / 2}
            y={badgeY + 49}
            fill={palette.headerBadgeLabelFill}
            fontFamily={palette.bodyFont}
            fontSize={7}
            fontWeight={700}
            letterSpacing={0.8}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            {state.daysCompleted > 0 ? 'DAYS LEFT' : 'DAYS TO GO'}
          </text>
        </g>

        {/* SECTION 1: EXAM COUNTDOWN GRID */}
        <g>
          <text
            x={innerX}
            y={section1Y + 10}
            fill={palette.headingFill}
            fontFamily={palette.bodyFont}
            fontSize={9.5}
            fontWeight={700}
            letterSpacing={0.7}
            dominantBaseline="alphabetic"
          >
            {`EXAM COUNTDOWN (${state.countdownDays} DAYS)`}
          </text>

          <text
            x={innerX + innerW}
            y={section1Y + 10}
            fill={palette.mutedFill}
            fontFamily={palette.bodyFont}
            fontSize={7.5}
            fontWeight={400}
            textAnchor="end"
            dominantBaseline="alphabetic"
          >
            {state.highlightMilestones
              ? 'Cross off each study day · Highlighted: 30 / 14 / 7 / 1 milestones'
              : 'Cross off each completed study day from start to exam day'}
          </text>

          <line
            x1={innerX}
            y1={section1Y + 15}
            x2={innerX + innerW}
            y2={section1Y + 15}
            stroke={palette.ruleStroke}
            strokeWidth={0.75}
          />

          {Array.from({ length: state.countdownDays }, (_, idx) => {
            const col = idx % gridSpec.cols;
            const row = Math.floor(idx / gridSpec.cols);
            const dayNum = state.countdownDays - idx;
            const tx = innerX + col * (tileW + gridSpec.gap);
            const ty = gridY + row * (gridSpec.tileH + gridSpec.gap);

            const isCompleted = idx < state.daysCompleted;
            const isExamDay = dayNum === 1;
            const isMilestone =
              state.highlightMilestones && MILESTONE_DAYS.has(dayNum);

            let rectFill = palette.emptyBlockFill;
            let rectStroke = palette.gridStroke;
            let rectStrokeW = 0.65;
            let textFill = palette.bodyFill;
            let textWeight = 400;

            if (isCompleted) {
              rectFill = palette.completedBg;
              rectStroke = palette.ruleStroke;
              rectStrokeW = 0.6;
              textFill = palette.completedText;
              textWeight = 400;
            } else if (isExamDay && state.highlightMilestones) {
              rectFill = palette.accentFill;
              rectStroke = palette.accentFill;
              rectStrokeW = 1;
              textFill = palette.accentTextOnFill;
              textWeight = 700;
            } else if (isMilestone) {
              rectFill = palette.milestoneBg;
              rectStroke = palette.milestoneStroke;
              rectStrokeW = 1.05;
              textFill = palette.milestoneText;
              textWeight = 700;
            }

            return (
              <g key={dayNum}>
                <rect
                  x={tx}
                  y={ty}
                  width={tileW}
                  height={gridSpec.tileH}
                  rx={2}
                  fill={rectFill}
                  stroke={rectStroke}
                  strokeWidth={rectStrokeW}
                />

                {/* Non-color milestone indicator dot in upper-right corner */}
                {isMilestone && !isExamDay && !isCompleted ? (
                  <circle
                    cx={tx + tileW - 3.5}
                    cy={ty + 3.5}
                    r={1.3}
                    fill={palette.milestoneStroke}
                  />
                ) : null}

                {/* Diagonal cross-off stroke for pre-marked completed days */}
                {isCompleted ? (
                  <line
                    x1={tx + 3}
                    y1={ty + gridSpec.tileH - 3}
                    x2={tx + tileW - 3}
                    y2={ty + 3}
                    stroke={palette.completedSlash}
                    strokeWidth={0.85}
                  />
                ) : null}

                <text
                  x={tx + tileW / 2}
                  y={ty + gridSpec.tileH / 2 + 0.5}
                  fill={textFill}
                  fontFamily={palette.monoFont}
                  fontSize={gridSpec.fontSize}
                  fontWeight={textWeight}
                  textAnchor="middle"
                  dominantBaseline="central"
                >
                  {String(dayNum)}
                </text>
              </g>
            );
          })}
        </g>

        {/* SECTION 2: SUBJECT REVISION PROGRESS */}
        <g>
          <text
            x={innerX}
            y={section2Y + 10}
            fill={palette.headingFill}
            fontFamily={palette.bodyFont}
            fontSize={9.5}
            fontWeight={700}
            letterSpacing={0.7}
            dominantBaseline="alphabetic"
          >
            SUBJECT REVISION PROGRESS
          </text>

          <text
            x={innerX + innerW}
            y={section2Y + 10}
            fill={palette.mutedFill}
            fontFamily={palette.bodyFont}
            fontSize={7.5}
            fontWeight={400}
            textAnchor="end"
            dominantBaseline="alphabetic"
          >
            Shade 1 block per 10% syllabus &amp; past-paper mastery
          </text>

          <line
            x1={innerX}
            y1={section2Y + 15}
            x2={innerX + innerW}
            y2={section2Y + 15}
            stroke={palette.ruleStroke}
            strokeWidth={0.75}
          />

          {isTwoColSubjects
            ? (() => {
                const colGap = 18;
                const colW = (innerW - colGap) / 2;
                const blockGap = 2;
                const blockW = (colW - 9 * blockGap) / 10;
                const blockH = 8.5;

                return state.subjects.map((subject, idx) => {
                  const col = idx % 2;
                  const row = Math.floor(idx / 2);
                  const cellX = innerX + col * (colW + colGap);
                  const cellY = subjStartY + row * subjRowH;
                  const filledBlocks = Math.round(subject.progressPct / 10);

                  const metaRight = [
                    subject.targetGrade.trim()
                      ? clampText(subject.targetGrade, 8)
                      : '',
                    subject.progressPct > 0 ? `${subject.progressPct}%` : '__%',
                  ]
                    .filter(Boolean)
                    .join(' · ');

                  return (
                    <g key={subject.id}>
                      <text
                        x={cellX}
                        y={cellY + 8.5}
                        fill={palette.bodyFill}
                        fontFamily={palette.bodyFont}
                        fontSize={8.8}
                        fontWeight={700}
                        dominantBaseline="alphabetic"
                      >
                        {clampText(subject.name || `Subject ${idx + 1}`, 22)}
                      </text>

                      <text
                        x={cellX + colW}
                        y={cellY + 8.5}
                        fill={palette.mutedFill}
                        fontFamily={palette.monoFont}
                        fontSize={7.5}
                        fontWeight={700}
                        textAnchor="end"
                        dominantBaseline="alphabetic"
                      >
                        {metaRight}
                      </text>

                      {Array.from({ length: 10 }, (_, b) => {
                        const bx = cellX + b * (blockW + blockGap);
                        const filled = b < filledBlocks;
                        return (
                          <rect
                            key={b}
                            x={bx}
                            y={cellY + 12.5}
                            width={blockW}
                            height={blockH}
                            rx={1.2}
                            fill={filled ? palette.accentFill : palette.emptyBlockFill}
                            stroke={filled ? palette.accentFill : palette.gridStroke}
                            strokeWidth={0.7}
                          />
                        );
                      })}

                      {subjRows <= 3 && subject.focusNote.trim() ? (
                        <text
                          x={cellX}
                          y={cellY + 29}
                          fill={palette.mutedFill}
                          fontFamily={palette.bodyFont}
                          fontSize={7}
                          fontWeight={400}
                          dominantBaseline="alphabetic"
                        >
                          {clampText(subject.focusNote, 40)}
                        </text>
                      ) : null}
                    </g>
                  );
                });
              })()
            : (() => {
                const leftColW = Math.round(innerW * 0.37);
                const pctColW = 42;
                const barX = innerX + leftColW + 10;
                const barW = innerW - leftColW - 10 - pctColW;
                const blockGap = 2.5;
                const blockW = (barW - 9 * blockGap) / 10;
                const blockH = 11;

                return state.subjects.map((subject, idx) => {
                  const rowY = subjStartY + idx * subjRowH;
                  const filledBlocks = Math.round(subject.progressPct / 10);
                  const nameLabel = subject.targetGrade.trim()
                    ? `${clampText(subject.name || `Subject ${idx + 1}`, 21)} · ${clampText(subject.targetGrade, 7)}`
                    : clampText(subject.name || `Subject ${idx + 1}`, 28);

                  return (
                    <g key={subject.id}>
                      <text
                        x={innerX}
                        y={rowY + 10}
                        fill={palette.bodyFill}
                        fontFamily={palette.bodyFont}
                        fontSize={9.2}
                        fontWeight={700}
                        dominantBaseline="alphabetic"
                      >
                        {nameLabel}
                      </text>

                      {subject.focusNote.trim() ? (
                        <text
                          x={innerX}
                          y={rowY + 20}
                          fill={palette.mutedFill}
                          fontFamily={palette.bodyFont}
                          fontSize={7.4}
                          fontWeight={400}
                          dominantBaseline="alphabetic"
                        >
                          {clampText(subject.focusNote, 36)}
                        </text>
                      ) : null}

                      {Array.from({ length: 10 }, (_, b) => {
                        const bx = barX + b * (blockW + blockGap);
                        const filled = b < filledBlocks;
                        return (
                          <rect
                            key={b}
                            x={bx}
                            y={rowY + 5.5}
                            width={blockW}
                            height={blockH}
                            rx={1.5}
                            fill={filled ? palette.accentFill : palette.emptyBlockFill}
                            stroke={filled ? palette.accentFill : palette.gridStroke}
                            strokeWidth={0.75}
                          />
                        );
                      })}

                      <text
                        x={innerX + innerW}
                        y={rowY + 13.5}
                        fill={
                          subject.progressPct > 0
                            ? palette.headingFill
                            : palette.mutedFill
                        }
                        fontFamily={palette.monoFont}
                        fontSize={8.5}
                        fontWeight={700}
                        textAnchor="end"
                        dominantBaseline="alphabetic"
                      >
                        {subject.progressPct > 0 ? `${subject.progressPct}%` : '___%'}
                      </text>
                    </g>
                  );
                });
              })()}
        </g>

        {/* SECTION 3: MISTAKE REVIEW & WEAK-TOPIC LOG */}
        <g>
          <text
            x={innerX}
            y={section3Y + 10}
            fill={palette.headingFill}
            fontFamily={palette.bodyFont}
            fontSize={9.5}
            fontWeight={700}
            letterSpacing={0.7}
            dominantBaseline="alphabetic"
          >
            MISTAKE REVIEW &amp; WEAK-TOPIC LOG
          </text>

          <text
            x={innerX + innerW}
            y={section3Y + 10}
            fill={palette.mutedFill}
            fontFamily={palette.bodyFont}
            fontSize={7.5}
            fontWeight={400}
            textAnchor="end"
            dominantBaseline="alphabetic"
          >
            Record recurring paper errors &amp; tick once redone accurately
          </text>

          {/* Table Header Band */}
          <rect
            x={innerX}
            y={tableHeaderY}
            width={innerW}
            height={tableHeaderH}
            fill={palette.tableHeaderBg}
          />
          <line
            x1={innerX}
            y1={tableHeaderY}
            x2={innerX + innerW}
            y2={tableHeaderY}
            stroke={palette.gridStroke}
            strokeWidth={0.75}
          />
          <line
            x1={innerX}
            y1={tableHeaderY + tableHeaderH}
            x2={innerX + innerW}
            y2={tableHeaderY + tableHeaderH}
            stroke={palette.gridStroke}
            strokeWidth={0.75}
          />

          <text
            x={col1X + 6}
            y={tableHeaderY + 12}
            fill={palette.tableHeaderText}
            fontFamily={palette.bodyFont}
            fontSize={7.2}
            fontWeight={700}
            letterSpacing={0.6}
            dominantBaseline="alphabetic"
          >
            SUBJECT
          </text>
          <text
            x={col2X + 6}
            y={tableHeaderY + 12}
            fill={palette.tableHeaderText}
            fontFamily={palette.bodyFont}
            fontSize={7.2}
            fontWeight={700}
            letterSpacing={0.6}
            dominantBaseline="alphabetic"
          >
            TOPIC / MISTAKE TRIGGER
          </text>
          <text
            x={col3X + 6}
            y={tableHeaderY + 12}
            fill={palette.tableHeaderText}
            fontFamily={palette.bodyFont}
            fontSize={7.2}
            fontWeight={700}
            letterSpacing={0.6}
            dominantBaseline="alphabetic"
          >
            KEY TAKEAWAY / FIX
          </text>
          <text
            x={col4X + colRedoneW / 2}
            y={tableHeaderY + 12}
            fill={palette.tableHeaderText}
            fontFamily={palette.bodyFont}
            fontSize={7.2}
            fontWeight={700}
            letterSpacing={0.6}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            REDONE
          </text>

          {/* Subtle Vertical Column Dividers */}
          {[col2X, col3X, col4X].map((vx) => (
            <line
              key={vx}
              x1={vx}
              y1={tableHeaderY}
              x2={vx}
              y2={tableHeaderY + totalTableH}
              stroke={palette.ruleStroke}
              strokeWidth={0.6}
            />
          ))}

          {/* Table Rows */}
          {Array.from({ length: state.mistakeRowCount }, (_, rIdx) => {
            const ry = rowsStartY + rIdx * mistakeRowH;
            const rowMidY = ry + mistakeRowH / 2;
            const entry = state.prefillMistakes
              ? state.mistakeEntries[rIdx]
              : undefined;
            const boxSize = 10.5;

            return (
              <g key={rIdx}>
                <line
                  x1={innerX}
                  y1={ry + mistakeRowH}
                  x2={innerX + innerW}
                  y2={ry + mistakeRowH}
                  stroke={palette.ruleStroke}
                  strokeWidth={0.65}
                />

                {entry && entry.subject.trim() ? (
                  <text
                    x={col1X + 6}
                    y={rowMidY + 0.5}
                    fill={palette.headingFill}
                    fontFamily={palette.bodyFont}
                    fontSize={8.2}
                    fontWeight={700}
                    dominantBaseline="central"
                  >
                    {clampText(entry.subject, 12)}
                  </text>
                ) : null}

                {entry && entry.topic.trim() ? (
                  <text
                    x={col2X + 6}
                    y={rowMidY + 0.5}
                    fill={palette.bodyFill}
                    fontFamily={palette.bodyFont}
                    fontSize={8}
                    fontWeight={400}
                    dominantBaseline="central"
                  >
                    {clampText(entry.topic, 38)}
                  </text>
                ) : null}

                {entry && entry.takeaway.trim() ? (
                  <text
                    x={col3X + 6}
                    y={rowMidY + 0.5}
                    fill={palette.mutedFill}
                    fontFamily={palette.bodyFont}
                    fontSize={8}
                    fontWeight={400}
                    dominantBaseline="central"
                  >
                    {clampText(entry.takeaway, 40)}
                  </text>
                ) : null}

                {/* Spaced-Repetition Redone Checkbox */}
                <rect
                  x={col4X + (colRedoneW - boxSize) / 2}
                  y={rowMidY - boxSize / 2}
                  width={boxSize}
                  height={boxSize}
                  rx={1.5}
                  fill={palette.emptyBlockFill}
                  stroke={palette.gridStroke}
                  strokeWidth={0.85}
                />
              </g>
            );
          })}
        </g>

        {/* FOOTER METADATA & CONDITIONAL FREE WATERMARK */}
        <g>
          <line
            x1={innerX}
            y1={footerRuleY}
            x2={innerX + innerW}
            y2={footerRuleY}
            stroke={palette.ruleStroke}
            strokeWidth={0.6}
          />

          <text
            x={innerX}
            y={footerY}
            fill={palette.mutedFill}
            fontFamily={palette.monoFont}
            fontSize={7.5}
            fontWeight={400}
            dominantBaseline="alphabetic"
          >
            {footerLeftText}
          </text>

          {showFreeWatermark ? (
            <text
              x={centerX}
              y={footerY}
              fill="#999999"
              fontFamily={palette.bodyFont}
              fontSize={7.8}
              fontWeight={400}
              letterSpacing={0.4}
              textAnchor="middle"
              dominantBaseline="alphabetic"
            >
              PrintReadyTool.com
            </text>
          ) : null}

          <text
            x={innerX + innerW}
            y={footerY}
            fill={palette.headingFill}
            fontFamily={palette.monoFont}
            fontSize={7.5}
            fontWeight={700}
            textAnchor="end"
            dominantBaseline="alphabetic"
          >
            {footerRightText}
          </text>
        </g>
      </svg>
    </div>
  );
}
