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

      // Group links by target so paired sources are drawn as a proper
      // tournament bracket (short stub → vertical bar → long horizontal to
      // target) instead of two separate L-shaped steps.
      const byTarget = new Map<number, { sourceSlotId: number; x1: number; y1: number; fromRoundNumber: number }[]>();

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
        // Stash x2/y2 on the entry (same target → same values)
        (byTarget.get(link.targetSlotId) as any)._x2 = x2;
        (byTarget.get(link.targetSlotId) as any)._y2 = y2;
      }

      const next: PathInfo[] = [];
      for (const [targetSlotId, sources] of byTarget) {
        const x2: number = (sources as any)._x2;
        const y2: number = (sources as any)._y2;
        const color = colorForRound(sources[0].fromRoundNumber);

        // Classic bracket: vertical bar placed just right of the source cards
        // (not at midX), followed by one long horizontal to the target.
        // This gives the clean  ─┐  look rather than the S/Z step shape.
        const sorted = [...sources].sort((a, b) => a.y1 - b.y1);
        const xBar = sorted[0].x1 + 10;   // small stub, bar close to source
        const yTop = sorted[0].y1;
        const yBot = sorted[sorted.length - 1].y1;
        const yMid = (yTop + yBot) / 2;

        // Horizontal stub from each source to the bar
        for (const s of sorted) {
          next.push({ key: `${s.sourceSlotId}-${targetSlotId}-stub`,
            d: `M ${s.x1},${s.y1} H ${xBar}`, color });
        }

        if (sources.length > 1) {
          // Vertical bar connecting all sources
          next.push({ key: `${targetSlotId}-vbar`,
            d: `M ${xBar},${yTop} V ${yBot}`, color });
        }

        // Long horizontal from bar midpoint to target
        // If the target is at a different Y (shouldn't happen in a clean
        // cascade but possible with absolute-positioned prelims), add a
        // small step close to the target rather than at the midpoint.
        const barMidY = sources.length > 1 ? yMid : sorted[0].y1;
        if (Math.abs(barMidY - y2) < 1) {
          next.push({ key: `${targetSlotId}-to-target`,
            d: `M ${xBar},${barMidY} H ${x2}`, color });
        } else {
          const cornerX = x2 - 10;  // step close to the target, not mid-gap
          next.push({ key: `${targetSlotId}-to-target`,
            d: `M ${xBar},${barMidY} H ${cornerX} V ${y2} H ${x2}`, color });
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
