import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import db from '@/lib/shared/kliv-database.js';
import {
  AlertTriangle,
  Shield,
  FileText,
  CheckCircle,
  Clock,
  Activity,
} from 'lucide-react';
import StatCard from '@/components/dashboard/StatCard';
import RiskHeatMap from '@/components/dashboard/RiskHeatMap';
import ComplianceGauge from '@/components/dashboard/ComplianceGauge';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, LineChart, Line, AreaChart, Area } from 'recharts';

const Dashboard = () => {
  // Fetch risks
  const { data: risks = [] } = useQuery({
    queryKey: ['risks'],
    queryFn: async () => {
      const result = await db.query('risks', {});
      console.log('Risks loaded:', result);
      return result || [];
    },
  });

  // Fetch policies
  const { data: policies = [] } = useQuery({
    queryKey: ['policies'],
    queryFn: async () => {
      const result = await db.query('policies', {});
      return result || [];
    },
  });

  // Fetch compliance frameworks
  const { data: frameworks = [] } = useQuery({
    queryKey: ['compliance_frameworks'],
    queryFn: async () => {
      const result = await db.query('compliance_frameworks', {});
      return result || [];
    },
  });

  // Fetch incidents
  const { data: incidents = [] } = useQuery({
    queryKey: ['incidents'],
    queryFn: async () => {
      const result = await db.query('incidents', {});
      return result || [];
    },
  });

  // Calculate risk heat map
  const riskCounts = Array(5).fill(null).map(() => Array(5).fill(0));
  risks.forEach((risk: any) => {
    const l = Math.min(Math.max(risk.likelihood - 1, 0), 4);
    const i = Math.min(Math.max(risk.impact - 1, 0), 4);
    riskCounts[i][l]++;
  });

  // Risk by category
  const riskCategories = risks.reduce((acc: any, risk: any) => {
    acc[risk.category] = (acc[risk.category] || 0) + 1;
    return acc;
  }, {});

  const categoryData = Object.entries(riskCategories).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value,
  }));

  const COLORS = ['#3b82f6', '#f97316', '#22c55e', '#8b5cf6', '#ef4444'];

  // Risk by status
  const statusCounts = risks.reduce((acc: any, risk: any) => {
    acc[risk.status] = (acc[risk.status] || 0) + 1;
    return acc;
  }, {});

  const statusData = [
    { name: 'Open', value: statusCounts['open'] || 0 },
    { name: 'In Progress', value: statusCounts['in_progress'] || 0 },
    { name: 'Mitigated', value: statusCounts['mitigated'] || 0 },
    { name: 'Closed', value: statusCounts['closed'] || 0 },
  ];

  // Top risks by score
  const topRisks = [...risks]
    .sort((a: any, b: any) => b.risk_score - a.risk_score)
    .slice(0, 5);

  // Overall compliance
  const totalControls = frameworks.reduce((sum: number, f: any) => sum + (f.total_controls || 0), 0);
  const compliantControls = frameworks.reduce((sum: number, f: any) => sum + (f.compliant_controls || 0), 0);
  const overallCompliance = totalControls > 0 ? Math.round((compliantControls / totalControls) * 100) : 0;

  // Trend data (mock - in production this would come from historical data)
  const trendData = [
    { month: 'Jul', risks: 12, incidents: 3 },
    { month: 'Aug', risks: 15, incidents: 5 },
    { month: 'Sep', risks: 18, incidents: 4 },
    { month: 'Oct', risks: 14, incidents: 2 },
    { month: 'Nov', risks: 16, incidents: 3 },
    { month: 'Dec', risks: risks.length, incidents: incidents.length },
  ];

  const openIncidents = incidents.filter((i: any) => i.status === 'open').length;
  const approvedPolicies = policies.filter((p: any) => p.status === 'approved').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Overview of your GRC posture</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Clock className="w-4 h-4" />
          Last updated: {new Date().toLocaleString()}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Risks"
          value={risks.length}
          change={8}
          icon={<AlertTriangle className="w-5 h-5 text-white" />}
          iconBg="gradient-warning"
        />
        <StatCard
          title="Compliance Score"
          value={`${overallCompliance}%`}
          change={5}
          icon={<Shield className="w-5 h-5 text-white" />}
          iconBg="gradient-success"
        />
        <StatCard
          title="Active Policies"
          value={approvedPolicies}
          change={0}
          icon={<FileText className="w-5 h-5 text-white" />}
          iconBg="gradient-primary"
        />
        <StatCard
          title="Open Incidents"
          value={openIncidents}
          change={-12}
          icon={<Activity className="w-5 h-5 text-white" />}
          iconBg="gradient-danger"
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Risk Heat Map */}
        <RiskHeatMap riskCounts={riskCounts} />

        {/* Compliance Gauges */}
        <div className="glass-card rounded-xl p-6">
          <h3 className="text-lg font-semibold mb-6">Compliance Status</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <ComplianceGauge percentage={85} label="ISO 27001" size="sm" />
            <ComplianceGauge percentage={72} label="GDPR" size="sm" />
            <ComplianceGauge percentage={90} label="SOX" size="sm" />
            <ComplianceGauge percentage={65} label="HIPAA" size="sm" />
          </div>
          <div className="mt-6 pt-4 border-t border-border">
            <div className="flex items-center justify-center gap-2">
              <ComplianceGauge percentage={overallCompliance} label="Overall Compliance" size="md" />
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Risk by Category */}
        <div className="glass-card rounded-xl p-6">
          <h3 className="text-lg font-semibold mb-4">Risks by Category</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={categoryData.length > 0 ? categoryData : [{ name: 'No Data', value: 1 }]}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={2}
                dataKey="value"
              >
                {categoryData.map((_, index) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap gap-3 justify-center mt-2">
            {categoryData.map((cat, i) => (
              <div key={cat.name} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                <span className="text-xs text-muted-foreground">{cat.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Risk Status */}
        <div className="glass-card rounded-xl p-6">
          <h3 className="text-lg font-semibold mb-4">Risks by Status</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={statusData} layout="vertical">
              <XAxis type="number" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
              <YAxis type="category" dataKey="name" tick={{ fill: 'hsl(var(--muted-foreground))' }} width={80} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                }}
              />
              <Bar dataKey="value" fill="#3b82f6" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Trend Chart */}
        <div className="glass-card rounded-xl p-6">
          <h3 className="text-lg font-semibold mb-4">Risk & Incident Trends</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={trendData}>
              <XAxis dataKey="month" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
              <YAxis tick={{ fill: 'hsl(var(--muted-foreground))' }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                }}
              />
              <Area type="monotone" dataKey="risks" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} />
              <Area type="monotone" dataKey="incidents" stroke="#ef4444" fill="#ef4444" fillOpacity={0.2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Risks Table */}
      <div className="glass-card rounded-xl overflow-hidden">
        <div className="p-6 border-b border-border">
          <h3 className="text-lg font-semibold">Top Risks by Score</h3>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Risk</th>
              <th>Category</th>
              <th>Likelihood</th>
              <th>Impact</th>
              <th>Score</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {topRisks.length > 0 ? topRisks.map((risk: any) => (
              <tr key={risk._row_id}>
                <td className="font-medium">{risk.title}</td>
                <td className="capitalize">{risk.category}</td>
                <td>{risk.likelihood}/5</td>
                <td>{risk.impact}/5</td>
                <td>
                  <span className={`status-badge ${
                    risk.risk_score >= 20 ? 'risk-critical' :
                    risk.risk_score >= 12 ? 'risk-high' :
                    risk.risk_score >= 6 ? 'risk-medium' : 'risk-low'
                  }`}>
                    {risk.risk_score}
                  </span>
                </td>
                <td>
                  <span className={`status-badge ${
                    risk.status === 'closed' ? 'risk-low' :
                    risk.status === 'mitigated' ? 'risk-medium' :
                    risk.status === 'in_progress' ? 'bg-blue-500/20 text-blue-400' :
                    'risk-high'
                  }`}>
                    {risk.status.replace('_', ' ')}
                  </span>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan={6} className="text-center text-muted-foreground py-8">
                  No risks recorded yet. Add risks in the Risk Management module.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Dashboard;
