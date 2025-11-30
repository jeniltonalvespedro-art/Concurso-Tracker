export enum StudyType {
  THEORY = 'Teoria',
  EXERCISE = 'Exercício',
  REVISION = 'Revisão',
}

export enum SubjectColor {
  PURPLE = 'bg-fuchsia-600',
  TEAL = 'bg-teal-500',
  BLUE = 'bg-blue-600',
  INDIGO = 'bg-indigo-600',
  PINK = 'bg-pink-600',
}

export interface Topic {
  id: string;
  name: string;
}

export interface Subject {
  id: string;
  name: string;
  color: SubjectColor;
  topics: Topic[];
}

export interface PlannerItem {
  id: string;
  dayIndex: number; // 0 (Sunday) to 6 (Saturday)
  subjectId: string;
  topic: string; // Keep as string for flexibility in AI generation, or map to topicId later
  description: string;
  type: StudyType;
  durationMinutes: number;
  completed: boolean;
}

export interface StudySession {
  id: string;
  subjectId: string;
  topicId?: string; // Optional link to a specific topic
  date: string; // ISO string
  durationSeconds: number;
  questionsTotal: number;
  questionsCorrect: number;
  type: StudyType;
}

export interface DailyGoal {
  date: string;
  targetMinutes: number;
}