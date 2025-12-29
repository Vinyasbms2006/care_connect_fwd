import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/contexts/AuthContext';
import { authAPI } from '@/lib/api';
import { toast } from 'sonner';
import { Save, Bell, Shield, User, Briefcase } from 'lucide-react';

export default function DoctorSettings() {
  const { user, refreshUser } = useAuth();
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    mrn: user?.mrn || '',
    specialty: user?.specialty || '',
    licenseNumber: '',
    bio: '',
    clinicAddress: ''
  });
  const [errors, setErrors] = useState<{ phone?: string; mrn?: string }>({});

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        mrn: user.mrn || '',
        specialty: user.specialty || '',
        licenseNumber: '',
        bio: '',
        clinicAddress: ''
      });
    }
  }, [user]);

  const [notifications, setNotifications] = useState({
    email: true,
    sms: false,
    push: true,
    appointmentRequests: true,
    patientMessages: true
  });

  const [privacy, setPrivacy] = useState({
    showSchedule: true,
    allowBookings: true,
    showReviews: true
  });

  const validateForm = () => {
    const newErrors: { phone?: string; mrn?: string } = {};
    
    if (!formData.phone || formData.phone.trim() === '') {
      newErrors.phone = 'Phone number is required';
    }
    
    if (!formData.mrn || formData.mrn.trim() === '') {
      newErrors.mrn = 'Medical Record Number (MRN) is required';
    } else if (formData.mrn.length !== 18) {
      newErrors.mrn = 'MRN must be exactly 18 digits';
    } else if (!/^\d+$/.test(formData.mrn)) {
      newErrors.mrn = 'MRN must contain only digits';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      toast.error('Please fix the errors before saving');
      return;
    }

    try {
      await authAPI.updateProfile({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        mrn: formData.mrn,
        specialty: formData.specialty
      });
      await refreshUser();
      toast.success('Settings saved successfully');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save settings');
    }
  };

  return (
    <DashboardLayout role="doctor">
      <div className="space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">Settings</h1>
          <p className="text-muted-foreground mt-1">
            Manage your account settings and preferences
          </p>
        </motion.div>

        {/* Profile Settings */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-card rounded-2xl border border-border/50 p-6"
        >
          <div className="flex items-center gap-3 mb-6">
            <User className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-bold text-foreground">Profile Information</h2>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">
                Phone Number <span className="text-destructive">*</span>
              </Label>
              <Input
                id="phone"
                type="tel"
                value={formData.phone}
                onChange={(e) => {
                  setFormData({ ...formData, phone: e.target.value });
                  if (errors.phone) setErrors({ ...errors, phone: undefined });
                }}
                className={errors.phone ? 'border-destructive' : ''}
              />
              {errors.phone && (
                <p className="text-sm text-destructive">{errors.phone}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="mrn">
                Medical Record Number (MRN) <span className="text-destructive">*</span>
              </Label>
              <Input
                id="mrn"
                type="text"
                value={formData.mrn}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, '').slice(0, 18);
                  setFormData({ ...formData, mrn: value });
                  if (errors.mrn) setErrors({ ...errors, mrn: undefined });
                }}
                placeholder="18 digit MRN"
                maxLength={18}
                className={errors.mrn ? 'border-destructive' : ''}
              />
              {errors.mrn && (
                <p className="text-sm text-destructive">{errors.mrn}</p>
              )}
              <p className="text-xs text-muted-foreground">Must be exactly 18 digits</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="specialty">Specialty</Label>
              <Input
                id="specialty"
                value={formData.specialty}
                onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="licenseNumber">License Number</Label>
              <Input
                id="licenseNumber"
                value={formData.licenseNumber}
                onChange={(e) => setFormData({ ...formData, licenseNumber: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="clinicAddress">Clinic Address</Label>
              <Input
                id="clinicAddress"
                value={formData.clinicAddress}
                onChange={(e) => setFormData({ ...formData, clinicAddress: e.target.value })}
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="bio">Bio</Label>
              <Textarea
                id="bio"
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                rows={4}
                placeholder="Tell patients about your experience and expertise..."
              />
            </div>
          </div>
        </motion.div>

        {/* Notification Settings */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-card rounded-2xl border border-border/50 p-6"
        >
          <div className="flex items-center gap-3 mb-6">
            <Bell className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-bold text-foreground">Notification Preferences</h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label>Email Notifications</Label>
                <p className="text-sm text-muted-foreground">Receive notifications via email</p>
              </div>
              <Switch
                checked={notifications.email}
                onCheckedChange={(checked) => setNotifications({ ...notifications, email: checked })}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label>SMS Notifications</Label>
                <p className="text-sm text-muted-foreground">Receive notifications via SMS</p>
              </div>
              <Switch
                checked={notifications.sms}
                onCheckedChange={(checked) => setNotifications({ ...notifications, sms: checked })}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label>Push Notifications</Label>
                <p className="text-sm text-muted-foreground">Receive push notifications</p>
              </div>
              <Switch
                checked={notifications.push}
                onCheckedChange={(checked) => setNotifications({ ...notifications, push: checked })}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label>Appointment Requests</Label>
                <p className="text-sm text-muted-foreground">Get notified of new appointment requests</p>
              </div>
              <Switch
                checked={notifications.appointmentRequests}
                onCheckedChange={(checked) => setNotifications({ ...notifications, appointmentRequests: checked })}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label>Patient Messages</Label>
                <p className="text-sm text-muted-foreground">Get notified when patients send messages</p>
              </div>
              <Switch
                checked={notifications.patientMessages}
                onCheckedChange={(checked) => setNotifications({ ...notifications, patientMessages: checked })}
              />
            </div>
          </div>
        </motion.div>

        {/* Privacy Settings */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-card rounded-2xl border border-border/50 p-6"
        >
          <div className="flex items-center gap-3 mb-6">
            <Shield className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-bold text-foreground">Privacy & Availability</h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label>Show Schedule</Label>
                <p className="text-sm text-muted-foreground">Make your schedule visible to patients</p>
              </div>
              <Switch
                checked={privacy.showSchedule}
                onCheckedChange={(checked) => setPrivacy({ ...privacy, showSchedule: checked })}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label>Allow Bookings</Label>
                <p className="text-sm text-muted-foreground">Allow patients to book appointments</p>
              </div>
              <Switch
                checked={privacy.allowBookings}
                onCheckedChange={(checked) => setPrivacy({ ...privacy, allowBookings: checked })}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label>Show Reviews</Label>
                <p className="text-sm text-muted-foreground">Display patient reviews on your profile</p>
              </div>
              <Switch
                checked={privacy.showReviews}
                onCheckedChange={(checked) => setPrivacy({ ...privacy, showReviews: checked })}
              />
            </div>
          </div>
        </motion.div>

        {/* Save Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="flex justify-end"
        >
          <Button variant="gradient" onClick={handleSave}>
            <Save className="w-4 h-4 mr-2" />
            Save Changes
          </Button>
        </motion.div>
      </div>
    </DashboardLayout>
  );
}

