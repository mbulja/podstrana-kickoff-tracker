export interface LinkableSlot {
  slot_id: number;
  round_number: number;
  position: number;
  links_to_slot_id?: number | null;
}

export interface LinkableMatch<TSlot extends LinkableSlot = LinkableSlot> {
  cell_number: number;
  slot_a: TSlot;
  slot_b: TSlot | null;
}

export interface PrelimDisplayOrder<TMatch> {
  /** Prelim-round matches, in display order: linked ones first (matching mainOrder), then unlinked. */
  prelimOrder: TMatch[];
  /** Main-bracket-round matches, in display order: link targets first, then pure direct-entry cells. A cell appears once even if two different prelim cells link into it (two prelim winners meeting). */
  mainOrder: TMatch[];
  linkedCount: number;
  /** Row-height-unit Y-center of every prelim row (uniform, i + 0.5). */
  prelimRowCenters: number[];
  /** Row-height-unit Y-center of every row in mainOrder — a two-prelim-merge cell sits centered between its two source rows, so this is NOT uniform. */
  mainRowCenters: number[];
  /** Row-height-unit SPAN of every row in mainOrder: 1 normally, 2 when two prelim winners meet there (so it visually occupies the space of both source rows). */
  mainRowSpans: number[];
  /**
   * mainOrder has been reordered for display, but the backend still advances
   * winners by actual position (ceil(position/2) pairs into the next round) —
   * these are the TRUE pairs, as (renderIndex, renderIndex) into mainOrder, in
   * the next round's position order. Used by propagateRoundLayouts to derive
   * later rounds' row spans/centers from round-1-main's (possibly irregular) ones.
   */
  mainPairIndices: [number, number][];
}

function findBySlotId<TMatch extends LinkableMatch>(matches: TMatch[], slotId: number): TMatch | undefined {
  return matches.find(m => m.slot_a.slot_id === slotId || m.slot_b?.slot_id === slotId);
}

/**
 * Reorders a (prelim round, main-bracket round) pair so that admin-linked cells
 * line up with each other in display order, and computes each row's vertical
 * position in row-height units — which prelim cell feeds which main-bracket
 * cell (and which of its two slots) is an explicit admin choice (see
 * linkPrelimCell), not implied by row index.
 *
 * A main-bracket cell can be linked from TWO different prelim cells at once
 * (one per slot) when two prelim winners are meant to meet each other
 * directly, with nobody waiting — that cell is de-duplicated to a single row
 * that spans 2 row-height units, centered between its two source rows
 * (matching the standard bracket merge convention), instead of sitting level
 * with just one of them.
 */
