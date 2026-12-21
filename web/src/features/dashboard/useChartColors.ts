/**
 * features/dashboard/useChartColors.ts
 * ----------------------------------------------------------------------------
 * Recharts needs real colour strings. This hook reads the chart series and
 * surface variables from the document at runtime. The series are validated hex
 * values (see the `--chart-*` comments in index.css), the rest are HSL triplets.
 * It re-reads whenever the theme changes, so charts recolour in light vs dark.
 */

import { useEffect, useState } from 'react';
import { useTheme } from '../../app/theme';

/** Read one CSS variable holding an HSL triplet, e.g. "214 32% 86%". */
function readHsl(name: string): string {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return raw ? `hsl(${raw})` : '#888';
}

/** Read one CSS variable holding a ready colour, e.g. "#338ced". */
function readColor(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || '#888';
}

export interface ChartColors {
  series: string[]; // the 5 categorical colours
  grid: string; // gridlines / borders
  text: string; // axis labels (muted)
  fg: string; // high-contrast text for tooltips
}

export function useChartColors(): ChartColors {
  const { theme } = useTheme(); // dependency: recompute on theme switch

  const [colors, setColors] = useState<ChartColors>(() => read());

  useEffect(() => {
    // Re-read after the theme class has been applied to <html>.
    setColors(read());
  }, [theme]);

  return colors;
}

function read(): ChartColors {
  return {
    series: [
      readColor('--chart-1'),
      readColor('--chart-2'),
      readColor('--chart-3'),
      readColor('--chart-4'),
      readColor('--chart-5'),
    ],
    grid: readHsl('--border'),
    text: readHsl('--muted-foreground'),
    fg: readHsl('--card-foreground'),
  };
}
