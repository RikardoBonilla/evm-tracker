/** Spacing, sizes and type scale. Components use these instead of raw numbers. */
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
} as const;

export const radius = {
  sm: 6,
  md: 10,
  pill: 999,
} as const;

export const fontSize = {
  /** Values above the chart bars: small, so three of them fit side by side. */
  tiny: 10,
  caption: 12,
  body: 14,
  label: 16,
  title: 20,
  headline: 28,
} as const;

export const fontWeight = {
  regular: '400',
  semibold: '600',
  bold: '700',
} as const;

export const sizes = {
  borderWidth: 1,
  statusBorderWidth: 4,
  /** Content stops growing past this width on large screens (Expo web). */
  maxContentWidth: 1100,
  modalMaxWidth: 480,
  chartHeight: 180,
  chartBarWidth: 18,
  /** Each bar sits in a slot wide enough for its value label, e.g. "40,952.38". */
  chartBarSlotWidth: 52,
  /** Space kept above the tallest bar for its value label. */
  chartLabelHeight: 16,
  tableColumnWidth: 96,
  tableNameColumnWidth: 140,
  /** Fixed, so the pinned name column and the scrolling columns stay aligned row by row. */
  tableRowHeight: 52,
  legendSwatch: 12,
  /** Tiles sit two per row on a phone and wrap to more per row on wider screens. */
  metricTileMinWidth: 150,
} as const;