export function computePrelimDisplayOrder<TMatch extends LinkableMatch>(
  prelimMatches: TMatch[],
  mainMatches: TMatch[]
): PrelimDisplayOrder<TMatch> {
  const linkedPairs: { prelimMatch: TMatch; targetMatch: TMatch }[] = [];

  for (const prelimMatch of prelimMatches) {
    const targetSlotId = prelimMatch.slot_a.links_to_slot_id;
    if (!targetSlotId) continue;
    const targetMatch = findBySlotId(mainMatches, targetSlotId);
    if (targetMatch) linkedPairs.push({ prelimMatch, targetMatch });
  }

  const linkedPrelimSlotIds = new Set(linkedPairs.map(p => p.prelimMatch.slot_a.slot_id));

  // Count how many prelim links each main-bracket cell receives (1 normally, 2 for
  // a two-prelim-merge cell where two prelim winners meet each other directly).
  const sourceCountByCellNumber = new Map<number, number>();
  for (const pair of linkedPairs) {
    const cn = pair.targetMatch.cell_number;
    sourceCountByCellNumber.set(cn, (sourceCountByCellNumber.get(cn) ?? 0) + 1);
  }

  // Sort ALL main-bracket cells by their round-2 position so that natural
  // next-round pairs (e.g. positions 11 and 12 → same osmina group) are always
  // ADJACENT in render order.  Placing linked cells first and direct cells last
  // broke adjacency whenever a newly-added prelim happened to target a cell at a
  // position far from its cascade partner, causing osmina finala spans to cover
  // 4 cells instead of 2.
  const mainOrder = [...mainMatches].sort((a, b) => a.slot_a.position - b.slot_a.position);
  const mainRowSpans = mainOrder.map(m => sourceCountByCellNumber.get(m.cell_number) ?? 1);

  // Cumulative layout: each row's center sits halfway through its own span,
  // right after all preceding rows' spans — a 2-span row therefore centers
  // exactly between where its two 1-unit source rows would be.
  let cumulative = 0;
  const mainRowCenters: number[] = [];
  for (let i = 0; i < mainOrder.length; i++) {
    const span = mainRowSpans[i];
    mainRowCenters.push(cumulative + span / 2);
    cumulative += span;
  }

  // Build prelim column order to match main column: for each main-bracket cell
  // (in position order), place its linked prelim(s) at the corresponding visual
  // row.  Direct cells have no prelim at their row — the prelim column ends up
  // shorter than the main column by the number of direct-entry cells, which is
  // the expected look (direct team has no prelim bracket on its left).
  const prelimsByTargetCell = new Map<number, TMatch[]>();
  for (const pair of linkedPairs) {
    const cn = pair.targetMatch.cell_number;
    if (!prelimsByTargetCell.has(cn)) prelimsByTargetCell.set(cn, []);
    prelimsByTargetCell.get(cn)!.push(pair.prelimMatch);
  }

  const prelimOrder: TMatch[] = [];
  for (const mainCell of mainOrder) {
    const prelims = prelimsByTargetCell.get(mainCell.cell_number);
    if (prelims) {
      // For two-prelim merge cells, sort the two prelims by prelim position for
      // a stable ordering.
      prelims.sort((a, b) => a.slot_a.position - b.slot_a.position);
      prelimOrder.push(...prelims);
    }
  }
  // Unlinked prelims (none in a fully-linked bracket) go at the bottom.
  for (const m of prelimMatches) {
    if (!linkedPrelimSlotIds.has(m.slot_a.slot_id)) prelimOrder.push(m);
  }

  // Each prelim cell should sit at the SAME vertical center as its target
  // main-bracket cell (in row-height units from the top of the column).  For
  // a two-prelim-merge main cell (span=2), split its two prelims at ±0.5 from
  // the merged center so each occupies one of the two source rows.
  // Unlinked prelims (none in a fully-linked bracket) stack below.
  const mainCenterByCell = new Map<number, number>(
    mainOrder.map((m, i) => [m.cell_number, mainRowCenters[i]])
  );
  const prelimRowCenters: number[] = [];
  for (const mainCell of mainOrder) {
    const prelims = prelimsByTargetCell.get(mainCell.cell_number);
    if (!prelims) continue;
    const c = mainCenterByCell.get(mainCell.cell_number)!;
    if (prelims.length === 1) {
      prelimRowCenters.push(c);
    } else {
      // two-prelim merge: main span=2, center between rows — split them
      prelimRowCenters.push(c - 0.5);
      prelimRowCenters.push(c + 0.5);
    }
  }
  const mainPairIndices = computeStandardPairIndices(mainOrder);

  return {
    prelimOrder,
    mainOrder,
    linkedCount: linkedPairs.length,
    prelimRowCenters,
    mainRowCenters,
    mainRowSpans,
    mainPairIndices,
  };
}

/**
 * Groups cells (in their CURRENT render order) by the same pairing the backend
 * uses to advance winners (ceil(position/2)) — needed once a round's cells no
 * longer sit in position order (e.g. reordered for prelim-link display), since
 * "next round's cell k merges render-adjacent rows 2k/2k+1" stops holding.
 * Returns one [renderIndexA, renderIndexB] pair per next-round cell, ordered
 * by the next round's position (i.e. by ascending ceil(position/2)).
 */
export function computeStandardPairIndices<TMatch extends LinkableMatch>(matches: TMatch[]): [number, number][] {
  const byGroup = new Map<number, number[]>();
  matches.forEach((m, idx) => {
    const groupKey = Math.ceil(m.slot_a.position / 2);
    if (!byGroup.has(groupKey)) byGroup.set(groupKey, []);
    byGroup.get(groupKey)!.push(idx);
  });
  return [...byGroup.keys()]
    .sort((a, b) => a - b)
    .map(key => {
      const idxs = byGroup.get(key)!.sort((a, b) => a - b);
      return [idxs[0], idxs[1]] as [number, number];
    });
}

/** Finds the prelim match (if any) whose winner is linked into the given slot (slot A or slot B of a main-bracket cell). */
export function findLinkingPrelimMatch<TMatch extends LinkableMatch>(
  prelimMatches: TMatch[],
  targetSlotId: number
): TMatch | undefined {
  return prelimMatches.find(m => m.slot_a.links_to_slot_id === targetSlotId);
}

