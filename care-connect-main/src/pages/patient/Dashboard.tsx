import { motion, AnimatePresence, useSpring, useTransform } from 'framer-motion';
import { useState, useEffect, useRef } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { 
  Calendar, 
  FileText, 
  Clock, 
  ArrowRight,
  Heart,
  Activity,
  Pill,
  TrendingUp,
  Sparkles
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { appointmentsAPI, patientsAPI } from '@/lib/api';
import { AppointmentBookingDialog } from '@/components/AppointmentBookingDialog';
import { format, isToday, isTomorrow, parseISO } from 'date-fns';
import { toast } from 'sonner';

interface Appointment {
  id: string;
  doctor: {
    id: string;
    name: string;
    avatar?: string;
    specialty: string;
  };
  date: string;
  time: string;
  type: string;
  status: string;
}

const healthMetrics = [
  { label: 'Heart Rate', value: 72, unit: 'bpm', icon: Heart, trend: 'stable', color: 'text-accent', bgColor: 'bg-accent/10' },
  { label: 'Blood Pressure', value: '120/80', unit: 'mmHg', icon: Activity, trend: 'up', color: 'text-success', bgColor: 'bg-success/10' },
  { label: 'Active Prescriptions', value: 3, unit: 'meds', icon: Pill, trend: 'stable', color: 'text-info', bgColor: 'bg-info/10' },
];

// Animated Counter Component
function AnimatedCounter({ value, duration = 2 }: { value: number; duration?: number }) {
  const [displayValue, setDisplayValue] = useState(0);
  
  useEffect(() => {
    let startTime: number;
    const startValue = 0;
    const endValue = value;
    
    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / (duration * 1000), 1);
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      setDisplayValue(Math.floor(startValue + (endValue - startValue) * easeOutQuart));
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    
    requestAnimationFrame(animate);
  }, [value, duration]);
  
  return <span>{displayValue}</span>;
}

