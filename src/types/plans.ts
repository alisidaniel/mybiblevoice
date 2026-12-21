export interface PlanDay {
  day: number;
  title: string;
  reference: string;
  verse: string;
  reflection: string;
}

export interface ReadingPlan {
  id: string;
  title: string;
  subtitle: string;
  durationDays: number;
  theme: string;
  gradientClass: string;
  days: PlanDay[];
}