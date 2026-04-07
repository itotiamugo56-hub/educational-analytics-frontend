// src/hooks/useDashboardData.ts
import { useQuery } from '@tanstack/react-query';
import { getApiClient } from './../lib/api/client';
import { useDashboardStore } from '../stores/dashboardStore';

type MetricColor = 'success' | 'primary' | 'warning' | 'danger';
type AlertSeverity = 'critical' | 'warning' | 'info';
type CommandCategory = 'navigation' | 'actions' | 'reports' | 'settings';

interface Metric {
  id: string;
  title: string;
  value: number | string;
  trend?: number;
  unit?: string;
  color?: MetricColor;
  icon?: React.ReactNode;
}

interface Alert {
  id: string;
  severity: AlertSeverity;
  message: string;
  action?: () => void;
}

interface Action {
  id: string;
  label: string;
  icon?: string;
  primary?: boolean;
}

interface Insight {
  id: string;
  title: string;
  description: string;
  chart?: string;
  trend?: number;
  value?: number;
}

interface RecentItem {
  id: string;
  title: string;
  subtitle: string;
  timestamp: string;
  type: string;
}

interface Command {
  id: string;
  category: CommandCategory;
  label: string;
  shortcut?: string;
  action: () => void;
  keywords: string[];
}

interface DashboardData {
  user: {
    name: string;
    email: string;
    role: string;
  };
  metrics: Metric[];
  alerts: Alert[];
  actions: Action[];
  insights: Insight[];
  recent: RecentItem[];
  commands: Command[];
}

