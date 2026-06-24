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
  /** Main-bracket-round matches, in display order: link targets first (same order as prelimOrder), then pure direct-entry cells. */
  mainOrder: TMatch[];
  linkedCount: number;
}

/**
 * Reorders a (prelim round, main-bracket round) pair so that admin-linked cells
 * line up row-for-row in display order, instead of relying on raw position —
 * which prelim cell feeds which main-bracket cell is an explicit admin choice
 * (see linkPrelimCell), not implied by row index.
 */
export function computePrelimDisplayOrder<TMatch extends LinkableMatch>(
  prelimMatches: TMatch[],
  mainMatches: TMatch[]
): PrelimDisplayOrder<TMatch> {
  const linkedPairs: { prelimMatch: TMatch; targetMatch: TMatch }[] = [];

  for (const prelimMatch of prelimMatches) {
    const targetSlotId = prelimMatch.slot_a.links_to_slot_id;
    if (!targetSlotId) continue;
    const targetMatch = mainMatches.find(m => m.slot_a.slot_id === targetSlotId);
    if (targetMatch) linkedPairs.push({ prelimMatch, targetMatch });
  }

  linkedPairs.sort((a, b) => a.prelimMatch.slot_a.position - b.prelimMatch.slot_a.position);

  const linkedPrelimSlotIds = new Set(linkedPairs.map(p => p.prelimMatch.slot_a.slot_id));
  const linkedTargetSlotIds = new Set(linkedPairs.map(p => p.targetMatch.slot_a.slot_id));

  return {
    prelimOrder: [...linkedPairs.map(p => p.prelimMatch), ...prelimMatches.filter(m => !linkedPrelimSlotIds.has(m.slot_a.slot_id))],
    mainOrder: [...linkedPairs.map(p => p.targetMatch), ...mainMatches.filter(m => !linkedTargetSlotIds.has(m.slot_a.slot_id))],
    linkedCount: linkedPairs.length,
  };
}

/** Finds the prelim match (if any) whose winner is linked into the given main-bracket cell. */
export function findLinkingPrelimMatch<TMatch extends LinkableMatch>(
  prelimMatches: TMatch[],
  targetSlotAId: number
): TMatch | undefined {
  return prelimMatches.find(m => m.slot_a.links_to_slot_id === targetSlotAId);
}
