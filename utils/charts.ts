// utils/charts.ts
import { MoodEntry } from "./storage";

export function getMoodFrequency(entries: MoodEntry[]) {
  const counts: { [mood: string]: number } = {};
  entries.forEach((entry) => {
    counts[entry.mood] = (counts[entry.mood] || 0) + 1;
  });

  return Object.keys(counts).map((mood) => ({
    mood,
    count: counts[mood],
  }));
}

export function getMoodTrend(entries: MoodEntry[]) {
  // Group by date (YYYY-MM-DD)
  const grouped: { [date: string]: number } = {};

  entries.forEach((entry) => {
    const date = entry.date;
    grouped[date] = (grouped[date] || 0) + 1;
  });

  // Convert to chart data format sorted by date
  const dates = Object.keys(grouped).sort();
  const counts = dates.map((d) => grouped[d]);

  return { dates, counts };
}
