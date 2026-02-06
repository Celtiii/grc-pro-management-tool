import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface RiskData {
  title: string;
  description: string;
  category: string;
  likelihood: number;
  impact: number;
  status: string;
  owner: string;
  department: string;
  root_cause: string;
  mitigation_plan: string;
  due_date: string;
  _row_id?: number;
}

interface RiskFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (risk: RiskData) => void;
  initialData?: RiskData | null;
}

const categories = [
  { value: 'operational', label: 'Operational' },
  { value: 'financial', label: 'Financial' },
  { value: 'cyber', label: 'Cyber Security' },
  { value: 'legal', label: 'Legal & Regulatory' },
  { value: 'strategic', label: 'Strategic' },
  { value: 'reputational', label: 'Reputational' },
];

const statuses = [
  { value: 'open', label: 'Open' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'mitigated', label: 'Mitigated' },
  { value: 'closed', label: 'Closed' },
];

const RiskForm = ({ open, onClose, onSubmit, initialData }: RiskFormProps) => {
  const [formData, setFormData] = useState({
    title: initialData?.title || '',
    description: initialData?.description || '',
    category: initialData?.category || 'operational',
    likelihood: initialData?.likelihood || 3,
    impact: initialData?.impact || 3,
    status: initialData?.status || 'open',
    owner: initialData?.owner || '',
    department: initialData?.department || '',
    root_cause: initialData?.root_cause || '',
    mitigation_plan: initialData?.mitigation_plan || '',
    due_date: initialData?.due_date || '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{initialData ? 'Edit Risk' : 'Add New Risk'}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <Label htmlFor="title">Risk Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Enter risk title"
                required
              />
            </div>

            <div className="md:col-span-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe the risk in detail"
                rows={3}
              />
            </div>

            <div>
              <Label>Category</Label>
              <Select
                value={formData.category}
                onValueChange={(value) => setFormData({ ...formData, category: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat.value} value={cat.value}>
                      {cat.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value) => setFormData({ ...formData, status: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {statuses.map((s) => (
                    <SelectItem key={s.value} value={s.value}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Likelihood (1-5)</Label>
              <Select
                value={String(formData.likelihood)}
                onValueChange={(value) => setFormData({ ...formData, likelihood: parseInt(value) })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 - Rare</SelectItem>
                  <SelectItem value="2">2 - Unlikely</SelectItem>
                  <SelectItem value="3">3 - Possible</SelectItem>
                  <SelectItem value="4">4 - Likely</SelectItem>
                  <SelectItem value="5">5 - Almost Certain</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Impact (1-5)</Label>
              <Select
                value={String(formData.impact)}
                onValueChange={(value) => setFormData({ ...formData, impact: parseInt(value) })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 - Minimal</SelectItem>
                  <SelectItem value="2">2 - Minor</SelectItem>
                  <SelectItem value="3">3 - Moderate</SelectItem>
                  <SelectItem value="4">4 - Major</SelectItem>
                  <SelectItem value="5">5 - Severe</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Risk Score</Label>
              <div className="h-10 flex items-center">
                <span className={`status-badge ${
                  formData.likelihood * formData.impact >= 20 ? 'risk-critical' :
                  formData.likelihood * formData.impact >= 12 ? 'risk-high' :
                  formData.likelihood * formData.impact >= 6 ? 'risk-medium' : 'risk-low'
                }`}>
                  {formData.likelihood * formData.impact} / 25
                </span>
              </div>
            </div>

            <div>
              <Label htmlFor="owner">Risk Owner</Label>
              <Input
                id="owner"
                value={formData.owner}
                onChange={(e) => setFormData({ ...formData, owner: e.target.value })}
                placeholder="Person responsible"
              />
            </div>

            <div>
              <Label htmlFor="department">Department</Label>
              <Input
                id="department"
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                placeholder="Affected department"
              />
            </div>

            <div>
              <Label htmlFor="due_date">Due Date</Label>
              <Input
                id="due_date"
                type="date"
                value={formData.due_date}
                onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
              />
            </div>

            <div className="md:col-span-2">
              <Label htmlFor="root_cause">Root Cause</Label>
              <Textarea
                id="root_cause"
                value={formData.root_cause}
                onChange={(e) => setFormData({ ...formData, root_cause: e.target.value })}
                placeholder="What is causing this risk?"
                rows={2}
              />
            </div>

            <div className="md:col-span-2">
              <Label htmlFor="mitigation_plan">Mitigation Plan</Label>
              <Textarea
                id="mitigation_plan"
                value={formData.mitigation_plan}
                onChange={(e) => setFormData({ ...formData, mitigation_plan: e.target.value })}
                placeholder="How will this risk be mitigated?"
                rows={2}
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" className="gradient-primary">
              {initialData ? 'Update Risk' : 'Add Risk'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default RiskForm;
