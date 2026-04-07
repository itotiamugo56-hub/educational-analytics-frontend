import { useState } from 'react';
import { Card } from '../../../../components/ui/primitives/Card';
import { Button } from '../../../../components/ui/primitives/Button';
import { Avatar } from '../../../../components/ui/primitives/Avatar';
import { Input } from '../../../../components/ui/primitives/Input';
import { Alert } from '../../../../components/ui/primitives/Alert';
import { 
  UserIcon,
  KeyIcon,
  ClipboardDocumentIcon,
  ArrowRightStartOnRectangleIcon
} from '@heroicons/react/24/outline';

interface ProfileProps {
  profile: any;
  onUpdate: (profile: any) => Promise<void>;
}

export const Profile = ({ profile, onUpdate }: ProfileProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: profile?.name || '',
    email: profile?.email || '',
    role: profile?.role || 'Headteacher',
    school: profile?.school || '',
  });
  const [showToken, setShowToken] = useState(false);
  const [tokenCopied, setTokenCopied] = useState(false);

  const handleSave = async () => {
    await onUpdate(formData);
    setIsEditing(false);
  };

  const copyToken = () => {
    navigator.clipboard.writeText('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...');
    setTokenCopied(true);
    setTimeout(() => setTokenCopied(false), 2000);
  };

  const handleLogout = () => {
    localStorage.removeItem('jwt_token');
    localStorage.removeItem('tenant_id');
    window.location.href = '/api-setup';
  };

  return (
    <div className="space-y-6">
      {/* User Info */}
      <Card variant="elevated">
        <div className="p-6">
          <div className="flex items-start gap-6">
            <Avatar fallback={formData.name.charAt(0) || 'U'} size="xl" />
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">Profile Information</h2>
                {!isEditing ? (
                  <Button variant="secondary" size="sm" onClick={() => setIsEditing(true)}>
                    Edit Profile
                  </Button>
                ) : (
                  <div className="flex gap-2">
                    <Button variant="primary" size="sm" onClick={handleSave}>
                      Save
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setIsEditing(false)}>
                      Cancel
                    </Button>
                  </div>
                )}
              </div>
              
              {!isEditing ? (
                <div className="mt-4 space-y-2">
                  <div className="flex gap-2">
                    <span className="text-text-secondary w-24">Name:</span>
                    <span>{formData.name || 'Not set'}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-text-secondary w-24">Email:</span>
                    <span>{formData.email || 'Not set'}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-text-secondary w-24">Role:</span>
                    <span>{formData.role}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-text-secondary w-24">School:</span>
                    <span>{formData.school || 'Not set'}</span>
                  </div>
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  <Input
                    label="Full Name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                  <Input
                    label="Email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                  <Input
                    label="School Name"
                    value={formData.school}
                    onChange={(e) => setFormData({ ...formData, school: e.target.value })}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* API Token */}
      <Card variant="elevated">
        <div className="p-6">
          <h2 className="text-xl font-semibold flex items-center gap-2 mb-4">
            <KeyIcon className="w-6 h-6 text-primary" />
            API Access
          </h2>
          
          <div className="space-y-4">
            <Alert variant="info">
              Use this token to access the API programmatically. Keep it secure.
            </Alert>
            
            <div className="p-3 bg-surface-1 rounded-lg">
              <div className="flex items-center justify-between">
                <code className="text-sm font-mono">
                  {showToken 
                    ? 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyIiwidGVuYW50X2lkIjoidF8wMDEifQ...'
                    : '••••••••••••••••••••••••••••••••••••••'}
                </code>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setShowToken(!showToken)}
                  >
                    {showToken ? 'Hide' : 'Show'}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={copyToken}
                  >
                    <ClipboardDocumentIcon className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              {tokenCopied && (
                <div className="text-xs text-success mt-2">Copied to clipboard!</div>
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* Tenant Info */}
      <Card variant="elevated">
        <div className="p-6">
          <h2 className="text-xl font-semibold flex items-center gap-2 mb-4">
            <UserIcon className="w-6 h-6 text-primary" />
            Organization
          </h2>
          
          <div className="space-y-2">
            <div className="flex gap-2">
              <span className="text-text-secondary w-32">Tenant ID:</span>
              <span className="font-mono">{localStorage.getItem('tenant_id') || 't_001'}</span>
            </div>
            <div className="flex gap-2">
              <span className="text-text-secondary w-32">Plan:</span>
              <span>School Edition (Full Access)</span>
            </div>
            <div className="flex gap-2">
              <span className="text-text-secondary w-32">Subscription:</span>
              <span>Active until Dec 2025</span>
            </div>
          </div>
        </div>
      </Card>

      {/* Logout */}
      <Card variant="elevated" className="border-danger/20">
        <div className="p-6">
          <Button
            variant="danger"
            onClick={handleLogout}
            leftIcon={<ArrowRightStartOnRectangleIcon className="w-4 h-4" />}
          >
            Sign Out
          </Button>
        </div>
      </Card>
    </div>
  );
};