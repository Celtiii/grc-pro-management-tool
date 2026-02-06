import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import db from '@/lib/shared/kliv-database.js';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  BarChart,
  Download,
  FileText,
  PieChart as PieChartIcon,
  Calendar,
  Filter,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart as RechartsBar,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from 'recharts';
import { toast } from 'sonner';

const Reports = () => {
  const [reportType, setReportType] = useState('risk');
  const [dateRange, setDateRange] = useState('all');

  const { data: risks = [] } = useQuery({
    queryKey: ['risks'],
    queryFn: async () => {
      const result = await db.query('risks', {});
      return result || [];
    },
  });

  const { data: policies = [] } = useQuery({
    queryKey: ['policies'],
    queryFn: async () => {
      const result = await db.query('policies', {});
      return result || [];
    },
  });

  const { data: frameworks = [] } = useQuery({
    queryKey: ['compliance_frameworks'],
    queryFn: async () => {
      const result = await db.query('compliance_frameworks', {});
      return result || [];
    },
  });

  const { data: audits = [] } = useQuery({
    queryKey: ['audits'],
    queryFn: async () => {
      const result = await db.query('audits', {});
      return result || [];
    },
  });

  // Risk data
  const riskByCategory = risks.reduce((acc: any, risk: any) => {
    acc[risk.category] = (acc[risk.category] || 0) + 1;
    return acc;
  }, {});

  const riskByStatus = risks.reduce((acc: any, risk: any) => {
    acc[risk.status] = (acc[risk.status] || 0) + 1;
    return acc;
  }, {});

  const riskBySeverity = {
    critical: risks.filter((r: any) => r.risk_score >= 20).length,
    high: risks.filter((r: any) => r.risk_score >= 12 && r.risk_score < 20).length,
    medium: risks.filter((r: any) => r.risk_score >= 6 && r.risk_score < 12).length,
    low: risks.filter((r: any) => r.risk_score < 6).length,
  };

  const categoryData = Object.entries(riskByCategory).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value,
  }));

  const statusData = Object.entries(riskByStatus).map(([name, value]) => ({
    name: name.replace('_', ' ').charAt(0).toUpperCase() + name.replace('_', ' ').slice(1),
    value,
  }));

  const severityData = [
    { name: 'Critical', value: riskBySeverity.critical, color: '#ef4444' },
    { name: 'High', value: riskBySeverity.high, color: '#f97316' },
    { name: 'Medium', value: riskBySeverity.medium, color: '#eab308' },
    { name: 'Low', value: riskBySeverity.low, color: '#22c55e' },
  ];

  // Compliance data
  const complianceData = frameworks.map((f: any) => ({
    name: f.name,
    compliant: f.compliant_controls || 0,
    gaps: (f.total_controls || 0) - (f.compliant_controls || 0),
  }));

  const COLORS = ['#3b82f6', '#f97316', '#22c55e', '#8b5cf6', '#ef4444', '#eab308'];

  const exportReport = (format: 'csv' | 'json') => {
    let data: any;
    let filename: string;

    if (reportType === 'risk') {
      data = risks;
      filename = `risk_report_${new Date().toISOString().split('T')[0]}`;
    } else if (reportType === 'compliance') {
      data = frameworks;
      filename = `compliance_report_${new Date().toISOString().split('T')[0]}`;
    } else if (reportType === 'policy') {
      data = policies;
      filename = `policy_report_${new Date().toISOString().split('T')[0]}`;
    } else {
      data = audits;
      filename = `audit_report_${new Date().toISOString().split('T')[0]}`;
    }

    if (format === 'csv') {
      if (data.length === 0) {
        toast.error('No data to export');
        return;
      }
      const headers = Object.keys(data[0]).filter(k => !k.startsWith('_'));
      const csvData = data.map((row: any) => 
        headers.map(h => JSON.stringify(row[h] || '')).join(',')
      );
      const csv = [headers.join(','), ...csvData].join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${filename}.csv`;
      a.click();
    } else {
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${filename}.json`;
      a.click();
    }
    toast.success(`Report exported as ${format.toUpperCase()}`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <BarChart className="w-6 h-6 text-indigo-400" />
            Reports & Analytics
          </h1>
          <p className="text-muted-foreground">Generate and export comprehensive GRC reports</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={() => exportReport('csv')}>
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
          <Button variant="outline" onClick={() => exportReport('json')}>
            <Download className="w-4 h-4 mr-2" />
            Export JSON
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-card rounded-xl p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <Select value={reportType} onValueChange={setReportType}>
            <SelectTrigger className="w-full md:w-48">
              <FileText className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Report Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="risk">Risk Report</SelectItem>
              <SelectItem value="compliance">Compliance Report</SelectItem>
              <SelectItem value="policy">Policy Report</SelectItem>
              <SelectItem value="audit">Audit Report</SelectItem>
            </SelectContent>
          </Select>
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-full md:w-48">
              <Calendar className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Date Range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Time</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
              <SelectItem value="quarter">This Quarter</SelectItem>
              <SelectItem value="year">This Year</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Report Content */}
      {reportType === 'risk' && (
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="glass-card rounded-xl p-4 text-center">
              <p className="text-3xl font-bold">{risks.length}</p>
              <p className="text-sm text-muted-foreground">Total Risks</p>
            </div>
            <div className="glass-card rounded-xl p-4 text-center">
              <p className="text-3xl font-bold text-red-400">{riskBySeverity.critical}</p>
              <p className="text-sm text-muted-foreground">Critical</p>
            </div>
            <div className="glass-card rounded-xl p-4 text-center">
              <p className="text-3xl font-bold text-orange-400">{riskBySeverity.high}</p>
              <p className="text-sm text-muted-foreground">High</p>
            </div>
            <div className="glass-card rounded-xl p-4 text-center">
              <p className="text-3xl font-bold text-green-400">
                {risks.filter((r: any) => r.status === 'closed' || r.status === 'mitigated').length}
              </p>
              <p className="text-sm text-muted-foreground">Mitigated</p>
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="glass-card rounded-xl p-6">
              <h3 className="text-lg font-semibold mb-4">Risks by Severity</h3>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={severityData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {severityData.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="glass-card rounded-xl p-6">
              <h3 className="text-lg font-semibold mb-4">Risks by Category</h3>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="value"
                    label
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
            </div>

            <div className="glass-card rounded-xl p-6">
              <h3 className="text-lg font-semibold mb-4">Risks by Status</h3>
              <ResponsiveContainer width="100%" height={250}>
                <RechartsBar data={statusData}>
                  <XAxis dataKey="name" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                  <YAxis tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                  <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </RechartsBar>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {reportType === 'compliance' && (
        <div className="space-y-6">
          {/* Summary */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="glass-card rounded-xl p-4 text-center">
              <p className="text-3xl font-bold">{frameworks.length}</p>
              <p className="text-sm text-muted-foreground">Frameworks</p>
            </div>
            <div className="glass-card rounded-xl p-4 text-center">
              <p className="text-3xl font-bold">
                {frameworks.reduce((sum: number, f: any) => sum + (f.total_controls || 0), 0)}
              </p>
              <p className="text-sm text-muted-foreground">Total Controls</p>
            </div>
            <div className="glass-card rounded-xl p-4 text-center">
              <p className="text-3xl font-bold text-green-400">
                {frameworks.reduce((sum: number, f: any) => sum + (f.compliant_controls || 0), 0)}
              </p>
              <p className="text-sm text-muted-foreground">Compliant</p>
            </div>
            <div className="glass-card rounded-xl p-4 text-center">
              <p className="text-3xl font-bold text-red-400">
                {frameworks.reduce((sum: number, f: any) => 
                  sum + ((f.total_controls || 0) - (f.compliant_controls || 0)), 0
                )}
              </p>
              <p className="text-sm text-muted-foreground">Gaps</p>
            </div>
          </div>

          {/* Compliance Chart */}
          <div className="glass-card rounded-xl p-6">
            <h3 className="text-lg font-semibold mb-4">Compliance by Framework</h3>
            <ResponsiveContainer width="100%" height={300}>
              <RechartsBar data={complianceData}>
                <XAxis dataKey="name" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                />
                <Legend />
                <Bar dataKey="compliant" name="Compliant" fill="#22c55e" stackId="a" />
                <Bar dataKey="gaps" name="Gaps" fill="#ef4444" stackId="a" />
              </RechartsBar>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {reportType === 'policy' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="glass-card rounded-xl p-4 text-center">
              <p className="text-3xl font-bold">{policies.length}</p>
              <p className="text-sm text-muted-foreground">Total Policies</p>
            </div>
            <div className="glass-card rounded-xl p-4 text-center">
              <p className="text-3xl font-bold text-green-400">
                {policies.filter((p: any) => p.status === 'approved').length}
              </p>
              <p className="text-sm text-muted-foreground">Approved</p>
            </div>
            <div className="glass-card rounded-xl p-4 text-center">
              <p className="text-3xl font-bold text-yellow-400">
                {policies.filter((p: any) => p.status === 'draft').length}
              </p>
              <p className="text-sm text-muted-foreground">Drafts</p>
            </div>
            <div className="glass-card rounded-xl p-4 text-center">
              <p className="text-3xl font-bold text-blue-400">
                {policies.filter((p: any) => p.status === 'pending_review').length}
              </p>
              <p className="text-sm text-muted-foreground">Pending Review</p>
            </div>
          </div>

          <div className="glass-card rounded-xl overflow-hidden">
            <div className="p-4 border-b border-border">
              <h3 className="font-semibold">Policy Summary</h3>
            </div>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Policy</th>
                  <th>Category</th>
                  <th>Version</th>
                  <th>Status</th>
                  <th>Owner</th>
                </tr>
              </thead>
              <tbody>
                {policies.length > 0 ? policies.map((policy: any) => (
                  <tr key={policy._row_id}>
                    <td className="font-medium">{policy.title}</td>
                    <td className="capitalize">{policy.category}</td>
                    <td>{policy.version || '1.0'}</td>
                    <td>
                      <span className={`status-badge ${
                        policy.status === 'approved' ? 'risk-low' :
                        policy.status === 'draft' ? 'risk-medium' :
                        'bg-blue-500/20 text-blue-400'
                      }`}>
                        {policy.status?.replace('_', ' ')}
                      </span>
                    </td>
                    <td>{policy.owner || '-'}</td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={5} className="text-center py-8 text-muted-foreground">
                      No policies found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {reportType === 'audit' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="glass-card rounded-xl p-4 text-center">
              <p className="text-3xl font-bold">{audits.length}</p>
              <p className="text-sm text-muted-foreground">Total Audits</p>
            </div>
            <div className="glass-card rounded-xl p-4 text-center">
              <p className="text-3xl font-bold text-green-400">
                {audits.filter((a: any) => a.status === 'completed').length}
              </p>
              <p className="text-sm text-muted-foreground">Completed</p>
            </div>
            <div className="glass-card rounded-xl p-4 text-center">
              <p className="text-3xl font-bold text-blue-400">
                {audits.filter((a: any) => a.status === 'in_progress').length}
              </p>
              <p className="text-sm text-muted-foreground">In Progress</p>
            </div>
            <div className="glass-card rounded-xl p-4 text-center">
              <p className="text-3xl font-bold text-yellow-400">
                {audits.reduce((sum: number, a: any) => sum + (a.findings_count || 0), 0)}
              </p>
              <p className="text-sm text-muted-foreground">Total Findings</p>
            </div>
          </div>

          <div className="glass-card rounded-xl overflow-hidden">
            <div className="p-4 border-b border-border">
              <h3 className="font-semibold">Audit Summary</h3>
            </div>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Audit</th>
                  <th>Type</th>
                  <th>Framework</th>
                  <th>Findings</th>
                  <th>Score</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {audits.length > 0 ? audits.map((audit: any) => (
                  <tr key={audit._row_id}>
                    <td className="font-medium">{audit.title}</td>
                    <td className="capitalize">{audit.audit_type}</td>
                    <td>{audit.framework || '-'}</td>
                    <td>{audit.findings_count || 0}</td>
                    <td>{audit.score ? `${audit.score}%` : '-'}</td>
                    <td>
                      <span className={`status-badge ${
                        audit.status === 'completed' ? 'risk-low' :
                        audit.status === 'in_progress' ? 'bg-blue-500/20 text-blue-400' :
                        'risk-medium'
                      }`}>
                        {audit.status?.replace('_', ' ')}
                      </span>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-muted-foreground">
                      No audits found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;
