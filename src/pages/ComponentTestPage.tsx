import { useState, useEffect } from 'react';
import { TabsNav } from '../components/navigation/TabsNav';
import { Card, CardHeader, CardContent, CardFooter } from '../components/ui/primitives/Card';
import { Button } from '../components/ui/primitives/Button';
import { Badge } from '../components/ui/primitives/Badge';
import { Avatar } from '../components/ui/primitives/Avatar';
import { Typography } from '../components/ui/primitives/Typography';
import { Spacer } from '../components/ui/primitives/Spacer';
import { Divider } from '../components/ui/primitives/Divider';
import { Chip } from '../components/ui/primitives/Chip';
import { Switch } from '../components/ui/primitives/Switch';
import { Alert } from '../components/ui/primitives/Alert';
import { Skeleton } from '../components/ui/primitives/Skeleton';
import MetricCard from '../components/ui/primitives/MetricCard';

import { TextField } from '../components/ui/forms/TextField';
import { TextArea } from '../components/ui/forms/TextArea';
import Checkbox from '../components/ui/forms/Checkbox';
import Radio from '../components/ui/forms/Radio';
import { RangeSlider } from '../components/ui/forms/RangeSlider';
import MultiSelect from '../components/ui/forms/MultiSelect';
import { Form } from '../components/ui/forms/Form';

import BarChart from '../components/charts/BarChart';
import { LineChart } from '../components/charts/LineChart';
import PieChart from '../components/charts/PieChart';
import { MiniKPIChart } from '../components/charts/MiniKPIChart';

import { Modal } from '../components/ui/overlays/Modal';
import { Drawer } from '../components/ui/overlays/Drawer';
import { Tooltip } from '../components/ui/overlays/Tooltip';
import { Popover } from '../components/ui/overlays/Popover';
import { useToast } from '../components/ui/overlays/ToastProvider';

import Table from '../components/tables/Table';
import Timeline from '../components/tables/Timeline';

import { Breadcrumb } from '../components/navigation/Breadcrumb';
import { Stepper } from '../components/navigation/Stepper';
import ContextToolbar from '../components/navigation/ContextToolbar';
import { useTheme } from '../design-tokens/ThemeProvider';

type TabId = 'primitives' | 'forms' | 'charts' | 'overlays' | 'tables' | 'navigation';

