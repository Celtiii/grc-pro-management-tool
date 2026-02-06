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
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Plus,
  FileText,
  Search,
  MoreHorizontal,
  Edit,
  Trash,
  Eye,
  CheckCircle,
  Clock,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';

const Governance = () => {
  const [showForm, setShowForm] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState<any>(null);
  const [viewingPolicy, setViewingPolicy] = useState<any>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const queryClient = useQueryClient();

  const { data: policies = [], isLoading } = useQuery({
    queryKey: ['policies'],
    queryFn: async () => {
      const result = await db.query('policies', {});
      console.log('Policies loaded:', result);
      return result || [];
    },
  });

  const createMutation = useMutation({
    mutationFn: async (policy: any) => {
      return await db.insert('policies', policy);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['policies'] });
      setShowForm(false);
      toast.success('Policy created successfully');
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (policy: any) => {
      const { _row_id, ...data } = policy;
      return await db.update('policies', { _row_id: `eq.${_row_id}` }, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['policies'] });
      setEditingPolicy(null);
      toast.success('Policy updated successfully');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return await db.delete('policies', { _row_id: `eq.${id}` });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['policies'] });
      toast.success('Policy deleted successfully');
    },
  });

  const filteredPolicies = policies.filter((policy: any) => {
    const matchesSearch = policy.title?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || policy.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="w-4 h-4 text-green-400" />;
      case 'draft':
        return <Clock className="w-4 h-4 text-yellow-400" />;
      case 'archived':
        return <XCircle className="w-4 h-4 text-muted-foreground" />;
      default:
        return <Clock className="w-4 h-4 text-blue-400" />;
    }
  };

  const stats = {
    total: policies.length,
    approved: policies.filter((p: any) => p.status === 'approved').length,
    draft: policies.filter((p: any) => p.status === 'draft').length,
    pending: policies.filter((p: any) => p.status === 'pending_review').length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <FileText className="w-6 h-6 text-blue-400" />
            Governance & Policies
          </h1>
          <p className="text-muted-foreground">Manage organizational policies, procedures, and standards</p>
        </div>
        <Button className="gradient-primary" onClick={() => setShowForm(true)}>
          <Plus className="w-4 h-4 mr-2" />
          New Policy
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-card rounded-xl p-4">
          <p className="text-3xl font-bold">{stats.total}</p>
          <p className="text-sm text-muted-foreground">Total Policies</p>
        </div>
        <div className="glass-card rounded-xl p-4">
          <p className="text-3xl font-bold text-green-400">{stats.approved}</p>
          <p className="text-sm text-muted-foreground">Approved</p>
        </div>
        <div className="glass-card rounded-xl p-4">
          <p className="text-3xl font-bold text-yellow-400">{stats.draft}</p>
          <p className="text-sm text-muted-foreground">Drafts</p>
        </div>
        <div className="glass-card rounded-xl p-4">
          <p className="text-3xl font-bold text-blue-400">{stats.pending}</p>
          <p className="text-sm text-muted-foreground">Pending Review</p>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-card rounded-xl p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search policies..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full md:w-48">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="pending_review">Pending Review</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="archived">Archived</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Policies Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading ? (
          <div className="col-span-full text-center py-8">Loading...</div>
        ) : filteredPolicies.length > 0 ? (
          filteredPolicies.map((policy: any) => (
            <div
              key={policy._row_id}
              className="glass-card rounded-xl p-5 hover:border-white/10 transition-all cursor-pointer"
              onClick={() => setViewingPolicy(policy)}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-blue-400" />
                  <span className="text-xs bg-muted px-2 py-0.5 rounded">
                    v{policy.version || '1.0'}
                  </span>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                    <Button variant="ghost" size="icon">
                      <MoreHorizontal className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={(e) => {
                      e.stopPropagation();
                      setViewingPolicy(policy);
                    }}>
                      <Eye className="w-4 h-4 mr-2" />
                      View
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={(e) => {
                      e.stopPropagation();
                      setEditingPolicy(policy);
                    }}>
                      <Edit className="w-4 h-4 mr-2" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      className="text-red-400"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteMutation.mutate(policy._row_id);
                      }}
                    >
                      <Trash className="w-4 h-4 mr-2" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              <h4 className="font-semibold mb-2 line-clamp-1">{policy.title}</h4>
              <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                {policy.description || 'No description provided'}
              </p>

              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-1.5">
                  {getStatusIcon(policy.status)}
                  <span className="capitalize">{policy.status?.replace('_', ' ')}</span>
                </div>
                <span className="text-muted-foreground capitalize">{policy.category}</span>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full glass-card rounded-xl p-8 text-center">
            <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold mb-2">No Policies Found</h3>
            <p className="text-muted-foreground mb-4">
              Create your first governance policy
            </p>
            <Button className="gradient-primary" onClick={() => setShowForm(true)}>
              <Plus className="w-4 h-4 mr-2" />
              New Policy
            </Button>
          </div>
        )}
      </div>

      {/* Policy Form */}
      <Dialog open={showForm || !!editingPolicy} onOpenChange={() => {
        setShowForm(false);
        setEditingPolicy(null);
      }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingPolicy ? 'Edit Policy' : 'Create New Policy'}</DialogTitle>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.target as HTMLFormElement);
              const data = {
                title: formData.get('title'),
                description: formData.get('description'),
                content: formData.get('content'),
                category: formData.get('category'),
                version: formData.get('version'),
                status: formData.get('status'),
                owner: formData.get('owner'),
                department: formData.get('department'),
                effective_date: formData.get('effective_date'),
                review_date: formData.get('review_date'),
              };
              if (editingPolicy) {
                updateMutation.mutate({ ...data, _row_id: editingPolicy._row_id });
              } else {
                createMutation.mutate(data);
              }
            }}
            className="space-y-4"
          >
            <div>
              <Label htmlFor="title">Policy Title *</Label>
              <Input
                id="title"
                name="title"
                defaultValue={editingPolicy?.title}
                placeholder="e.g., Information Security Policy"
                required
              />
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                name="description"
                defaultValue={editingPolicy?.description}
                placeholder="Brief description of the policy"
                rows={2}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="category">Category</Label>
                <Select name="category" defaultValue={editingPolicy?.category || 'general'}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">General</SelectItem>
                    <SelectItem value="security">Security</SelectItem>
                    <SelectItem value="privacy">Privacy</SelectItem>
                    <SelectItem value="hr">Human Resources</SelectItem>
                    <SelectItem value="financial">Financial</SelectItem>
                    <SelectItem value="operational">Operational</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="status">Status</Label>
                <Select name="status" defaultValue={editingPolicy?.status || 'draft'}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="pending_review">Pending Review</SelectItem>
                    <SelectItem value="approved">Approved</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="version">Version</Label>
                <Input
                  id="version"
                  name="version"
                  defaultValue={editingPolicy?.version || '1.0'}
                  placeholder="1.0"
                />
              </div>
              <div>
                <Label htmlFor="owner">Owner</Label>
                <Input
                  id="owner"
                  name="owner"
                  defaultValue={editingPolicy?.owner}
                  placeholder="Policy owner"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="department">Department</Label>
                <Input
                  id="department"
                  name="department"
                  defaultValue={editingPolicy?.department}
                  placeholder="Owning department"
                />
              </div>
              <div>
                <Label htmlFor="effective_date">Effective Date</Label>
                <Input
                  id="effective_date"
                  name="effective_date"
                  type="date"
                  defaultValue={editingPolicy?.effective_date}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="review_date">Next Review Date</Label>
              <Input
                id="review_date"
                name="review_date"
                type="date"
                defaultValue={editingPolicy?.review_date}
              />
            </div>

            <div>
              <Label htmlFor="content">Policy Content</Label>
              <Textarea
                id="content"
                name="content"
                defaultValue={editingPolicy?.content}
                placeholder="Full policy content..."
                rows={8}
              />
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={() => {
                setShowForm(false);
                setEditingPolicy(null);
              }}>
                Cancel
              </Button>
              <Button type="submit" className="gradient-primary">
                {editingPolicy ? 'Update' : 'Create'} Policy
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* View Policy Modal */}
      <Dialog open={!!viewingPolicy} onOpenChange={() => setViewingPolicy(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-400" />
              {viewingPolicy?.title}
            </DialogTitle>
          </DialogHeader>
          {viewingPolicy && (
            <div className="space-y-6">
              <div className="flex items-center gap-4 flex-wrap">
                <div className="flex items-center gap-1.5">
                  {getStatusIcon(viewingPolicy.status)}
                  <span className="capitalize">{viewingPolicy.status?.replace('_', ' ')}</span>
                </div>
                <span className="text-muted-foreground">|</span>
                <span className="text-muted-foreground">Version {viewingPolicy.version || '1.0'}</span>
                <span className="text-muted-foreground">|</span>
                <span className="text-muted-foreground capitalize">{viewingPolicy.category}</span>
              </div>

              {viewingPolicy.description && (
                <p className="text-muted-foreground">{viewingPolicy.description}</p>
              )}

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Owner</p>
                  <p className="font-medium">{viewingPolicy.owner || '-'}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Department</p>
                  <p className="font-medium">{viewingPolicy.department || '-'}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Effective Date</p>
                  <p className="font-medium">{viewingPolicy.effective_date || '-'}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Review Date</p>
                  <p className="font-medium">{viewingPolicy.review_date || '-'}</p>
                </div>
              </div>

              {viewingPolicy.content && (
                <div className="prose prose-invert max-w-none">
                  <h4 className="text-lg font-semibold mb-2">Policy Content</h4>
                  <div className="bg-muted/30 rounded-lg p-4 whitespace-pre-wrap">
                    {viewingPolicy.content}
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-3">
                <Button variant="outline" onClick={() => {
                  setViewingPolicy(null);
                  setEditingPolicy(viewingPolicy);
                }}>
                  <Edit className="w-4 h-4 mr-2" />
                  Edit
                </Button>
                <Button onClick={() => setViewingPolicy(null)}>Close</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Governance;
