export type Priority = 'critical' | 'high' | 'medium' | 'low';
export type Status = 'todo' | 'in-progress' | 'in-review' | 'done';

export interface User {
  id: string;
  name: string;
  initials: string;
  color: string;
}

export interface Task {
  id: string;
  title: string;
  status: Status;
  priority: Priority;
  assignee: User;
  startDate: string | null; // ISO date string
  dueDate: string; // ISO date string
  createdAt: string;
}

export const STATUS_LABELS: Record<Status, string> = {
  'todo': 'To Do',
  'in-progress': 'In Progress',
  'in-review': 'In Review',
  'done': 'Done',
};

export const STATUS_ORDER: Status[] = ['todo', 'in-progress', 'in-review', 'done'];

export const PRIORITY_ORDER: Priority[] = ['critical', 'high', 'medium', 'low'];

export const PRIORITY_LABELS: Record<Priority, string> = {
  critical: 'Critical',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

export type ViewMode = 'kanban' | 'list' | 'timeline';

export type SortField = 'title' | 'priority' | 'dueDate';
export type SortDirection = 'asc' | 'desc';

export interface Filters {
  status: Status[];
  priority: Priority[];
  assignee: string[];
  dueDateFrom: string;
  dueDateTo: string;
}

export interface CollaborationUser {
  id: string;
  user: User;
  viewingTaskId: string | null;
}
