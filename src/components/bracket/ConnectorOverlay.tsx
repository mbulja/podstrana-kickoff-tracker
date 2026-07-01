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

      const next: PathInfo[] = [];
      for (const link of links) {
        const sourceEl = refs.get(link.sourceSlotId);
        const targetEl = refs.get(link.targetSlotId);
        if (!sourceEl || !targetEl) continue;

        const sRect = sourceEl.getBoundingClientRect();
        const tRect = targetEl.getBoundingClientRect();
        const x1 = sRect.right - containerRect.left;
        const y1 = sRect.top - containerRect.top + sRect.height / 2;
        const x2 = tRect.left - containerRect.left;
        const yFrac = link.targetYFraction ?? 0.5;
        const y2 = tRect.top - containerRect.top + tRect.height * yFrac;
        const midX = (x1 + x2) / 2;

        // Each source draws its own L-path to midX then continues to the target.
        // When two sources share a target their paths are mirror images that
        // overlap at midX → they form a clean bracket shape automatically.
        const d = Math.abs(y1 - y2) < 1
          ? `M ${x1},${y1} H ${x2}`
          : `M ${x1},${y1} H ${midX} V ${y2} H ${x2}`;
        next.push({ key: `${link.sourceSlotId}-${link.targetSlotId}`, d, color: colorForRound(link.fromRoundNumber) });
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
