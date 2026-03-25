import { Task, User, Status, Priority } from '@/types/task';

export const USERS: User[] = [
  { id: 'u1', name: 'Alice Chen', initials: 'AC', color: '0 0% 10%' },
  { id: 'u2', name: 'Bob Martinez', initials: 'BM', color: '0 0% 20%' },
  { id: 'u3', name: 'Carol Johnson', initials: 'CJ', color: '0 0% 30%' },
  { id: 'u4', name: 'David Kim', initials: 'DK', color: '0 0% 40%' },
  { id: 'u5', name: 'Eva Singh', initials: 'ES', color: '0 0% 50%' },
  { id: 'u6', name: 'Frank Wilson', initials: 'FW', color: '0 0% 60%' },
];

const TASK_PREFIXES = [
  'Implement', 'Design', 'Fix', 'Refactor', 'Update', 'Create', 'Review',
  'Optimize', 'Test', 'Document', 'Deploy', 'Configure', 'Migrate', 'Debug',
  'Build', 'Integrate', 'Analyze', 'Research', 'Plan', 'Setup',
];

const TASK_SUBJECTS = [
  'user authentication flow', 'payment processing module', 'dashboard analytics',
  'notification system', 'search functionality', 'file upload service',
  'API rate limiting', 'caching layer', 'error handling middleware',
  'database indexing strategy', 'CI/CD pipeline', 'logging infrastructure',
  'user onboarding wizard', 'role-based access control', 'data export feature',
  'webhook integration', 'email template system', 'performance monitoring',
  'A/B testing framework', 'feature flag system', 'mobile responsive layout',
  'dark mode support', 'accessibility audit', 'SEO optimization',
  'load balancing config', 'backup automation', 'security headers',
  'GraphQL schema', 'REST API endpoints', 'WebSocket connections',
  'state management refactor', 'component library', 'form validation',
  'image optimization pipeline', 'CDN configuration', 'SSL certificate renewal',
];

const STATUSES: Status[] = ['todo', 'in-progress', 'in-review', 'done'];
const PRIORITIES: Priority[] = ['critical', 'high', 'medium', 'low'];

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomDate(start: Date, end: Date): Date {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

function formatDate(d: Date): string {
  return d.toISOString().split('T')[0];
}

export function generateTasks(count: number = 500): Task[] {
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  const tasks: Task[] = [];

  for (let i = 0; i < count; i++) {
    const dueDate = randomDate(thirtyDaysAgo, thirtyDaysFromNow);
    const hasStartDate = Math.random() > 0.15; // 15% chance of no start date
    const startDate = hasStartDate
      ? randomDate(new Date(dueDate.getTime() - 14 * 24 * 60 * 60 * 1000), dueDate)
      : null;

    tasks.push({
      id: `task-${i + 1}`,
      title: `${randomItem(TASK_PREFIXES)} ${randomItem(TASK_SUBJECTS)}`,
      status: randomItem(STATUSES),
      priority: randomItem(PRIORITIES),
      assignee: randomItem(USERS),
      startDate: startDate ? formatDate(startDate) : null,
      dueDate: formatDate(dueDate),
      createdAt: formatDate(randomDate(thirtyDaysAgo, now)),
    });
  }

  return tasks;
}
