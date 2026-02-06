import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import db from '@/lib/shared/kliv-database.js';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Plus,
  Search,
  Filter,
  MoreHorizontal,
  Edit,
  Trash,
  Eye,
  Download,
  AlertTriangle,
} from 'lucide-react';
import RiskForm from '@/components/risks/RiskForm';
import { toast } from 'sonner';

const RiskManagement = () => {
  const [showForm, setShowForm] = useState(false);
  const [editingRisk, setEditingRisk] = useState<any>(null);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const queryClient = useQueryClient();

  const { data: risks = [], isLoading } = useQuery({
    queryKey: ['risks'],
    queryFn: async () => {
      const result = await db.query('risks', {});
      console.log('Risks fetched:', result);
      return result || [];
    },
  });

  const createMutation = useMutation({
    mutationFn: async (risk: any) => {
      return await db.insert('risks', risk);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['risks'] });
      setShowForm(false);
      toast.success('Risk created successfully');
    },
    onError: (error) => {
      console.error('Create error:', error);
      toast.error('Failed to create risk');
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (risk: any) => {
      const { _row_id, ...data } = risk;
      return await db.update('risks', { _row_id: `eq.${_row_id}` }, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['risks'] });
      setEditingRisk(null);
      toast.success('Risk updated successfully');
    },
    onError: (error) => {
      console.error('Update error:', error);
      toast.error('Failed to update risk');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return await db.delete('risks', { _row_id: `eq.${id}` });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['risks'] });
      toast.success('Risk deleted successfully');
    },
    onError: (error) => {
      console.error('Delete error:', error);
      toast.error('Failed to delete risk');
    },
  });

  const handleSubmit = (risk: any) => {
    if (editingRisk) {
      updateMutation.mutate({ ...risk, _row_id: editingRisk._row_id });
    } else {
      createMutation.mutate(risk);
    }
  };

  const filteredRisks = risks.filter((risk: any) => {
    const matchesSearch = risk.title?.toLowerCase().includes(search.toLowerCase()) ||
      risk.description?.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || risk.category === categoryFilter;
    const matchesStatus = statusFilter === 'all' || risk.status === statusFilter;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const exportToCSV = () => {
    const headers = ['Title', 'Category', 'Likelihood', 'Impact', 'Score', 'Status', 'Owner', 'Due Date'];
    const csvData = filteredRisks.map((r: any) => [
      r.title,
      r.category,
      r.likelihood,
      r.impact,
      r.risk_score,
      r.status,
      r.owner || '',
      r.due_date || '',
    ]);
    
    const csv = [headers, ...csvData].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `risks_export_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    toast.success('Risks exported to CSV');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <AlertTriangle className="w-6 h-6 text-orange-400" />
            Risk Management
          </h1>
          <p className="text-muted-foreground">Identify, assess, and mitigate organizational risks</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={exportToCSV}>
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button className="gradient-primary" onClick={() => setShowForm(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Add Risk
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-card rounded-xl p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search risks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-full md:w-48">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="operational">Operational</SelectItem>
              <SelectItem value="financial">Financial</SelectItem>
              <SelectItem value="cyber">Cyber Security</SelectItem>
              <SelectItem value="legal">Legal & Regulatory</SelectItem>
              <SelectItem value="strategic">Strategic</SelectItem>
              <SelectItem value="reputational">Reputational</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full md:w-48">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="open">Open</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="mitigated">Mitigated</SelectItem>
              <SelectItem value="closed">Closed</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Risk Table */}
      <div className="glass-card rounded-xl overflow-hidden">
        <table className="data-table">
          <thead>
            <tr>
              <th>Risk</th>
              <th>Category</th>
              <th>Likelihood</th>
              <th>Impact</th>
              <th>Score</th>
              <th>Status</th>
              <th>Owner</th>
              <th>Due Date</th>
              <th className="w-12"></th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={9} className="text-center py-8">Loading...</td>
              </tr>
            ) : filteredRisks.length > 0 ? (
              filteredRisks.map((risk: any) => (
                <tr key={risk._row_id}>
                  <td>
                    <div>
                      <p className="font-medium">{risk.title}</p>
                      {risk.description && (
                        <p className="text-sm text-muted-foreground line-clamp-1">{risk.description}</p>
                      )}
                    </div>
                  </td>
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
                  <td>{risk.owner || '-'}</td>
                  <td>{risk.due_date || '-'}</td>
                  <td>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => setEditingRisk(risk)}>
                          <Edit className="w-4 h-4 mr-2" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          className="text-red-400"
                          onClick={() => deleteMutation.mutate(risk._row_id)}
                        >
                          <Trash className="w-4 h-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={9} className="text-center py-8">
                  <div className="flex flex-col items-center gap-2">
                    <AlertTriangle className="w-8 h-8 text-muted-foreground" />
                    <p className="text-muted-foreground">No risks found</p>
                    <Button variant="outline" size="sm" onClick={() => setShowForm(true)}>
                      Add your first risk
                    </Button>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Risk Form Modal */}
      <RiskForm
        open={showForm || !!editingRisk}
        onClose={() => {
          setShowForm(false);
          setEditingRisk(null);
        }}
        onSubmit={handleSubmit}
        initialData={editingRisk}
      />
    </div>
  );
};

export default RiskManagement;
