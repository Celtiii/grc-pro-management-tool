import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Settings as SettingsIcon,
  User,
  Bell,
  Shield,
  Palette,
  Mail,
  Lock,
} from 'lucide-react';
import { toast } from 'sonner';

const Settings = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState({
    email: true,
    riskAlerts: true,
    complianceUpdates: true,
    auditReminders: true,
  });

  const handleSave = () => {
    toast.success('Settings saved successfully');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <SettingsIcon className="w-6 h-6" />
          Settings
        </h1>
        <p className="text-muted-foreground">Manage your account and preferences</p>
      </div>

      {/* Profile Section */}
      <div className="glass-card rounded-xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <User className="w-5 h-5 text-blue-400" />
          <h2 className="text-lg font-semibold">Profile</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="firstName">First Name</Label>
            <Input
              id="firstName"
              defaultValue={user?.firstName || ''}
              placeholder="First name"
            />
          </div>
          <div>
            <Label htmlFor="lastName">Last Name</Label>
            <Input
              id="lastName"
              defaultValue={user?.lastName || ''}
              placeholder="Last name"
            />
          </div>
          <div className="md:col-span-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              defaultValue={user?.email || ''}
              disabled
              className="bg-muted/30"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Contact your administrator to change your email
            </p>
          </div>
        </div>
      </div>

      {/* Security Section */}
      <div className="glass-card rounded-xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <Lock className="w-5 h-5 text-green-400" />
          <h2 className="text-lg font-semibold">Security</h2>
        </div>

        <div className="space-y-4">
          <div>
            <Label htmlFor="currentPassword">Current Password</Label>
            <Input
              id="currentPassword"
              type="password"
              placeholder="••••••••"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="newPassword">New Password</Label>
              <Input
                id="newPassword"
                type="password"
                placeholder="••••••••"
              />
            </div>
            <div>
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="••••••••"
              />
            </div>
          </div>
          <Button variant="outline">Change Password</Button>
        </div>
      </div>

      {/* Notifications Section */}
      <div className="glass-card rounded-xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <Bell className="w-5 h-5 text-yellow-400" />
          <h2 className="text-lg font-semibold">Notifications</h2>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Email Notifications</p>
              <p className="text-sm text-muted-foreground">Receive notifications via email</p>
            </div>
            <Switch
              checked={notifications.email}
              onCheckedChange={(checked) => setNotifications({ ...notifications, email: checked })}
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Risk Alerts</p>
              <p className="text-sm text-muted-foreground">Get notified about high-priority risks</p>
            </div>
            <Switch
              checked={notifications.riskAlerts}
              onCheckedChange={(checked) => setNotifications({ ...notifications, riskAlerts: checked })}
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Compliance Updates</p>
              <p className="text-sm text-muted-foreground">Receive compliance status changes</p>
            </div>
            <Switch
              checked={notifications.complianceUpdates}
              onCheckedChange={(checked) => setNotifications({ ...notifications, complianceUpdates: checked })}
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Audit Reminders</p>
              <p className="text-sm text-muted-foreground">Get reminded about upcoming audits</p>
            </div>
            <Switch
              checked={notifications.auditReminders}
              onCheckedChange={(checked) => setNotifications({ ...notifications, auditReminders: checked })}
            />
          </div>
        </div>
      </div>

      {/* Role Info */}
      <div className="glass-card rounded-xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <Shield className="w-5 h-5 text-purple-400" />
          <h2 className="text-lg font-semibold">Access & Permissions</h2>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
            <span>User Role</span>
            <span className="status-badge bg-blue-500/20 text-blue-400">
              {user?.groups?.map(g => g.name).join(', ') || 'Standard User'}
            </span>
          </div>
          <p className="text-sm text-muted-foreground">
            Contact your administrator to request role changes or additional permissions.
          </p>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button className="gradient-primary" onClick={handleSave}>
          Save Changes
        </Button>
      </div>
    </div>
  );
};

export default Settings;
