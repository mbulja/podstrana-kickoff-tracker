export interface LinkableSlot {
  slot_id: number;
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
  /** For each row in prelimOrder (only the first `linkedCount` rows are linked), the row index it connects to in mainOrder. */
  targetRowIndices: number[];
}

function findBySlotId<TMatch extends LinkableMatch>(matches: TMatch[], slotId: number): TMatch | undefined {
  return matches.find(m => m.slot_a.slot_id === slotId || m.slot_b?.slot_id === slotId);
}

/**
 * Reorders a (prelim round, main-bracket round) pair so that admin-linked cells
 * line up row-for-row in display order, instead of relying on raw position —
 * which prelim cell feeds which main-bracket cell (and which of its two slots)
 * is an explicit admin choice (see linkPrelimCell), not implied by row index.
 *
 * A main-bracket cell can be linked from TWO different prelim cells at once
 * (one per slot) when two prelim winners are meant to meet each other directly,
 * with nobody waiting for them — that cell is de-duplicated to a single row,
 * fed by both prelim rows (see targetRowIndices).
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

  linkedPairs.sort((a, b) => a.prelimMatch.slot_a.position - b.prelimMatch.slot_a.position);

  const linkedPrelimSlotIds = new Set(linkedPairs.map(p => p.prelimMatch.slot_a.slot_id));

  // De-duplicate target cells (two prelim links may point at the same cell's two slots).
  const seenCellNumbers = new Set<number>();
  const dedupedTargets: TMatch[] = [];
  for (const pair of linkedPairs) {
    if (seenCellNumbers.has(pair.targetMatch.cell_number)) continue;
    seenCellNumbers.add(pair.targetMatch.cell_number);
    dedupedTargets.push(pair.targetMatch);
  }

  const targetRowIndices = linkedPairs.map(
    pair => dedupedTargets.findIndex(m => m.cell_number === pair.targetMatch.cell_number)
  );

  return {
    prelimOrder: [...linkedPairs.map(p => p.prelimMatch), ...prelimMatches.filter(m => !linkedPrelimSlotIds.has(m.slot_a.slot_id))],
    mainOrder: [...dedupedTargets, ...mainMatches.filter(m => !seenCellNumbers.has(m.cell_number))],
    linkedCount: linkedPairs.length,
    targetRowIndices,
  };
}

/** Finds the prelim match (if any) whose winner is linked into the given slot (slot A or slot B of a main-bracket cell). */
export function findLinkingPrelimMatch<TMatch extends LinkableMatch>(
  prelimMatches: TMatch[],
  targetSlotId: number
): TMatch | undefined {
  return prelimMatches.find(m => m.slot_a.links_to_slot_id === targetSlotId);
}