export default function PatientDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [bookingDialogOpen, setBookingDialogOpen] = useState(false);

  useEffect(() => {
    if (user?.id) {
      fetchAppointments();
    }
  }, [user?.id]);

  const fetchAppointments = async () => {
    if (!user?.id) return;
    
    setLoading(true);
    try {
      const data = await appointmentsAPI.getPatientAppointments(user.id);
      setAppointments(data.appointments || []);
    } catch (error: any) {
      toast.error('Failed to load appointments');
      console.error('Error fetching appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatAppointmentDate = (dateString: string) => {
    try {
      const date = parseISO(dateString);
      if (isToday(date)) return 'Today';
      if (isTomorrow(date)) return 'Tomorrow';
      return format(date, 'MMM d');
    } catch {
      return dateString;
    }
  };

  const upcomingAppointments = appointments
    .filter(apt => apt.status === 'scheduled' || apt.status === 'in-progress')
    .slice(0, 5)
    .map(apt => ({
      ...apt,
      formattedDate: formatAppointmentDate(apt.date),
    }));

  const recentActivity = appointments
    .filter(apt => apt.status === 'completed')
    .slice(0, 3)
    .map(apt => ({
      type: 'Appointment',
      title: `Checkup with ${apt.doctor.name}`,
      time: format(parseISO(apt.date), 'MMM d'),
      status: 'completed',
    }));

  return (
    <DashboardLayout role="patient">
      <div className="space-y-6">
        {/* Welcome Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row md:items-center md:justify-between gap-4"
        >
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">
              Welcome back, {user?.name?.split(' ')[0] || 'Patient'}!
            </h1>
            <p className="text-muted-foreground mt-1">
              Here's an overview of your health journey
            </p>
          </div>
          <Button variant="gradient" onClick={() => setBookingDialogOpen(true)}>
            <Calendar className="w-4 h-4" />
            Book Appointment
          </Button>
        </motion.div>

        {/* Health Metrics */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          {healthMetrics.map((metric, index) => (
            <motion.div
              key={metric.label}
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ 
                delay: 0.1 + index * 0.1,
                type: "spring",
                stiffness: 100,
                damping: 15
              }}
              whileHover={{ 
                scale: 1.02,
                y: -4,
                transition: { duration: 0.2 }
              }}
              className="stat-card flex items-center gap-4 relative overflow-hidden group cursor-pointer"
            >
              {/* Animated background gradient */}
              <motion.div
                className={`absolute inset-0 ${metric.bgColor} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
                initial={false}
              />
              
              {/* Floating particles effect */}
              <motion.div
                className="absolute top-2 right-2 opacity-0 group-hover:opacity-100"
                animate={{ 
                  rotate: [0, 360],
                  scale: [1, 1.2, 1]
                }}
                transition={{ 
                  duration: 3,
                  repeat: Infinity,
                  ease: "linear"
                }}
              >
                <Sparkles className="w-4 h-4 text-primary" />
              </motion.div>
              
              <motion.div 
                className={`w-14 h-14 rounded-xl ${metric.bgColor} flex items-center justify-center relative z-10`}
                whileHover={{ rotate: [0, -10, 10, -10, 0] }}
                transition={{ duration: 0.5 }}
              >
                <metric.icon className={`w-7 h-7 ${metric.color}`} />
              </motion.div>
              <div className="relative z-10">
                <p className="text-sm text-muted-foreground">{metric.label}</p>
                <div className="flex items-baseline gap-1">
                  {typeof metric.value === 'number' ? (
                    <span className="text-2xl font-bold text-foreground">
                      <AnimatedCounter value={metric.value} />
                    </span>
                  ) : (
                    <span className="text-2xl font-bold text-foreground">{metric.value}</span>
                  )}
                  <span className="text-sm text-muted-foreground">{metric.unit}</span>
                </div>
              </div>
              {metric.trend === 'up' && (
                <motion.div
                  className="ml-auto relative z-10"
                  animate={{ y: [0, -4, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <TrendingUp className="w-4 h-4 text-success" />
                </motion.div>
              )}
            </motion.div>
          ))}
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Upcoming Appointments */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-2 bg-card rounded-2xl border border-border/50 p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-foreground">Upcoming Appointments</h2>
              <Button variant="ghost" size="sm" onClick={() => navigate('/patient/appointments')}>
                View All
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>

            <div className="space-y-4">
              {loading ? (
                <div className="text-center py-8 text-muted-foreground">Loading appointments...</div>
              ) : upcomingAppointments.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No upcoming appointments. Book one now!
                </div>
              ) : (
                upcomingAppointments.map((apt, index) => (
                  <motion.div
                    key={apt.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ x: 4, transition: { duration: 0.2 } }}
                    className="flex items-center gap-4 p-4 rounded-xl bg-secondary/50 hover:bg-secondary transition-all cursor-pointer group"
                  >
                    <motion.div
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      transition={{ type: "spring", stiffness: 300 }}
                    >
                      {apt.doctor.avatar ? (
                        <img
                          src={apt.doctor.avatar}
                          alt={apt.doctor.name}
                          className="w-12 h-12 rounded-full object-cover ring-2 ring-transparent group-hover:ring-primary/20 transition-all"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center ring-2 ring-transparent group-hover:ring-primary/20 transition-all">
                          <span className="text-primary font-semibold">{apt.doctor.name.charAt(0)}</span>
                        </div>
                      )}
                    </motion.div>
                    <div className="flex-1">
                      <p className="font-semibold text-foreground">{apt.doctor.name}</p>
                      <p className="text-sm text-muted-foreground">{apt.doctor.specialty}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-foreground">{apt.formattedDate}</p>
                      <p className="text-sm text-muted-foreground">{apt.time}</p>
                    </div>
                    <motion.div 
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        apt.type === 'Video Call' 
                          ? 'bg-info/10 text-info' 
                          : 'bg-success/10 text-success'
                      }`}
                      whileHover={{ scale: 1.05 }}
                    >
                      {apt.type}
                    </motion.div>
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>

          {/* Recent Activity */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-card rounded-2xl border border-border/50 p-6"
          >
            <h2 className="text-lg font-bold text-foreground mb-6">Recent Activity</h2>

            <div className="space-y-4">
              {recentActivity.map((activity, index) => (
                <div key={index} className="flex items-start gap-3">
                  <div className={`w-2 h-2 rounded-full mt-2 ${
                    activity.status === 'new' ? 'bg-accent' : 'bg-muted-foreground/30'
                  }`} />
                  <div>
                    <p className="text-xs text-muted-foreground">{activity.type}</p>
                    <p className="font-medium text-foreground text-sm">{activity.title}</p>
                    <p className="text-xs text-muted-foreground mt-1">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="grid grid-cols-2 md:grid-cols-3 gap-4"
        >
          {[
            { icon: Calendar, label: 'Book Appointment', color: 'bg-primary/10 text-primary', onClick: () => setBookingDialogOpen(true) },
            { icon: FileText, label: 'View Records', color: 'bg-success/10 text-success', onClick: () => navigate('/patient/records') },
            { icon: Pill, label: 'Prescriptions', color: 'bg-warning/10 text-warning', onClick: () => navigate('/patient/prescriptions') },
          ].map((action, index) => (
            <motion.button
              key={action.label}
              onClick={action.onClick}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + index * 0.1 }}
              whileHover={{ 
                y: -8,
                scale: 1.02,
                transition: { type: "spring", stiffness: 400, damping: 17 }
              }}
              whileTap={{ scale: 0.95 }}
              className="p-5 rounded-xl bg-card border border-border/50 hover:border-primary/30 transition-all card-hover text-center group relative overflow-hidden"
            >
              {/* Shimmer effect on hover */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
                initial={{ x: '-100%' }}
                whileHover={{ x: '100%' }}
                transition={{ duration: 0.6 }}
              />
              
              <motion.div 
                className={`w-12 h-12 rounded-xl ${action.color} flex items-center justify-center mx-auto mb-3 relative z-10`}
                whileHover={{ 
                  rotate: [0, -10, 10, -10, 0],
                  scale: 1.15
                }}
                transition={{ duration: 0.5 }}
              >
                <action.icon className="w-6 h-6" />
              </motion.div>
              <p className="font-medium text-foreground text-sm relative z-10">{action.label}</p>
            </motion.button>
          ))}
        </motion.div>

        <AppointmentBookingDialog
          open={bookingDialogOpen}
          onOpenChange={setBookingDialogOpen}
          onSuccess={fetchAppointments}
        />
      </div>
    </DashboardLayout>
  );
}
