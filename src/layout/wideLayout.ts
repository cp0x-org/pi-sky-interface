// Sticky elements sit below the pi-ui shell header (56-64px tall by breakpoint): its tallest height plus the 32px gap.
export const STICKY_TOP = 64 + 32;

export const WIDE_STEPS = [
  {
    minWidth: 1280,
    page: 1200,
    padX: 24,
    padTop: 24,
    rail: 0,
    railGap: 0,
    action: 512,
    summary: 376,
    expertAction: 516,
    expertSummary: 404,
    cardGap: 24,
    stakeSummary: 340,
    stakeGap: 28,
    rewardsGap: 24
  },
  {
    minWidth: 1680,
    page: 1300,
    padX: 40,
    padTop: 40,
    rail: 216,
    railGap: 44,
    action: 520,
    summary: 388,
    expertAction: 520,
    expertSummary: 408,
    cardGap: 28,
    stakeSummary: 356,
    stakeGap: 32,
    rewardsGap: 24
  },
  {
    minWidth: 2200,
    page: 1364,
    padX: 48,
    padTop: 64,
    rail: 228,
    railGap: 56,
    action: 524,
    summary: 392,
    expertAction: 524,
    expertSummary: 412,
    cardGap: 32,
    stakeSummary: 364,
    stakeGap: 36,
    rewardsGap: 24
  },
  {
    minWidth: 2900,
    page: 1400,
    padX: 64,
    padTop: 84,
    rail: 236,
    railGap: 64,
    action: 528,
    summary: 396,
    expertAction: 528,
    expertSummary: 416,
    cardGap: 36,
    stakeSummary: 368,
    stakeGap: 40,
    rewardsGap: 28
  }
] as const;

export const VALUE_CARD_PAD_RIGHT = 32;