export const ComponentTestPage = () => {
  const [activeTab, setActiveTab] = useState<TabId>('primitives');
  const [modalOpen, setModalOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [stepperCurrent, setStepperCurrent] = useState(1);
  const [liveCounter, setLiveCounter] = useState(0);
  const [isHoveringMetric, setIsHoveringMetric] = useState<string | null>(null);
  const { showToast } = useToast();
  const { theme, toggleTheme } = useTheme();

  // Animated counter effect
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveCounter(prev => (prev + 1) % 100);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const tabs = [
    { id: 'primitives', label: 'Primitives' },
    { id: 'forms', label: 'Forms' },
    { id: 'charts', label: 'Charts' },
    { id: 'overlays', label: 'Overlays' },
    { id: 'tables', label: 'Tables' },
    { id: 'navigation', label: 'Navigation' },
  ];

  // Sample data with live updates
  const [chartData, setChartData] = useState([
    { name: 'Jan', value: 400 },
    { name: 'Feb', value: 300 },
    { name: 'Mar', value: 600 },
    { name: 'Apr', value: 800 },
    { name: 'May', value: 500 },
  ]);

  const pieData = [
    { name: 'Math', value: 45 },
    { name: 'Science', value: 25 },
    { name: 'Literature', value: 30 },
  ];

  const kpiData = [10, 25, 18, 35, 42, 38, 55, 48, 62, 58];

  const tableColumns = [
    { Header: 'Name', accessor: 'name' as const },
    { Header: 'Email', accessor: 'email' as const },
    { Header: 'Status', accessor: 'status' as const },
  ];

  const [tableData, setTableData] = useState([
    { name: 'John Doe', email: 'john@example.com', status: 'Active' },
    { name: 'Jane Smith', email: 'jane@example.com', status: 'Inactive' },
    { name: 'Bob Johnson', email: 'bob@example.com', status: 'Active' },
  ]);

  const timelineItems = [
    { time: '10:00 AM', activity: 'Meeting with design team' },
    { time: '2:30 PM', activity: 'Code review' },
    { time: '4:00 PM', activity: 'Deployment' },
  ];

  const breadcrumbItems = [
    { label: 'Home', onClick: () => console.log('Home clicked') },
    { label: 'Components' },
    { label: 'Test Page' },
  ];

  const stepperSteps = [
    { id: 'info', label: 'Information' },
    { id: 'payment', label: 'Payment' },
    { id: 'confirm', label: 'Confirmation' },
  ];

  // Interactive helpers
  const animateMetric = (title: string) => {
    setIsHoveringMetric(title);
    setTimeout(() => setIsHoveringMetric(null), 300);
  };

  const refreshData = () => {
    setChartData(prev => prev.map(item => ({
      ...item,
      value: Math.floor(Math.random() * 800) + 200
    })));
    setTableData(prev => prev.map(row => ({
      ...row,
      status: Math.random() > 0.7 ? 'Active' : Math.random() > 0.5 ? 'Inactive' : 'Pending'
    })));
    showToast({ message: 'Data refreshed! New insights available.', variant: 'info' });
  };

  return (
    <div className="min-h-screen bg-background transition-colors duration-300">
      {/* Stripe-style header with theme toggle */}
      <div className="sticky top-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
        <div className="max-w-350 mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-linear-to-br from-primary to-secondary flex items-center justify-center">
                <span className="text-white text-sm font-bold">E</span>
              </div>
              <div>
                <Typography variant="h4" className="font-bold tracking-tight">Component Lab</Typography>
                <Typography variant="caption" className="text-text-secondary">v2.0 · Production Ready</Typography>
              </div>
            </div>
            
            {/* Live Status Indicator */}
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface-1 border border-border">
              <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
              <Typography variant="caption" className="text-text-secondary">Live</Typography>
              <Divider orientation="vertical" className="h-4" />
              <Typography variant="caption" className="font-mono text-primary">{liveCounter}%</Typography>
              <Typography variant="caption" className="text-text-secondary">system health</Typography>
            </div>
            
            {/* Theme Toggle Button */}
            <div className="flex items-center gap-3">
              <Tooltip content={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={toggleTheme}
                  className="p-2!"
                  leftIcon={
                    theme === 'light' ? (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                      </svg>
                    ) : (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="5" />
                        <line x1="12" y1="1" x2="12" y2="3" />
                        <line x1="12" y1="21" x2="12" y2="23" />
                        <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                        <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                        <line x1="1" y1="12" x2="3" y2="12" />
                        <line x1="21" y1="12" x2="23" y2="12" />
                        <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                        <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                      </svg>
                    )
                  }
                />
              </Tooltip>
              
              {/* Refresh Button */}
              <Tooltip content="Refresh all data">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={refreshData}
                  className="p-2!"
                  leftIcon={
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M23 4v6h-6M1 20v-6h6" />
                      <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
                    </svg>
                  }
                />
              </Tooltip>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-350 mx-auto p-6">
        {/* Header with animated gradient */}
        <div className="mb-8 text-center md:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 mb-4">
            <Badge color="primary" size="sm">Interactive Demo</Badge>
            <span className="text-xs text-text-secondary">Stripe-grade UI</span>
          </div>
          <Typography variant="h1" className="bg-linear-to-r from-primary to-secondary bg-clip-text text-transparent">
            Component Test Lab
          </Typography>
          <Typography variant="body" className="text-text-secondary mt-2 max-w-2xl mx-auto md:mx-0">
            Production-ready components with real-time interactivity, theme switching, and micro-animations
          </Typography>
          <Breadcrumb items={breadcrumbItems} />
        </div>

        {/* Tabs Navigation with animation */}
        <TabsNav
          tabs={tabs}
          active={activeTab}
          onChange={(id) => setActiveTab(id as TabId)}
        />

        <Spacer size="lg" />

        {/* ==================== PRIMITIVES TAB ==================== */}
        {activeTab === 'primitives' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Buttons Section with interactive demo */}
            <Card variant="elevated" hoverable>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <Typography variant="h3">Buttons</Typography>
                  <Badge color="secondary">14 variants</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-4">
                  <Button variant="primary" onClick={() => showToast({ message: 'Primary action triggered!', variant: 'success' })}>Primary</Button>
                  <Button variant="secondary" onClick={() => showToast({ message: 'Secondary action', variant: 'info' })}>Secondary</Button>
                  <Button variant="danger" onClick={() => showToast({ message: 'Danger action - destructive', variant: 'error' })}>Danger</Button>
                  <Button variant="success" onClick={() => showToast({ message: 'Success action completed!', variant: 'success' })}>Success</Button>
                  <Button variant="ghost">Ghost</Button>
                  <Button loading>Loading</Button>
                  <Button disabled>Disabled</Button>
                  <Button size="sm">Small</Button>
                  <Button size="lg">Large</Button>
                </div>
              </CardContent>
            </Card>

            {/* Badges Section */}
            <Card variant="elevated">
              <CardHeader>
                <Typography variant="h3">Badges</Typography>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-3">
                  <Badge color="primary">Primary</Badge>
                  <Badge color="secondary">Secondary</Badge>
                  <Badge color="success">Success</Badge>
                  <Badge color="warning">Warning</Badge>
                  <Badge color="danger">Danger</Badge>
                  <Badge color="neutral">Neutral</Badge>
                  <Badge size="sm">Small</Badge>
                  <Badge size="md">Medium</Badge>
                </div>
              </CardContent>
            </Card>

            {/* Avatars Section with interactive hover */}
            <Card variant="elevated">
              <CardHeader>
                <Typography variant="h3">Avatars</Typography>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap items-center gap-4">
                  <div className="transition-transform hover:scale-110 duration-200">
                    <Avatar src="https://via.placeholder.com/40" alt="User" size="sm" />
                  </div>
                  <div className="transition-transform hover:scale-110 duration-200">
                    <Avatar src="https://via.placeholder.com/40" alt="User" size="md" />
                  </div>
                  <div className="transition-transform hover:scale-110 duration-200">
                    <Avatar src="https://via.placeholder.com/40" alt="User" size="lg" />
                  </div>
                  <div className="transition-transform hover:scale-110 duration-200">
                    <Avatar fallback="JD" size="md" />
                  </div>
                  <div className="transition-transform hover:scale-110 duration-200">
                    <Avatar fallback="JD" size="lg" shape="rounded" />
                  </div>
                  <div className="transition-transform hover:scale-110 duration-200">
                    <Avatar fallback="JD" size="lg" shape="square" />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Chips Section */}
            <Card variant="elevated">
              <CardHeader>
                <Typography variant="h3">Chips</Typography>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-3">
                  <Chip label="React" />
                  <Chip label="TypeScript" />
                  <Chip label="Tailwind" onRemove={() => showToast({ message: 'Removed Tailwind chip', variant: 'info' })} />
                  <Chip label="Framer Motion" onRemove={() => showToast({ message: 'Removed Framer Motion chip', variant: 'info' })} />
                </div>
              </CardContent>
            </Card>

            {/* Switch Section with live demo */}
            <Card variant="elevated">
              <CardHeader>
                <Typography variant="h3">Switches</Typography>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Switch
                    label="Enable notifications"
                    checked={true}
                    onChange={(val) => showToast({ message: `Notifications ${val ? 'enabled' : 'disabled'}`, variant: 'success' })}
                  />
                  <Switch
                    label="Dark mode (global toggle available in header)"
                    checked={theme === 'dark'}
                    onChange={toggleTheme}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Alerts Section with dismissible */}
            <Card variant="elevated">
              <CardHeader>
                <Typography variant="h3">Alerts</Typography>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                <Alert variant="success">
                Profile updated successfully!
                </Alert>
                  <Alert variant="warning">Your session will expire soon.</Alert>
                  <Alert variant="danger">Failed to save changes. Please try again.</Alert>
                  <Alert variant="info">New features available. Check them out!</Alert>
                </div>
              </CardContent>
            </Card>

            {/* Skeletons Section */}
            <Card variant="elevated">
              <CardHeader>
                <Typography variant="h3">Skeletons</Typography>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Skeleton width="200px" height="20px" />
                  <Skeleton width="300px" height="20px" />
                  <Skeleton width="100%" height="100px" />
                  <div className="flex gap-3">
                    <Skeleton circle width="40px" height="40px" />
                    <Skeleton circle width="40px" height="40px" />
                    <Skeleton circle width="40px" height="40px" />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Metric Cards Section with interactive hover and animation */}
            <Card variant="elevated">
              <CardHeader>
                <Typography variant="h3">Metric Cards</Typography>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div
                    onMouseEnter={() => animateMetric('Total Students')}
                    className={`transition-all duration-300 ${isHoveringMetric === 'Total Students' ? 'scale-105' : ''}`}
                  >
                    <MetricCard
                      title="Total Students"
                      value={String(Math.floor(Math.random() * 2000) + 1000)}
                      subtitle="Enrolled students"
                      trend={{ value: 12, isPositive: true }}
                    />
                  </div>
                  <div
                    onMouseEnter={() => animateMetric('Average Score')}
                    className={`transition-all duration-300 ${isHoveringMetric === 'Average Score' ? 'scale-105' : ''}`}
                  >
                    <MetricCard
                      title="Average Score"
                      value={`${Math.floor(Math.random() * 30) + 65}%`}
                      subtitle="Enrolled students"
                      trend={{ value: 3.2, isPositive: true }}
                    />
                  </div>
                  <div
                    onMouseEnter={() => animateMetric('At-Risk Students')}
                    className={`transition-all duration-300 ${isHoveringMetric === 'At-Risk Students' ? 'scale-105' : ''}`}
                  >
                    <MetricCard
                      title="At-Risk Students"
                      value={String(Math.floor(Math.random() * 50) + 20)}
                      subtitle="Enrolled students"

                      trend={{ value: 8, isPositive: false }}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Typography Section */}
            <Card variant="elevated">
              <CardHeader>
                <Typography variant="h3">Typography</Typography>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <Typography variant="h1">Heading 1</Typography>
                  <Typography variant="h2">Heading 2</Typography>
                  <Typography variant="h3">Heading 3</Typography>
                  <Typography variant="h4">Heading 4</Typography>
                  <Typography variant="body">Body text: Lorem ipsum dolor sit amet.</Typography>
                  <Typography variant="caption">Caption text: Small helper text</Typography>
                  <Typography variant="label">Label text: Form field labels</Typography>
                </div>
              </CardContent>
            </Card>

            {/* Divider Section */}
            <Card variant="elevated">
              <CardHeader>
                <Typography variant="h3">Dividers</Typography>
              </CardHeader>
              <CardContent>
                <div>
                  <p>Content above divider</p>
                  <Divider />
                  <p>Content below divider</p>
                  <Divider orientation="vertical" className="mx-4" />
                  <span>Inline with vertical divider</span>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* ==================== FORMS TAB ==================== */}
        {activeTab === 'forms' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Card variant="elevated" hoverable>
              <CardHeader>
                <Typography variant="h3">Form Demo</Typography>
                <Typography variant="caption" className="text-text-secondary">Real-time validation & submission</Typography>
              </CardHeader>
              <CardContent>
                <Form
                  initialValues={{
                    name: '',
                    email: '',
                    bio: '',
                    notifications: false,
                    plan: 'basic',
                    priceRange: 50,
                    interests: [] as string[],
                  }}
                  validationSchema={{
                    name: (value: string) => !value ? 'Name is required' : undefined,
                    email: (value: string) => !value ? 'Email is required' : undefined,
                  }}
                  onSubmit={(values) => {
                    console.log('Form submitted:', values);
                    showToast({ message: 'Form submitted successfully!', variant: 'success' });
                  }}
                >
                  <TextField name="name" label="Full Name" />
                  <TextField name="email" label="Email Address" type="email" />
                  <TextArea name="bio" label="Biography" rows={3} />
                  <Checkbox name="notifications" label="Receive email notifications" checked={false} onChange={function (val: any): void {
                                    throw new Error('Function not implemented.');
                                } } />
                  
                  <Typography variant="label" className="block mb-2">Subscription Plan</Typography>
                  <Radio name="plan" value="basic" label="Basic" />
                  <Radio name="plan" value="pro" label="Pro" />
                  <Radio name="plan" value="enterprise" label="Enterprise" />
                  
                  <RangeSlider
                    name="priceRange"
                    label="Price Range"
                    min={0}
                    max={100}
                    step={5}
                  />
                  
                  <MultiSelect
                    name="interests"
                    label="Areas of Interest"
                    options={['Mathematics', 'Science', 'Literature', 'History', 'Art']}
                  />
                  
                  <Spacer size="lg" />
                  <Button type="submit" variant="primary" fullWidth>
                    Submit Form
                  </Button>
                </Form>
              </CardContent>
            </Card>
          </div>
        )}

        {/* ==================== CHARTS TAB ==================== */}
        {activeTab === 'charts' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Card variant="elevated">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <Typography variant="h3">Bar Chart</Typography>
                  <Button variant="ghost" size="sm" onClick={refreshData}>Animate</Button>
                </div>
              </CardHeader>
              <CardContent>
                <BarChart data={chartData} />
              </CardContent>
            </Card>

            <Card variant="elevated">
              <CardHeader>
                <Typography variant="h3">Line Chart</Typography>
              </CardHeader>
              <CardContent>
                <LineChart data={chartData} height={300} />
              </CardContent>
            </Card>

            <Card variant="elevated">
              <CardHeader>
                <Typography variant="h3">Pie Chart</Typography>
              </CardHeader>
              <CardContent>
                <PieChart data={pieData} />
              </CardContent>
            </Card>

            <Card variant="elevated">
              <CardHeader>
                <Typography variant="h3">Mini KPI Chart</Typography>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <Typography variant="body" className="mb-2">Weekly Performance Trend</Typography>
                    <MiniKPIChart data={kpiData} />
                  </div>
                  <div>
                    <Typography variant="body" className="mb-2">With Custom Color (Success)</Typography>
                    <MiniKPIChart data={kpiData} color="var(--color-success)" />
                  </div>
                  <div>
                    <Typography variant="body" className="mb-2">With Custom Color (Danger)</Typography>
                    <MiniKPIChart data={kpiData.slice().reverse()} color="var(--color-danger)" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card variant="elevated">
              <CardHeader>
                <Typography variant="h3">Funnel Chart</Typography>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <div className="text-center text-text-secondary p-8 bg-surface-1 rounded">
                    Funnel Chart Component (if available)
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* ==================== OVERLAYS TAB ==================== */}
        {activeTab === 'overlays' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Card variant="elevated">
              <CardHeader>
                <Typography variant="h3">Modals & Drawers</Typography>
              </CardHeader>
              <CardContent>
                <div className="flex gap-4">
                  <Button onClick={() => setModalOpen(true)}>Open Modal</Button>
                  <Button onClick={() => setDrawerOpen(true)}>Open Drawer</Button>
                </div>
              </CardContent>
            </Card>

            <Card variant="elevated">
              <CardHeader>
                <Typography variant="h3">Tooltips</Typography>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-8">
                  <Tooltip content="Top tooltip">
                    <Button variant="secondary">Hover me (Top)</Button>
                  </Tooltip>
                  <Tooltip content="Bottom tooltip" position="bottom">
                    <Button variant="secondary">Hover me (Bottom)</Button>
                  </Tooltip>
                  <Tooltip content="Left tooltip" position="left">
                    <Button variant="secondary">Hover me (Left)</Button>
                  </Tooltip>
                  <Tooltip content="Right tooltip" position="right">
                    <Button variant="secondary">Hover me (Right)</Button>
                  </Tooltip>
                </div>
              </CardContent>
            </Card>

            <Card variant="elevated">
              <CardHeader>
                <Typography variant="h3">Popovers</Typography>
              </CardHeader>
              <CardContent>
                <Popover
                  trigger={<Button variant="secondary">Click me</Button>}
                >
                  <div className="p-3 min-w-50">
                    <Typography variant="body" className="font-semibold mb-2">
                      Popover Content
                    </Typography>
                    <Typography variant="caption">
                      This is a popover. Click outside to close.
                    </Typography>
                    <div className="mt-3">
                      <Button size="sm" variant="primary">Action</Button>
                    </div>
                  </div>
                </Popover>
              </CardContent>
            </Card>

            <Card variant="elevated">
              <CardHeader>
                <Typography variant="h3">Toast Notifications</Typography>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-4">
                  <Button onClick={() => showToast({ message: 'Success message!', variant: 'success' })}>
                    Success Toast
                  </Button>
                  <Button onClick={() => showToast({ message: 'Error occurred!', variant: 'error' })}>
                    Error Toast
                  </Button>
                  <Button onClick={() => showToast({ message: 'Warning: Check your input', variant: 'warning' })}>
                    Warning Toast
                  </Button>
                  <Button onClick={() => showToast({ message: 'Info: New update available', variant: 'info' })}>
                    Info Toast
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Modal
              open={modalOpen}
              onClose={() => setModalOpen(false)}
              title="Modal Example"
            >
              <Typography variant="body">
                This is a modal dialog. It traps focus and can be closed by clicking outside or pressing ESC.
              </Typography>
              <div className="mt-4 flex justify-end">
                <Button onClick={() => setModalOpen(false)}>Close</Button>
              </div>
            </Modal>

            <Drawer
              open={drawerOpen}
              onClose={() => setDrawerOpen(false)}
              position="right"
            >
              <div className="p-4">
                <Typography variant="h4">Drawer Content</Typography>
                <Spacer size="md" />
                <Typography variant="body">
                  This drawer slides in from the right. Click outside or press ESC to close.
                </Typography>
                <Spacer size="lg" />
                <Button onClick={() => setDrawerOpen(false)}>Close Drawer</Button>
              </div>
            </Drawer>
          </div>
        )}

        {/* ==================== TABLES TAB ==================== */}
        {activeTab === 'tables' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Card variant="elevated">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <Typography variant="h3">Data Table</Typography>
                  <Button variant="ghost" size="sm" onClick={refreshData}>Refresh Data</Button>
                </div>
              </CardHeader>
              <CardContent>
                <Table
                  columns={tableColumns}
                  data={tableData}
                  pageSize={5}
                />
              </CardContent>
            </Card>

            <Card variant="elevated">
              <CardHeader>
                <Typography variant="h3">Timeline</Typography>
              </CardHeader>
              <CardContent>
                <Timeline items={timelineItems} />
              </CardContent>
            </Card>

            <Card variant="elevated">
              <CardHeader>
                <Typography variant="h3">Context Toolbar Demo</Typography>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex gap-2">
                    {['Item 1', 'Item 2', 'Item 3'].map((item) => (
                      <Button
                        key={item}
                        variant={selectedItems.includes(item) ? 'primary' : 'secondary'}
                        onClick={() => {
                          setSelectedItems(prev =>
                            prev.includes(item)
                              ? prev.filter(i => i !== item)
                              : [...prev, item]
                          );
                        }}
                      >
                        {item}
                      </Button>
                    ))}
                  </div>
                  <Typography variant="caption">
                    Selected: {selectedItems.length} items
                  </Typography>
                </div>
              </CardContent>
            </Card>

            <ContextToolbar
              visible={selectedItems.length > 0}
              actions={
                <div className="flex gap-2">
                  <Button size="sm" variant="primary" onClick={() => {
                    showToast({ message: `Bulk action on ${selectedItems.length} items`, variant: 'success' });
                    setSelectedItems([]);
                  }}>
                    Bulk Action
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => setSelectedItems([])}>
                    Clear Selection
                  </Button>
                </div>
              }
            />
          </div>
        )}

        {/* ==================== NAVIGATION TAB ==================== */}
        {activeTab === 'navigation' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Card variant="elevated">
              <CardHeader>
                <Typography variant="h3">Stepper</Typography>
              </CardHeader>
              <CardContent>
                <Stepper steps={stepperSteps} current={stepperCurrent} />
                <div className="mt-6 flex justify-between">
                  <Button
                    disabled={stepperCurrent === 0}
                    onClick={() => setStepperCurrent(prev => prev - 1)}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="primary"
                    disabled={stepperCurrent === stepperSteps.length - 1}
                    onClick={() => setStepperCurrent(prev => prev + 1)}
                  >
                    Next
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card variant="elevated">
              <CardHeader>
                <Typography variant="h3">Breadcrumb</Typography>
              </CardHeader>
              <CardContent>
                <Breadcrumb items={breadcrumbItems} />
              </CardContent>
            </Card>

            <Card variant="elevated">
              <CardHeader>
                <Typography variant="h3">Tabs Navigation</Typography>
              </CardHeader>
              <CardContent>
                <TabsNav
                  tabs={[
                    { id: 'tab1', label: 'Tab 1' },
                    { id: 'tab2', label: 'Tab 2' },
                    { id: 'tab3', label: 'Tab 3' },
                  ]}
                  defaultActive="tab1"
                  onChange={(id) => console.log('Tab changed:', id)}
                />
                <div className="mt-4 p-4 bg-surface-1 rounded">
                  <Typography variant="body">Content for selected tab</Typography>
                </div>
              </CardContent>
            </Card>

            <Card variant="elevated">
              <CardHeader>
                <Typography variant="h3">Context Toolbar (Persistent Demo)</Typography>
              </CardHeader>
              <CardContent>
                <Typography variant="body">
                  Select items above in the Tables tab to see the ContextToolbar appear at the bottom.
                  This demonstrates the floating action bar pattern.
                </Typography>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};