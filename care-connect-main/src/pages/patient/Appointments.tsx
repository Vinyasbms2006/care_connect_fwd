import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { appointmentsAPI } from '@/lib/api';
import { format, isToday, isTomorrow, parseISO, isPast, isFuture } from 'date-fns';
import { toast } from 'sonner';
import { Calendar, X, Clock, User, MapPin, Video } from 'lucide-react';
import { AppointmentBookingDialog } from '@/components/AppointmentBookingDialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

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
  notes?: string;
}

export default function PatientAppointments() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [bookingDialogOpen, setBookingDialogOpen] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [appointmentToCancel, setAppointmentToCancel] = useState<Appointment | null>(null);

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

  const handleCancelAppointment = async () => {
    if (!appointmentToCancel) return;

    try {
      await appointmentsAPI.cancelAppointment(appointmentToCancel.id);
      toast.success('Appointment cancelled successfully');
      setCancelDialogOpen(false);
      setAppointmentToCancel(null);
      fetchAppointments();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to cancel appointment');
    }
  };

  const formatAppointmentDate = (dateString: string) => {
    try {
      const date = parseISO(dateString);
      if (isToday(date)) return 'Today';
      if (isTomorrow(date)) return 'Tomorrow';
      return format(date, 'MMM d, yyyy');
    } catch {
      return dateString;
    }
  };

  const formatAppointmentTime = (timeString: string) => {
    return timeString;
  };

  const upcomingAppointments = appointments
    .filter(apt => {
      const aptDate = parseISO(apt.date);
      return (apt.status === 'scheduled' || apt.status === 'in-progress') && isFuture(aptDate);
    })
    .sort((a, b) => {
      const dateA = parseISO(a.date);
      const dateB = parseISO(b.date);
      if (dateA.getTime() === dateB.getTime()) {
        return a.time.localeCompare(b.time);
      }
      return dateA.getTime() - dateB.getTime();
    });

  const pastAppointments = appointments
    .filter(apt => {
      const aptDate = parseISO(apt.date);
      return apt.status === 'completed' || isPast(aptDate);
    })
    .sort((a, b) => {
      const dateA = parseISO(a.date);
      const dateB = parseISO(b.date);
      if (dateA.getTime() === dateB.getTime()) {
        return b.time.localeCompare(a.time);
      }
      return dateB.getTime() - dateA.getTime();
    });

  const canCancel = (appointment: Appointment) => {
    const aptDate = parseISO(appointment.date);
    const now = new Date();
    const hoursUntilAppointment = (aptDate.getTime() - now.getTime()) / (1000 * 60 * 60);
    return (appointment.status === 'scheduled' || appointment.status === 'in-progress') && 
           isFuture(aptDate) && 
           hoursUntilAppointment >= 24; // Can cancel if more than 24 hours away
  };

  return (
    <DashboardLayout role="patient">
      <div className="space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row md:items-center md:justify-between gap-4"
        >
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">My Appointments</h1>
            <p className="text-muted-foreground mt-1">
              Manage and view all your appointments
            </p>
          </div>
          <Button variant="gradient" onClick={() => setBookingDialogOpen(true)}>
            <Calendar className="w-4 h-4 mr-2" />
            Book New Appointment
          </Button>
        </motion.div>

        {/* Upcoming Appointments */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-card rounded-2xl border border-border/50 p-6"
        >
          <h2 className="text-lg font-bold text-foreground mb-6">Upcoming Appointments</h2>

          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Loading appointments...</div>
          ) : upcomingAppointments.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No upcoming appointments. Book one now!
            </div>
          ) : (
            <div className="space-y-4">
              {upcomingAppointments.map((apt) => (
                <div
                  key={apt.id}
                  className="flex items-center gap-4 p-4 rounded-xl bg-secondary/50 hover:bg-secondary transition-colors border border-border/30"
                >
                  <div className="flex-shrink-0">
                    {apt.doctor.avatar ? (
                      <img
                        src={apt.doctor.avatar}
                        alt={apt.doctor.name}
                        className="w-16 h-16 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                        <User className="w-8 h-8 text-primary" />
                      </div>
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-semibold text-foreground text-lg">{apt.doctor.name}</p>
                        <p className="text-sm text-muted-foreground">{apt.doctor.specialty}</p>
                      </div>
                      <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                        apt.type === 'Video Call' 
                          ? 'bg-info/10 text-info' 
                          : 'bg-success/10 text-success'
                      }`}>
                        {apt.type}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4 mt-3 text-sm">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Calendar className="w-4 h-4" />
                        <span>{formatAppointmentDate(apt.date)}</span>
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Clock className="w-4 h-4" />
                        <span>{formatAppointmentTime(apt.time)}</span>
                      </div>
                      {apt.type === 'In-Person' ? (
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <MapPin className="w-4 h-4" />
                          <span>Clinic</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Video className="w-4 h-4" />
                          <span>Video Call</span>
                        </div>
                      )}
                    </div>
                    
                    {apt.notes && (
                      <p className="text-sm text-muted-foreground mt-2 italic">Note: {apt.notes}</p>
                    )}
                  </div>

                  {canCancel(apt) && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setAppointmentToCancel(apt);
                        setCancelDialogOpen(true);
                      }}
                      className="flex-shrink-0"
                    >
                      <X className="w-4 h-4 mr-2" />
                      Cancel
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Past Appointments */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-card rounded-2xl border border-border/50 p-6"
        >
          <h2 className="text-lg font-bold text-foreground mb-6">Past Appointments</h2>

          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Loading appointments...</div>
          ) : pastAppointments.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No past appointments
            </div>
          ) : (
            <div className="space-y-4">
              {pastAppointments.map((apt) => (
                <div
                  key={apt.id}
                  className="flex items-center gap-4 p-4 rounded-xl bg-secondary/30 hover:bg-secondary/50 transition-colors border border-border/20 opacity-75"
                >
                  <div className="flex-shrink-0">
                    {apt.doctor.avatar ? (
                      <img
                        src={apt.doctor.avatar}
                        alt={apt.doctor.name}
                        className="w-16 h-16 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                        <User className="w-8 h-8 text-primary" />
                      </div>
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-semibold text-foreground text-lg">{apt.doctor.name}</p>
                        <p className="text-sm text-muted-foreground">{apt.doctor.specialty}</p>
                      </div>
                      <div className={`px-3 py-1 rounded-full text-xs font-medium bg-success/10 text-success`}>
                        Completed
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4 mt-3 text-sm">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Calendar className="w-4 h-4" />
                        <span>{formatAppointmentDate(apt.date)}</span>
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Clock className="w-4 h-4" />
                        <span>{formatAppointmentTime(apt.time)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Cancel Confirmation Dialog */}
        <AlertDialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Cancel Appointment</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to cancel your appointment with {appointmentToCancel?.doctor.name} on {appointmentToCancel && formatAppointmentDate(appointmentToCancel.date)} at {appointmentToCancel?.time}?
                This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep Appointment</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleCancelAppointment}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Cancel Appointment
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <AppointmentBookingDialog
          open={bookingDialogOpen}
          onOpenChange={setBookingDialogOpen}
          onSuccess={fetchAppointments}
        />
      </div>
    </DashboardLayout>
  );
}

