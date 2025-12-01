export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Todo {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  createdAt: number;
  category: 'personal' | 'work' | 'shopping' | 'health' | 'other';
  subtasks: SubTask[];
  isAiGenerating?: boolean; // UI state for loading
}

export type TodoFilter = 'all' | 'active' | 'completed';

export enum CategoryColor {
  personal = 'bg-blue-100 text-blue-700',
  work = 'bg-indigo-100 text-indigo-700',
  shopping = 'bg-green-100 text-green-700',
  health = 'bg-rose-100 text-rose-700',
  other = 'bg-slate-100 text-slate-700',
}