export interface ConnectorLink {
  sourceSlotId: number;
  targetSlotId: number;
  /** round_number the source slot belongs to — for the caller to pick a per-round accent color. */
  fromRoundNumber: number;
}

/**
 * Computes every individual connector line needed across the whole bracket,
 * as (sourceSlotId -> targetSlotId) pairs — keyed by slot_id rather than
 * render position, so the caller can resolve each endpoint by MEASURING the
 * actual rendered card (getBoundingClientRect) instead of computing where it
 * "should" be. This guarantees lines hit the real card regardless of any
 * subtlety in row-height/centering CSS math.
 *
 * `rounds` should be in DISPLAY order (post `computePrelimDisplayOrder`
 * reordering) — display order doesn't matter for this function (it reads
 * only `position`/`links_to_slot_id`, which are display-order-independent),
 * but the caller already has that array handy.
 */
export function computeBracketConnections<TMatch extends LinkableMatch>(
  rounds: { round_number: number; matches: TMatch[] }[],
  firstRoundIsExtra: boolean
): ConnectorLink[] {
  const links: ConnectorLink[] = [];

  for (let i = 0; i < rounds.length - 1; i++) {
    const fromRound = rounds[i];
    const toRound = rounds[i + 1];
    const isExpansion = firstRoundIsExtra && fromRound.round_number === 1;

    if (isExpansion) {
      // Preliminary -> main bracket: explicit admin-configured link per cell.
      for (const m of fromRound.matches) {
        const targetSlotId = m.slot_a.links_to_slot_id;
        if (targetSlotId) links.push({ sourceSlotId: m.slot_a.slot_id, targetSlotId, fromRoundNumber: fromRound.round_number });
      }
    } else {
      // Standard merge: backend pairs cells by ceil(position/2).
      const targetByGroup = new Map<number, TMatch>();
      for (const m of toRound.matches) targetByGroup.set(m.slot_a.position, m);
      for (const m of fromRound.matches) {
        const target = targetByGroup.get(Math.ceil(m.slot_a.position / 2));
        if (target) links.push({ sourceSlotId: m.slot_a.slot_id, targetSlotId: target.slot_a.slot_id, fromRoundNumber: fromRound.round_number });
      }
    }
  }

  return links;
}

export interface RoundLayout {
  /** Row-height-unit span of each cell in this round (1 normally, >1 once a two-prelim-merge cell anywhere below it makes this branch of the tree taller). */
  spans: number[];
  /** Row-height-unit Y-center of each cell in this round. */
  centers: number[];
}

/**
 * Propagates round-1-main's (possibly irregular) spans/centers forward
 * through every later round, using the SAME pairing the backend uses to
 * advance winners. A two-prelim-merge cell in round 1 is taller than its
 * siblings — every ancestor merge above it must inherit that extra height
 * (and stay centered between its actual children), all the way to the final,
 * otherwise later rounds render at a uniform height that no longer matches
 * where their true source rows ended up, and connector lines miss.
 *
 * roundMatchCounts = matches.length for round-1-main and every round after it,
 * in order (e.g. [16, 8, 4, 2, 1]). mainPairIndices applies ONLY to the first
 * propagation step (round-1-main -> the round right after it), since
 * round-1-main is the only one of these whose render order was reordered for
 * prelim-link display — every later round already sits in natural position
 * order, so plain consecutive pairing is correct for the rest.
 */
export function propagateRoundLayouts(
  mainRowSpans: number[],
  mainRowCenters: number[],
  roundMatchCounts: number[],
  mainPairIndices: [number, number][]
): RoundLayout[] {
  const layouts: RoundLayout[] = [{ spans: mainRowSpans, centers: mainRowCenters }];
  for (let r = 1; r < roundMatchCounts.length; r++) {
    const prev = layouts[r - 1];
    const count = roundMatchCounts[r];
    const spans: number[] = [];
    const centers: number[] = [];
    for (let i = 0; i < count; i++) {
      const [a, b] = r === 1 ? mainPairIndices[i] : [2 * i, 2 * i + 1];
      spans.push(prev.spans[a] + prev.spans[b]);
      centers.push((prev.centers[a] + prev.centers[b]) / 2);
    }
    layouts.push({ spans, centers });
  }
  return layouts;
}
