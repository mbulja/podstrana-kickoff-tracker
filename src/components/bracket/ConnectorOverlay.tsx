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

      // Group links by target so two sources sharing a target are drawn as a
      // proper bracket (shared vertical bar at midX) rather than two separate
      // step-paths that visually overlap without a clean merge point.
      const byTarget = new Map<number, { sourceSlotId: number; x1: number; y1: number; fromRoundNumber: number }[]>();
      let x2common = 0, y2common = 0;

      for (const link of links) {
        const sourceEl = refs.get(link.sourceSlotId);
        const targetEl = refs.get(link.targetSlotId);
        if (!sourceEl || !targetEl) continue;

        const sRect = sourceEl.getBoundingClientRect();
        const tRect = targetEl.getBoundingClientRect();
        const x1 = sRect.right - containerRect.left;
        const y1 = sRect.top - containerRect.top + sRect.height / 2;
        const x2 = tRect.left - containerRect.left;
        const y2 = tRect.top - containerRect.top + tRect.height / 2;

        if (!byTarget.has(link.targetSlotId)) byTarget.set(link.targetSlotId, []);
        byTarget.get(link.targetSlotId)!.push({ sourceSlotId: link.sourceSlotId, x1, y1, fromRoundNumber: link.fromRoundNumber });
        // Store last measured target coords (same target → same x2/y2)
        x2common = x2; y2common = y2;
      }

      const next: PathInfo[] = [];
      for (const [targetSlotId, sources] of byTarget) {
        const targetEl = refs.get(targetSlotId);
        if (!targetEl) continue;
        const tRect = targetEl.getBoundingClientRect();
        const x2 = tRect.left - containerRect.left;
        const y2 = tRect.top - containerRect.top + tRect.height / 2;
        const color = colorForRound(sources[0].fromRoundNumber);

        if (sources.length === 1) {
          // Single source: standard step path
          const { x1, y1, sourceSlotId } = sources[0];
          const midX = (x1 + x2) / 2;
          const d = Math.abs(y1 - y2) < 1 ? `M ${x1},${y1} H ${x2}` : `M ${x1},${y1} H ${midX} V ${y2} H ${x2}`;
          next.push({ key: `${sourceSlotId}-${targetSlotId}`, d, color });
        } else {
          // Two sources sharing a target: draw as a bracket ]
          // Each source: horizontal to midX.
          // Shared: vertical bar from top source to bottom source at midX.
          // Single horizontal from midpoint of vertical bar to target.
          const sorted = [...sources].sort((a, b) => a.y1 - b.y1);
          const midX = (sorted[0].x1 + x2) / 2;
          const yTop = sorted[0].y1;
          const yBot = sorted[sorted.length - 1].y1;
          const yMid = (yTop + yBot) / 2;

          for (const s of sorted) {
            // Horizontal from source right side to midX
            next.push({ key: `${s.sourceSlotId}-${targetSlotId}-h`, d: `M ${s.x1},${s.y1} H ${midX}`, color });
          }
          // Vertical bar connecting all sources at midX
          next.push({ key: `${targetSlotId}-vbar`, d: `M ${midX},${yTop} V ${yBot}`, color });
          // Horizontal from midpoint of vertical bar to target
          const d = Math.abs(yMid - y2) < 1 ? `M ${midX},${yMid} H ${x2}` : `M ${midX},${yMid} H ${(midX + x2) / 2} V ${y2} H ${x2}`;
          next.push({ key: `${targetSlotId}-to-target`, d, color });
        }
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