export const useDashboardData = () => {
  const { frequentActions, lastVisited } = useDashboardStore();
  
  return useQuery<DashboardData>({
    queryKey: ['dashboard', 'summary'],
    queryFn: async () => {
      const client = getApiClient();
      const userRole = localStorage.getItem('user_role') || 'headteacher';
      
      // Mock data - replace with actual API call
      // const response = await client.get('/v1/dashboard/summary');
      
      // Role-based metrics with proper type narrowing
      let metrics: Metric[] = [];
      
      if (userRole === 'parent') {
        metrics = [
          { id: 'child_score', title: 'Child\'s Score', value: 87, trend: 5, unit: '%', color: 'success' },
          { id: 'child_attendance', title: 'Attendance', value: 94, trend: 2, unit: '%', color: 'success' },
          { id: 'child_rank', title: 'Class Rank', value: 12, trend: -3, unit: '/30', color: 'primary' },
          { id: 'child_alerts', title: 'Alerts', value: 0, trend: -2, color: 'success' },
        ];
      } else if (userRole === 'teacher') {
        metrics = [
          { id: 'class_average', title: 'Class Average', value: 76, trend: 3, unit: '%', color: 'primary' },
          { id: 'at_risk_count', title: 'At Risk', value: 8, trend: -2, color: 'warning' },
          { id: 'excellence_count', title: 'Top Performers', value: 12, trend: 4, color: 'success' },
          { id: 'attendance_rate', title: 'Attendance', value: 89, trend: 1, unit: '%', color: 'primary' },
        ];
      } else if (userRole === 'admin') {
        metrics = [
          { id: 'system_health', title: 'System Health', value: 99.8, unit: '%', color: 'success' },
          { id: 'active_users', title: 'Active Users', value: 45, trend: 12, color: 'primary' },
          { id: 'api_calls', title: 'API Calls', value: 12450, trend: 23, color: 'primary' },
          { id: 'storage_used', title: 'Storage Used', value: 2.4, unit: 'GB', color: 'primary' },
        ];
      } else { // headteacher default
        metrics = [
          { id: 'school_health', title: 'School Health', value: 84, trend: 2, unit: '%', color: 'success' },
          { id: 'total_students', title: 'Total Students', value: 1247, trend: 8, color: 'primary' },
          { id: 'alert_count', title: 'Active Alerts', value: 23, trend: -5, color: 'warning' },
          { id: 'teacher_effectiveness', title: 'Teacher Effectiveness', value: 78, trend: 4, unit: '%', color: 'primary' },
        ];
      }
      
      // Alerts with proper severity typing
      const alerts: Alert[] = [
        { id: '1', severity: 'critical', message: '5 students at high risk of failing', action: () => console.log('View risk') },
        { id: '2', severity: 'warning', message: 'Grade 5B attendance dropped 15%', action: () => console.log('View attendance') },
      ];
      
      // Actions
      const actions: Action[] = [
        { id: 'import', label: 'Import Data', icon: '📥', primary: true },
        { id: 'add_student', label: 'Add Student', icon: '👤', primary: false },
        { id: 'create_alert', label: 'Create Alert', icon: '🔔', primary: false },
      ];
      
      // Insights
      const insights: Insight[] = [
        { id: '1', title: 'Mathematics Performance', description: '15% improvement this term', chart: 'trend', trend: 15 },
        { id: '2', title: 'At-Risk Students', description: '8 students need intervention', chart: 'gauge', value: 8 },
        { id: '3', title: 'Teacher Effectiveness', description: 'Ms. Johnson leads with 92%', chart: 'leaderboard' },
      ];
      
      // Recent activity based on user behavior
      const recent: RecentItem[] = [
        { id: '1', title: 'Grade 5A Exam Results', subtitle: 'Imported 45 records', timestamp: '2 hours ago', type: 'import' },
        { id: '2', title: 'Student Alert: Emma Thompson', subtitle: 'Risk level increased', timestamp: '5 hours ago', type: 'alert' },
        { id: '3', title: 'Class Report Generated', subtitle: 'Term 1 Summary', timestamp: 'yesterday', type: 'report' },
      ];
      
      // Sort recent activity by last visited
      recent.sort((a, b) => {
        const aVisited = lastVisited[a.id] ? new Date(lastVisited[a.id]).getTime() : 0;
        const bVisited = lastVisited[b.id] ? new Date(lastVisited[b.id]).getTime() : 0;
        return bVisited - aVisited;
      });
      
      // Commands matching your CommandPalette component's exact shape
      const commands: Command[] = [
        { 
          id: 'go_dashboard', 
          category: 'navigation',
          label: 'Go to Dashboard', 
          shortcut: '⌘D',
          action: () => window.location.href = '/dashboard',
          keywords: ['home', 'main', 'overview', 'dashboard'],
        },
        { 
          id: 'go_students', 
          category: 'navigation',
          label: 'Go to Students', 
          shortcut: '⌘S',
          action: () => window.location.href = '/students',
          keywords: ['pupils', 'learners', 'children', 'student list'],
        },
        { 
          id: 'go_classes', 
          category: 'navigation',
          label: 'Go to Classes', 
          shortcut: '⌘C',
          action: () => window.location.href = '/classes',
          keywords: ['courses', 'rooms', 'grades', 'class list'],
        },
        { 
          id: 'school_intelligence', 
          category: 'reports',
          label: 'School Intelligence', 
          shortcut: '⌘H',
          action: () => window.location.href = '/school-intelligence',
          keywords: ['analytics', 'headteacher', 'dashboard', 'kpi', 'metrics'],
        },
        { 
          id: 'export_report', 
          category: 'actions',
          label: 'Export Report', 
          shortcut: '⌘E',
          action: () => console.log('Exporting report...'),
          keywords: ['download', 'csv', 'pdf', 'excel', 'export'],
        },
        { 
          id: 'import_data', 
          category: 'actions',
          label: 'Import Data', 
          shortcut: '⌘I',
          action: () => window.location.href = '/ingestion',
          keywords: ['upload', 'csv', 'excel', 'ingest', 'import'],
        },
        { 
          id: 'refresh_data', 
          category: 'actions',
          label: 'Refresh Data', 
          shortcut: '⌘R',
          action: () => window.location.reload(),
          keywords: ['reload', 'update', 'sync', 'refresh'],
        },
        { 
          id: 'settings', 
          category: 'settings',
          label: 'Settings', 
          shortcut: '⌘,',
          action: () => window.location.href = '/settings',
          keywords: ['preferences', 'configuration', 'profile', 'settings'],
        },
      ];
      
      return {
        user: {
          name: 'Admin User',
          email: 'admin@school.com',
          role: userRole,
        },
        metrics,
        alerts,
        actions,
        insights,
        recent,
        commands,
      };
    },
    staleTime: 30000,
  });
};