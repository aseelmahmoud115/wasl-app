export type Report = {
  name: string | null;
  age: number | null;
  region: string | null;
  last_seen: string | null; // YYYY-MM-DD
};

export type FoundPerson = {
  id: string;
  name: string;
  age: number;
  gender: "ذكر" | "أنثى";
  region: string;
  center: string;
  registeredAt: string; // YYYY-MM-DD
  note?: string;
  addedByUser?: boolean;
};

export type ExtractSource = "ai" | "rules";

export type ExtractResponse = {
  report: Report;
  source: ExtractSource;
  aiError?: string;
};

export type Match = {
  person: FoundPerson;
  score: number; // 0..100
  nameScore: number; // 0..1
  ageDiff: number | null;
  sameRegion: boolean;
};
