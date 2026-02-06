import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import db from '@/lib/shared/kliv-database.js';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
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
  Plus,
  ClipboardCheck,
  CheckCircle,
  Clock,
  AlertCircle,
  MoreHorizontal,
  Edit,
  Trash,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';
import ComplianceGauge from '@/components/dashboard/ComplianceGauge';

const defaultFrameworks = [
  { name: 'ISO 27001', description: 'Information Security Management', category: 'security', total_controls: 114, compliant_controls: 97 },
  { name: 'GDPR', description: 'General Data Protection Regulation', category: 'privacy', total_controls: 50, compliant_controls: 36 },
  { name: 'SOX', description: 'Sarbanes-Oxley Act', category: 'financial', total_controls: 40, compliant_controls: 36 },
  { name: 'HIPAA', description: 'Health Insurance Portability', category: 'healthcare', total_controls: 75, compliant_controls: 49 },
];

const Compliance = () => {
  const [showForm, setShowForm] = useState(false);
  const [editingFramework, setEditingFramework] = useState<any>(null);
  const [selectedFramework, setSelectedFramework] = useState<any>(null);
  const queryClient = useQueryClient();

  const { data: frameworks = [], isLoading } = useQuery({
    queryKey: ['compliance_frameworks'],
    queryFn: async () => {
      const result = await db.query('compliance_frameworks', {});
      console.log('Frameworks loaded:', result);
      return result || [];
    },
  });

  const createMutation = useMutation({
    mutationFn: async (framework: any) => {
      return await db.insert('compliance_frameworks', framework);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['compliance_frameworks'] });
      setShowForm(false);
      toast.success('Framework added successfully');
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (framework: any) => {
      const { _row_id, ...data } = framework;
      return await db.update('compliance_frameworks', { _row_id: `eq.${_row_id}` }, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['compliance_frameworks'] });
      setEditingFramework(null);
      toast.success('Framework updated successfully');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return await db.delete('compliance_frameworks', { _row_id: `eq.${id}` });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['compliance_frameworks'] });
      toast.success('Framework deleted successfully');
    },
  });

  const seedDefaults = async () => {
    for (const framework of defaultFrameworks) {
      await db.insert('compliance_frameworks', {
        ...framework,
        status: 'in_progress',
      });
    }
    queryClient.invalidateQueries({ queryKey: ['compliance_frameworks'] });
    toast.success('Default frameworks added');
  };

  const getCompliancePercentage = (framework: any) => {
    if (!framework.total_controls || framework.total_controls === 0) return 0;
    return Math.round((framework.compliant_controls / framework.total_controls) * 100);
  };

  const overallCompliance = frameworks.length > 0
    ? Math.round(
        frameworks.reduce((sum: number, f: any) => sum + getCompliancePercentage(f), 0) / frameworks.length
      )
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <ClipboardCheck className="w-6 h-6 text-green-400" />
            Compliance Management
          </h1>
          <p className="text-muted-foreground">Track regulatory compliance and audit readiness</p>
        </div>
        <div className="flex items-center gap-3">
          {frameworks.length === 0 && (
            <Button variant="outline" onClick={seedDefaults}>
              Add Default Frameworks
            </Button>
          )}
          <Button className="gradient-primary" onClick={() => setShowForm(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Add Framework
          </Button>
        </div>
      </div>

      {/* Overall Compliance */}
      <div className="glass-card rounded-xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold">Overall Compliance Score</h3>
            <p className="text-muted-foreground">Across all tracked frameworks</p>
          </div>
          <ComplianceGauge percentage={overallCompliance} label="" size="lg" />
        </div>
      </div>

      {/* Frameworks Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading ? (
          <div className="col-span-full text-center py-8">Loading...</div>
        ) : frameworks.length > 0 ? (
          frameworks.map((framework: any) => {
            const percentage = getCompliancePercentage(framework);
            return (
              <div
                key={framework._row_id}
                className="glass-card rounded-xl p-5 hover:border-white/10 transition-all cursor-pointer"
                onClick={() => setSelectedFramework(framework)}
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h4 className="font-semibold text-lg">{framework.name}</h4>
                    <p className="text-sm text-muted-foreground">{framework.description}</p>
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
                        setEditingFramework(framework);
                      }}>
                        <Edit className="w-4 h-4 mr-2" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        className="text-red-400"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteMutation.mutate(framework._row_id);
                        }}
                      >
                        <Trash className="w-4 h-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Compliance</span>
                    <span className={`font-medium ${
                      percentage >= 80 ? 'text-green-400' :
                      percentage >= 60 ? 'text-yellow-400' :
                      'text-red-400'
                    }`}>
                      {percentage}%
                    </span>
                  </div>
                  <Progress 
                    value={percentage} 
                    className="h-2"
                  />
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">
                      {framework.compliant_controls || 0} / {framework.total_controls || 0} controls
                    </span>
                    <span className={`status-badge ${
                      framework.status === 'complete' ? 'risk-low' :
                      framework.status === 'in_progress' ? 'bg-blue-500/20 text-blue-400' :
                      'risk-high'
                    }`}>
                      {framework.status?.replace('_', ' ') || 'pending'}
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="col-span-full glass-card rounded-xl p-8 text-center">
            <ClipboardCheck className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold mb-2">No Compliance Frameworks</h3>
            <p className="text-muted-foreground mb-4">
              Add regulatory frameworks to track your compliance status
            </p>
            <div className="flex justify-center gap-3">
              <Button variant="outline" onClick={seedDefaults}>
                Add Default Frameworks
              </Button>
              <Button className="gradient-primary" onClick={() => setShowForm(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Add Custom
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Framework Form */}
      <Dialog open={showForm || !!editingFramework} onOpenChange={() => {
        setShowForm(false);
        setEditingFramework(null);
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingFramework ? 'Edit Framework' : 'Add Framework'}</DialogTitle>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.target as HTMLFormElement);
              const data = {
                name: formData.get('name'),
                description: formData.get('description'),
                category: formData.get('category'),
                total_controls: parseInt(formData.get('total_controls') as string) || 0,
                compliant_controls: parseInt(formData.get('compliant_controls') as string) || 0,
                status: formData.get('status'),
              };
              if (editingFramework) {
                updateMutation.mutate({ ...data, _row_id: editingFramework._row_id });
              } else {
                createMutation.mutate(data);
              }
            }}
            className="space-y-4"
          >
            <div>
              <Label htmlFor="name">Framework Name *</Label>
              <Input
                id="name"
                name="name"
                defaultValue={editingFramework?.name}
                placeholder="e.g., ISO 27001"
                required
              />
            </div>
            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                name="description"
                defaultValue={editingFramework?.description}
                placeholder="Brief description"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="category">Category</Label>
                <Select name="category" defaultValue={editingFramework?.category || 'standard'}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="security">Security</SelectItem>
                    <SelectItem value="privacy">Privacy</SelectItem>
                    <SelectItem value="financial">Financial</SelectItem>
                    <SelectItem value="healthcare">Healthcare</SelectItem>
                    <SelectItem value="standard">Standard</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="status">Status</Label>
                <Select name="status" defaultValue={editingFramework?.status || 'in_progress'}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="not_started">Not Started</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="complete">Complete</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="total_controls">Total Controls</Label>
                <Input
                  id="total_controls"
                  name="total_controls"
                  type="number"
                  defaultValue={editingFramework?.total_controls || 0}
                />
              </div>
              <div>
                <Label htmlFor="compliant_controls">Compliant Controls</Label>
                <Input
                  id="compliant_controls"
                  name="compliant_controls"
                  type="number"
                  defaultValue={editingFramework?.compliant_controls || 0}
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={() => {
                setShowForm(false);
                setEditingFramework(null);
              }}>
                Cancel
              </Button>
              <Button type="submit" className="gradient-primary">
                {editingFramework ? 'Update' : 'Add'} Framework
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Framework Detail Modal */}
      <Dialog open={!!selectedFramework} onOpenChange={() => setSelectedFramework(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{selectedFramework?.name}</DialogTitle>
          </DialogHeader>
          {selectedFramework && (
            <div className="space-y-6">
              <p className="text-muted-foreground">{selectedFramework.description}</p>
              
              <div className="flex items-center justify-center">
                <ComplianceGauge 
                  percentage={getCompliancePercentage(selectedFramework)} 
                  label="Compliance Score" 
                  size="lg" 
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 rounded-lg bg-muted/30">
                  <p className="text-2xl font-bold">{selectedFramework.total_controls}</p>
                  <p className="text-sm text-muted-foreground">Total Controls</p>
                </div>
                <div className="text-center p-4 rounded-lg bg-green-500/10">
                  <p className="text-2xl font-bold text-green-400">{selectedFramework.compliant_controls}</p>
                  <p className="text-sm text-muted-foreground">Compliant</p>
                </div>
                <div className="text-center p-4 rounded-lg bg-red-500/10">
                  <p className="text-2xl font-bold text-red-400">
                    {(selectedFramework.total_controls || 0) - (selectedFramework.compliant_controls || 0)}
                  </p>
                  <p className="text-sm text-muted-foreground">Gaps</p>
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={() => setSelectedFramework(null)}>Close</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Compliance;
