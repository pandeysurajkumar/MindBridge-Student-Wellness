import { useEffect, useState } from 'react';
import { Save, User, Building2, BookOpen, Phone, ShieldCheck } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Alert } from '../../components/ui/Alert';
import { Spinner } from '../../components/ui/Spinner';
import { fetchOwnProfile, updateOwnProfile } from '../../services/userService';
import { useAuth } from '../../hooks/useAuth';
import { ROLE_LABELS } from '../../constants/roles';

export function ProfilePage() {
  const { updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [formData, setFormData] = useState({
    fullName: '',
    institution: '',
    courseDepartment: '',
    phone: '',
    bio: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;
    fetchOwnProfile()
      .then((userData) => {
        if (!active) return;
        setProfile(userData);
        setFormData({
          fullName: userData.fullName || '',
          institution: userData.institution || '',
          courseDepartment: userData.courseDepartment || '',
          phone: userData.phone || '',
          bio: userData.bio || '',
        });
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load your profile.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
    if (success) setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.fullName.trim() || formData.fullName.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const updated = await updateOwnProfile({
        fullName: formData.fullName.trim(),
        institution: formData.institution.trim(),
        courseDepartment: formData.courseDepartment.trim(),
        phone: formData.phone.trim(),
        bio: formData.bio.trim(),
      });
      setProfile(updated);
      updateUser(updated);
      setSuccess('Your profile changes have been saved.');
    } catch (err) {
      setError(err.message || 'Could not update your profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Spinner label="Loading your profile..." />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#142D4E]">My Profile</h1>
        <p className="text-sm text-[#142D4E]/65">
          View your account role and keep your institutional information current.
        </p>
      </div>

      {error && <Alert variant="error">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6 space-y-4 lg:col-span-1 h-fit">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-2xl bg-[#256D85]/12 text-[#256D85] flex items-center justify-center font-bold text-lg">
              {profile?.fullName?.charAt(0)?.toUpperCase() || 'M'}
            </div>
            <div className="min-w-0">
              <p className="font-bold text-[#142D4E] truncate">{profile?.fullName}</p>
              <p className="text-xs text-[#142D4E]/60 truncate">{profile?.email}</p>
            </div>
          </div>

          <div className="border-t border-[#142D4E]/8 pt-4 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#142D4E]/60">Assigned Role</span>
              <Badge variant="teal">{ROLE_LABELS[profile?.role] || profile?.role}</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#142D4E]/60">Verification Status</span>
              <Badge variant={profile?.verificationStatus === 'pending' ? 'warning' : 'mint'}>
                {profile?.verificationStatus}
              </Badge>
            </div>
            <div className="flex items-center gap-2 pt-2 text-[#142D4E]/60">
              <ShieldCheck className="h-4 w-4 text-[#256D85] shrink-0" />
              <span>Role and verification fields are protected by server-side RBAC.</span>
            </div>
          </div>
        </Card>

        <Card className="p-6 sm:p-8 lg:col-span-2">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Full Name"
              name="fullName"
              icon={User}
              value={formData.fullName}
              onChange={handleChange}
              required
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Institution"
                name="institution"
                icon={Building2}
                value={formData.institution}
                onChange={handleChange}
                required
              />
              <Input
                label="Course / Department"
                name="courseDepartment"
                icon={BookOpen}
                value={formData.courseDepartment}
                onChange={handleChange}
                required
              />
            </div>

            <Input
              label="Contact Phone (Optional)"
              name="phone"
              icon={Phone}
              placeholder="+1 (555) 000-0000"
              value={formData.phone}
              onChange={handleChange}
            />

            <div className="space-y-1.5">
              <label htmlFor="bio" className="block text-sm font-medium text-[#142D4E]">
                Short Wellness / Academic Bio (Optional)
              </label>
              <textarea
                id="bio"
                name="bio"
                rows={4}
                maxLength={400}
                value={formData.bio}
                onChange={handleChange}
                placeholder="Share your study focus or wellness goals..."
                className="w-full rounded-xl border border-[#142D4E]/15 bg-white px-3.5 py-2.5 text-sm text-[#142D4E] placeholder:text-[#142D4E]/40 focus:outline-none focus:ring-2 focus:ring-[#256D85]/30 focus:border-[#256D85]"
              />
              <p className="text-xs text-[#142D4E]/55 text-right">
                {formData.bio.length}/400
              </p>
            </div>

            <div className="pt-2 flex justify-end">
              <Button type="submit" variant="primary" isLoading={saving}>
                <Save className="h-4 w-4" />
                Save Changes
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
