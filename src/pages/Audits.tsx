import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import db from '@/lib/shared/kliv-database.js';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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
  Shield,
  Search,
  MoreHorizontal,
  Edit,
  Trash,
  Calendar,
  User,
  CheckCircle,
  Clock,
  PlayCircle,
} from 'lucide-react';
import { toast } from 'sonner';

const Audits = () => {
  const [showForm, setShowForm] = useState(false);
  const [editingAudit, setEditingAudit] = useState<any>(null);
  const [search, setSearch] = useState('');
  const queryClient = useQueryClient();

  const { data: audits = [], isLoading } = useQuery({
    queryKey: ['audits'],
    queryFn: async () => {
      const result = await db.query('audits', {});
      console.log('Audits loaded:', result);
      return result || [];
    },
  });

  const createMutation = useMutation({
    mutationFn: async (audit: any) => {
      return await db.insert('audits', audit);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['audits'] });
      setShowForm(false);
      toast.success('Audit created successfully');
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (audit: any) => {
      const { _row_id, ...data } = audit;
      return await db.update('audits', { _row_id: `eq.${_row_id}` }, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['audits'] });
      setEditingAudit(null);
      toast.success('Audit updated successfully');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return await db.delete('audits', { _row_id: `eq.${id}` });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['audits'] });
      toast.success('Audit deleted successfully');
    },
  });

  const filteredAudits = audits.filter((audit: any) =>
    audit.title?.toLowerCase().includes(search.toLowerCase())
  );

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-400" />;
      case 'in_progress':
        return <PlayCircle className="w-4 h-4 text-blue-400" />;
      default:
        return <Clock className="w-4 h-4 text-yellow-400" />;
    }
  };

  const stats = {
    total: audits.length,
    planned: audits.filter((a: any) => a.status === 'planned').length,
    inProgress: audits.filter((a: any) => a.status === 'in_progress').length,
    completed: audits.filter((a: any) => a.status === 'completed').length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Shield className="w-6 h-6 text-purple-400" />
            Audit Management
          </h1>
          <p className="text-muted-foreground">Plan, execute, and track compliance audits</p>
        </div>
        <Button className="gradient-primary" onClick={() => setShowForm(true)}>
          <Plus className="w-4 h-4 mr-2" />
          New Audit
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-card rounded-xl p-4">
          <p className="text-3xl font-bold">{stats.total}</p>
          <p className="text-sm text-muted-foreground">Total Audits</p>
        </div>
        <div className="glass-card rounded-xl p-4">
          <p className="text-3xl font-bold text-yellow-400">{stats.planned}</p>
          <p className="text-sm text-muted-foreground">Planned</p>
        </div>
        <div className="glass-card rounded-xl p-4">
          <p className="text-3xl font-bold text-blue-400">{stats.inProgress}</p>
          <p className="text-sm text-muted-foreground">In Progress</p>
        </div>
        <div className="glass-card rounded-xl p-4">
          <p className="text-3xl font-bold text-green-400">{stats.completed}</p>
          <p className="text-sm text-muted-foreground">Completed</p>
        </div>
      </div>

      {/* Search */}
      <div className="glass-card rounded-xl p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search audits..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Audits List */}
      <div className="glass-card rounded-xl overflow-hidden">
        <table className="data-table">
          <thead>
            <tr>
              <th>Audit</th>
              <th>Type</th>
              <th>Framework</th>
              <th>Lead Auditor</th>
              <th>Schedule</th>
              <th>Findings</th>
              <th>Score</th>
              <th>Status</th>
              <th className="w-12"></th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={9} className="text-center py-8">Loading...</td>
              </tr>
            ) : filteredAudits.length > 0 ? (
              filteredAudits.map((audit: any) => (
                <tr key={audit._row_id}>
                  <td>
                    <div>
                      <p className="font-medium">{audit.title}</p>
                      {audit.description && (
                        <p className="text-sm text-muted-foreground line-clamp-1">
                          {audit.description}
                        </p>
                      )}
                    </div>
                  </td>
                  <td className="capitalize">{audit.audit_type}</td>
                  <td>{audit.framework || '-'}</td>
                  <td>
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-muted-foreground" />
                      {audit.lead_auditor || '-'}
                    </div>
                  </td>
                  <td>
                    <div className="text-sm">
                      <p>{audit.start_date || 'TBD'}</p>
                      {audit.end_date && (
                        <p className="text-muted-foreground">to {audit.end_date}</p>
                      )}
                    </div>
                  </td>
                  <td>
                    <span className={`status-badge ${
                      (audit.findings_count || 0) === 0 ? 'risk-low' :
                      (audit.findings_count || 0) <= 3 ? 'risk-medium' :
                      'risk-high'
                    }`}>
                      {audit.findings_count || 0} findings
                    </span>
                  </td>
                  <td>
                    {audit.score ? (
                      <span className={`font-medium ${
                        audit.score >= 80 ? 'text-green-400' :
                        audit.score >= 60 ? 'text-yellow-400' :
                        'text-red-400'
                      }`}>
                        {audit.score}%
                      </span>
                    ) : '-'}
                  </td>
                  <td>
                    <div className="flex items-center gap-1.5">
                      {getStatusIcon(audit.status)}
                      <span className="capitalize">{audit.status?.replace('_', ' ')}</span>
                    </div>
                  </td>
                  <td>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => setEditingAudit(audit)}>
                          <Edit className="w-4 h-4 mr-2" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          className="text-red-400"
                          onClick={() => deleteMutation.mutate(audit._row_id)}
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
                    <Shield className="w-8 h-8 text-muted-foreground" />
                    <p className="text-muted-foreground">No audits scheduled</p>
                    <Button variant="outline" size="sm" onClick={() => setShowForm(true)}>
                      Schedule your first audit
                    </Button>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Audit Form */}
      <Dialog open={showForm || !!editingAudit} onOpenChange={() => {
        setShowForm(false);
        setEditingAudit(null);
      }}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{editingAudit ? 'Edit Audit' : 'Schedule New Audit'}</DialogTitle>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.target as HTMLFormElement);
              const data = {
                title: formData.get('title'),
                description: formData.get('description'),
                audit_type: formData.get('audit_type'),
                framework: formData.get('framework'),
                status: formData.get('status'),
                lead_auditor: formData.get('lead_auditor'),
                start_date: formData.get('start_date'),
                end_date: formData.get('end_date'),
                findings_count: parseInt(formData.get('findings_count') as string) || 0,
                score: parseFloat(formData.get('score') as string) || null,
              };
              if (editingAudit) {
                updateMutation.mutate({ ...data, _row_id: editingAudit._row_id });
              } else {
                createMutation.mutate(data);
              }
            }}
            className="space-y-4"
          >
            <div>
              <Label htmlFor="title">Audit Title *</Label>
              <Input
                id="title"
                name="title"
                defaultValue={editingAudit?.title}
                placeholder="e.g., Q1 2024 SOX Audit"
                required
              />
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                name="description"
                defaultValue={editingAudit?.description}
                placeholder="Audit scope and objectives"
                rows={2}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="audit_type">Audit Type</Label>
                <Select name="audit_type" defaultValue={editingAudit?.audit_type || 'internal'}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="internal">Internal</SelectItem>
                    <SelectItem value="external">External</SelectItem>
                    <SelectItem value="regulatory">Regulatory</SelectItem>
                    <SelectItem value="certification">Certification</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="status">Status</Label>
                <Select name="status" defaultValue={editingAudit?.status || 'planned'}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="planned">Planned</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="framework">Framework</Label>
                <Input
                  id="framework"
                  name="framework"
                  defaultValue={editingAudit?.framework}
                  placeholder="e.g., ISO 27001"
                />
              </div>
              <div>
                <Label htmlFor="lead_auditor">Lead Auditor</Label>
                <Input
                  id="lead_auditor"
                  name="lead_auditor"
                  defaultValue={editingAudit?.lead_auditor}
                  placeholder="Auditor name"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="start_date">Start Date</Label>
                <Input
                  id="start_date"
                  name="start_date"
                  type="date"
                  defaultValue={editingAudit?.start_date}
                />
              </div>
              <div>
                <Label htmlFor="end_date">End Date</Label>
                <Input
                  id="end_date"
                  name="end_date"
                  type="date"
                  defaultValue={editingAudit?.end_date}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="findings_count">Findings Count</Label>
                <Input
                  id="findings_count"
                  name="findings_count"
                  type="number"
                  defaultValue={editingAudit?.findings_count || 0}
                />
              </div>
              <div>
                <Label htmlFor="score">Audit Score (%)</Label>
                <Input
                  id="score"
                  name="score"
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  defaultValue={editingAudit?.score}
                  placeholder="0-100"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={() => {
                setShowForm(false);
                setEditingAudit(null);
              }}>
                Cancel
              </Button>
              <Button type="submit" className="gradient-primary">
                {editingAudit ? 'Update' : 'Schedule'} Audit
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Audits;
