import type { FoundPerson, Match, Report } from "./types.ts";
import { nameTokens, similarity } from "./normalize.ts";
import { sameRegion } from "./regions.ts";

export const MATCH_THRESHOLD = 60; // أقل نسبة تُعرض
export const STRONG_MATCH = 80; // نسبة الإشعار

/**
 * درجة تشابه الاسم بين 0 و1.
 * لكل جزء من اسم البلاغ نأخذ أقرب جزء في الاسم المسجل، ويأخذ الاسم الأول وزنًا أكبر.
 */
export function nameSimilarity(query: string, candidate: string): number {
  const q = nameTokens(query);
  const c = nameTokens(candidate);
  if (!q.length || !c.length) return 0;

  let total = 0;
  let weights = 0;
  q.forEach((qt, i) => {
    const w = i === 0 ? 2 : 1;
    let best = 0;
    c.forEach((ct, j) => {
      let s = similarity(qt, ct);
      if (i !== j) s *= 0.95; // ترتيب مختلف يقلّل الثقة قليلًا
      best = Math.max(best, s);
    });
    // الجزء البعيد جدًا لا يُحتسب تشابهًا
    total += (best < 0.5 ? 0 : best) * w;
    weights += w;
  });

  const coverage = Math.min(1, q.length / c.length);
  return (total / weights) * (0.9 + 0.1 * coverage);
}

/** فرق العمر المسموح: يكبر مع العمر لأن التقدير يصبح أقل دقة */
function ageTolerance(age: number) {
  return age < 18 ? 2 : 5;
}

export function findMatches(report: Report, people: FoundPerson[]): Match[] {
  if (!report.name) return [];
  const results: Match[] = [];

  for (const person of people) {
    const ageDiff = report.age != null ? Math.abs(report.age - person.age) : null;
    // فلترة العمر: يُستبعد من يتجاوز الفرق المسموح بكثير
    if (ageDiff != null && ageDiff > ageTolerance(report.age!) * 2) continue;

    const ns = nameSimilarity(report.name, person.name);
    const ageScore =
      ageDiff == null ? 0.5 : ageDiff <= ageTolerance(report.age!) ? 1 - ageDiff * 0.05 : 0.3;
    const region = sameRegion(report.region, person.region);

    const score = Math.round(ns * 85 + ageScore * 10 + (region ? 5 : 0));
    if (score >= MATCH_THRESHOLD) {
      results.push({ person, score: Math.min(score, 99), nameScore: ns, ageDiff, sameRegion: region });
    }
  }

  return results.sort((a, b) => b.score - a.score).slice(0, 5);
}
