export type TaskCategory = "learning" | "practice" | "project" | "review";

export interface DailyTask {
  id: string;
  title: string;
  category: TaskCategory;
  estimatedMinutes: number;
  isDone: boolean;
}
