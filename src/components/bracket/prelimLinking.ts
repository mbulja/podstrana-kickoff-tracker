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
  prelimOrder: TMatch[];
  mainOrder: TMatch[];
  linkedCount: number;
  prelimRowCenters: number[];
  mainRowCenters: number[];
  mainRowSpans: number[];
  mainPairIndices: [number, number][];
}

function findBySlotId<TMatch extends LinkableMatch>(matches: TMatch[], slotId: number): TMatch | undefined {
  return matches.find(m => m.slot_a.slot_id === slotId || m.slot_b?.slot_id === slotId);
}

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

  // Sort by prelim position so that prelim[i] aligns with mainOrder[i] in the
  // flex column (same visual row).  The target cell's bracket position is
  // preserved — a newly-added prelim at the highest position (e.g. 15) ends up
  // last in both lists so its target stays at the same render index as before.
  linkedPairs.sort((a, b) => a.prelimMatch.slot_a.position - b.prelimMatch.slot_a.position);

  const linkedPrelimSlotIds = new Set(linkedPairs.map(p => p.prelimMatch.slot_a.slot_id));

  const dedupedTargets: TMatch[] = [];
  const sourceCountByCellNumber = new Map<number, number>();
  for (const pair of linkedPairs) {
    const cn = pair.targetMatch.cell_number;
    if (!sourceCountByCellNumber.has(cn)) {
      sourceCountByCellNumber.set(cn, 0);
      dedupedTargets.push(pair.targetMatch);
    }
    sourceCountByCellNumber.set(cn, sourceCountByCellNumber.get(cn)! + 1);
  }

  const pureDirect = mainMatches.filter(m => !sourceCountByCellNumber.has(m.cell_number));
  // Linked cells first (each aligned row-for-row with its prelim), direct cells
  // last.  This keeps prelim[i] ↔ mainOrder[i] for i < linkedCount so the two
  // columns stay at the same height with uniform flex spacing.
  const mainOrder = [...dedupedTargets, ...pureDirect];
  const mainRowSpans = mainOrder.map(m => sourceCountByCellNumber.get(m.cell_number) ?? 1);

  let cumulative = 0;
  const mainRowCenters: number[] = [];
  for (let i = 0; i < mainOrder.length; i++) {
    const span = mainRowSpans[i];
    mainRowCenters.push(cumulative + span / 2);
    cumulative += span;
  }

  const prelimOrder = [
    ...linkedPairs.map(p => p.prelimMatch),
    ...prelimMatches.filter(m => !linkedPrelimSlotIds.has(m.slot_a.slot_id)),
  ];
  // prelimRowCenters[i] = mainRowCenters[i] so prelim[i] visually aligns with
  // mainOrder[i] (its linked target).  For a two-prelim merge cell the two
  // prelims sit at the merged center ±0.5.
  // For each prelim, look up its TARGET cell's Y-center in the main column
  // directly (not by index assumption).  This correctly positions a newly-added
  // prelim that sits at the end of prelimOrder but whose target sits earlier in
  // mainOrder (e.g. before pureDirect cells).
  const mainCenterByCell = new Map<number, number>(
    mainOrder.map((m, i) => [m.cell_number, mainRowCenters[i]])
  );
  const _prelimSeenPerCell = new Map<number, number>();
  let _unlinkedSeq = linkedPairs.length; // unlinked prelims stack after all linked ones
  const prelimRowCenters = prelimOrder.map((prelim, i) => {
    const targetSlotId = prelim.slot_a.links_to_slot_id;
    if (!targetSlotId) {
      // Unlinked prelim: place at a sequential natural position so it remains
      // visible and the admin can still see and interact with it.
      return _unlinkedSeq++ + 0.5;
    }
    const target = findBySlotId(mainMatches, targetSlotId);
    if (!target) return i + 0.5; // fallback: natural order
    const cn = target.cell_number;
    const c = mainCenterByCell.get(cn) ?? i + 0.5;
    const total = sourceCountByCellNumber.get(cn) ?? 1;
    const seen = _prelimSeenPerCell.get(cn) ?? 0;
    _prelimSeenPerCell.set(cn, seen + 1);
    // Single-link: center aligns with target. Two-prelim merge: split ±0.5.
    return total === 1 ? c : seen === 0 ? c - 0.5 : c + 0.5;
  });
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

export function findLinkingPrelimMatch<TMatch extends LinkableMatch>(
  prelimMatches: TMatch[],
  targetSlotId: number
): TMatch | undefined {
  return prelimMatches.find(m => m.slot_a.links_to_slot_id === targetSlotId);
}

export interface ConnectorLink {
  sourceSlotId: number;
  targetSlotId: number;
  fromRoundNumber: number;
}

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
      for (const m of fromRound.matches) {
        const targetSlotId = m.slot_a.links_to_slot_id;
        if (targetSlotId) links.push({ sourceSlotId: m.slot_a.slot_id, targetSlotId, fromRoundNumber: fromRound.round_number });
      }
    } else {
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
  spans: number[];
  centers: number[];
}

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
      // Use geometric span: from the top of cell A to the bottom of cell B.
      // For adjacent cells this equals spans[a]+spans[b] as before, but for
      // non-adjacent pairs (e.g. a seeded team far from its cascade partner)
      // the bracket line must cover the full range between them.
      const top    = prev.centers[a] - prev.spans[a] / 2;
      const bottom = prev.centers[b] + prev.spans[b] / 2;
      spans.push(bottom - top);
      centers.push((prev.centers[a] + prev.centers[b]) / 2);
    }
    layouts.push({ spans, centers });
  }
  return layouts;
}
