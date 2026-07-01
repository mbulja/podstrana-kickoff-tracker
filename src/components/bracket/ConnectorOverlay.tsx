import React, { useLayoutEffect, useState } from 'react';
import { ConnectorLink } from './prelimLinking';

interface PathInfo {
  key: string;
  d: string;
  color: string;
}

interface ConnectorOverlayProps {
  containerRef: React.RefObject<HTMLDivElement>;
  cardRefs: React.RefObject<Map<number, HTMLDivElement>>;
  links: ConnectorLink[];
  colorForRound: (roundNumber: number) => string;
  /** Bump whenever the bracket data changes, to force remeasurement (card sizes/positions may shift). */
  measureKey: unknown;
}

/**
 * Draws every connector line by MEASURING each card's actual rendered
 * position (getBoundingClientRect) instead of computing where it "should"
 * be — guarantees lines hit the real card regardless of any subtlety in the
 * row-height/centering CSS that determines where cards actually end up.
 */
const ConnectorOverlay: React.FC<ConnectorOverlayProps> = ({ containerRef, cardRefs, links, colorForRound, measureKey }) => {
  const [paths, setPaths] = useState<PathInfo[]>([]);

  useLayoutEffect(() => {
    const measure = () => {
      const container = containerRef.current;
      const refs = cardRefs.current;
      if (!container || !refs) return;
      const containerRect = container.getBoundingClientRect();

      // Separate merge-grouped links from individual ones.
      const mergeGroups = new Map<number, typeof links>();
      const singleLinks: typeof links = [];
      for (const link of links) {
        if (link.mergeGroupId !== undefined) {
          if (!mergeGroups.has(link.mergeGroupId)) mergeGroups.set(link.mergeGroupId, []);
          mergeGroups.get(link.mergeGroupId)!.push(link);
        } else {
          singleLinks.push(link);
        }
      }

      const next: PathInfo[] = [];

      // ── Single links: standard step path ──────────────────────────────────
      for (const link of singleLinks) {
        const sourceEl = refs.get(link.sourceSlotId);
        const targetEl = refs.get(link.targetSlotId);
        if (!sourceEl || !targetEl) continue;
        const sRect = sourceEl.getBoundingClientRect();
        const tRect = targetEl.getBoundingClientRect();
        const x1 = sRect.right - containerRect.left;
        const y1 = sRect.top - containerRect.top + sRect.height / 2;
        const x2 = tRect.left - containerRect.left;
        const y2 = tRect.top - containerRect.top + tRect.height / 2;
        // Pure horizontal from source right edge to target left edge.
        // Prelim cards are absolutely positioned so y1 ≈ y2 already; a step
        // path (H midX V y2 H x2) would make all 15 prelim connectors converge
        // at the same midX and cross each other, creating visual clutter.
        const midX = (x1 + x2) / 2;
        const isFromPrelim = link.fromRoundNumber === 1;
        // Prelim → 16.finala single link: cubic bezier that departs and
        // arrives horizontally.  When y1 = y2 it is a pure horizontal;
        // when there is a small residual offset (CSS sub-pixel, rounding)
        // it curves gently without any right-angle corner.
        // Other rounds: classic H-V-H step bracket so adjacent pairs form
        // the clean ] shape (same as osmina, četvrt, polu, finale).
        // Single prelim → 16.finala: step connector with the corner placed
        // just 8px from the source edge instead of at midX.  This prevents all
        // 15 connectors from sharing the same vertical-segment X (midX) which
        // was the root of the "long confusing line" crossing effect.
        // Shape: 8px stub right → vertical to target Y → long horizontal.
        const d = isFromPrelim
          ? `M ${x1},${y1} H ${x1 + 8} V ${y2} H ${x2}`
          : Math.abs(y1 - y2) < 1
            ? `M ${x1},${y1} H ${x2}`
            : `M ${x1},${y1} H ${midX} V ${y2} H ${x2}`;
        next.push({ key: `${link.sourceSlotId}-${link.targetSlotId}`, d, color: colorForRound(link.fromRoundNumber) });
      }

      // ── Merge groups: proper bracket shape ────────────────────────────────
      // Each group: short stubs from each source → shared vertical bar →
      // one horizontal line from bar midpoint to the target's centre.
      for (const [groupId, groupLinks] of mergeGroups) {
        // Resolve geometry for each source
        const sources: { x1: number; y1: number }[] = [];
        let x2 = 0, y2 = 0, color = '';
        for (const link of groupLinks) {
          const sourceEl = refs.get(link.sourceSlotId);
          const targetEl = refs.get(link.targetSlotId);
          if (!sourceEl || !targetEl) continue;
          const sRect = sourceEl.getBoundingClientRect();
          const tRect = targetEl.getBoundingClientRect();
          sources.push({
            x1: sRect.right - containerRect.left,
            y1: sRect.top - containerRect.top + sRect.height / 2,
          });
          x2 = tRect.left - containerRect.left;
          y2 = tRect.top - containerRect.top + tRect.height / 2;
          color = colorForRound(link.fromRoundNumber);
        }
        if (sources.length < 2) {
          // Fallback to single-link if only one source measured
          for (const s of sources) {
            const midX = (s.x1 + x2) / 2;
            const d = Math.abs(s.y1 - y2) < 1 ? `M ${s.x1},${s.y1} H ${x2}` : `M ${s.x1},${s.y1} H ${midX} V ${y2} H ${x2}`;
            next.push({ key: `merge-${groupId}-fallback`, d, color });
          }
          continue;
        }

        const sorted = sources.sort((a, b) => a.y1 - b.y1);
        // Bar at midX between source column and target column
        const xBar = (sorted[0].x1 + x2) / 2;
        const yTop = sorted[0].y1;
        const yBot = sorted[sorted.length - 1].y1;
        const yMid = (yTop + yBot) / 2;

        // Stubs from each source to the bar
        for (const s of sorted) {
          next.push({ key: `merge-${groupId}-stub-${s.y1}`, d: `M ${s.x1},${s.y1} H ${xBar}`, color });
        }
        // Vertical bar connecting all sources
        next.push({ key: `merge-${groupId}-vbar`, d: `M ${xBar},${yTop} V ${yBot}`, color });
        // Single line from bar midpoint to target centre
        const d = Math.abs(yMid - y2) < 1
          ? `M ${xBar},${yMid} H ${x2}`
          : `M ${xBar},${yMid} H ${(xBar + x2) / 2} V ${y2} H ${x2}`;
        next.push({ key: `merge-${groupId}-to-target`, d, color });
      }

      setPaths(next);
    };

    measure();
    // Re-measure once more shortly after mount in case fonts/images reflow the layout.
    const t = setTimeout(measure, 50);
    window.addEventListener('resize', measure);
    return () => {
      clearTimeout(t);
      window.removeEventListener('resize', measure);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [links, measureKey]);

  return (
    <svg className="absolute inset-0 pointer-events-none" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
      {paths.map(p => (
        <path key={p.key} d={p.d} stroke={p.color} strokeWidth={1.5} fill="none" strokeLinecap="round" />
      ))}
    </svg>
  );
};

export default ConnectorOverlay;
