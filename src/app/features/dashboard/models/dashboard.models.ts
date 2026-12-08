export type DashboardTone = 'accent' | 'blue' | 'green' | 'amber' | 'red' | 'purple' | 'neutral';

// A shortcut on the dashboard. Every one is a real link.
export interface DashboardAction {
  label: string;
  icon: string;
  route: string;
  tone?: DashboardTone;
  meta?: string;
}

export interface StatCardModel {
  label: string;
  value: string;
  icon: string;
  tone: DashboardTone;
  change: string;
  changeDirection: 'up' | 'down' | 'neutral';
  meta?: string;
}

export interface ChartSeriesItem {
  label: string;
  value: number;
  // Colour from the master data (status and priority charts). Charts without one use the app's accent colour.
  color?: string | null;
}

export interface ChartWidgetModel {
  title: string;
  subtitle?: string;
  type: 'bar' | 'donut' | 'line';
  series: ChartSeriesItem[];
}

export interface ActivityItem {
  actor?: string;
  text: string;
  ticketId: string;
  ticketNumber: string;
  time: string;
  icon: string;
  tone: DashboardTone;
}

// An SLA alert: a ticket that is overdue or close to its deadline.
export interface NotificationItem {
  title: string;
  description: string;
  time: string;
  icon: string;
  tone: DashboardTone;
  ticketId: string;
}

export interface SlaItem {
  label: string;
  percent: number;
  tone: DashboardTone;
  meta: string;
}
