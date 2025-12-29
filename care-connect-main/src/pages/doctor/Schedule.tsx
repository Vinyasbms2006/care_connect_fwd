import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { 
  Calendar, 
  Clock, 
  User,
  Video,
  MapPin,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { appointmentsAPI } from '@/lib/api';
import { format, parseISO, isToday, isPast, isFuture, startOfWeek, endOfWeek, eachDayOfInterval, addDays } from 'date-fns';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface Appointment {
  id: string;
  patient: {
    id: string;
    name: string;
    avatar?: string;
  };
  date: string;
  time: string;
  type: string;
  status: string;
  notes?: string;
}

export default function DoctorSchedule() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'day' | 'week'>('week');

  useEffect(() => {
    if (user?.id) {
      fetchAppointments();
    }
  }, [user?.id, selectedDate]);

  const fetchAppointments = async () => {
    if (!user?.id) return;
    
    setLoading(true);
    try {
      const data = await appointmentsAPI.getDoctorSchedule(user.id);
      setAppointments(data.appointments || []);
    } catch (error: any) {
      toast.error('Failed to load schedule');
      console.error('Error fetching appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatAppointmentDate = (dateString: string) => {
    try {
      const date = parseISO(dateString);
      return format(date, 'MMM d, yyyy');
    } catch {
      return dateString;
    }
  };

  const getAppointmentsForDate = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return appointments.filter(apt => {
      const aptDate = format(parseISO(apt.date), 'yyyy-MM-dd');
      return aptDate === dateStr;
    }).sort((a, b) => a.time.localeCompare(b.time));
  };

  const weekDays = viewMode === 'week' 
    ? eachDayOfInterval({
        start: startOfWeek(selectedDate, { weekStartsOn: 1 }),
        end: endOfWeek(selectedDate, { weekStartsOn: 1 })
      })
    : [selectedDate];

  const futureAppointments = appointments
    .filter(apt => {
      const aptDate = parseISO(apt.date);
      return isFuture(aptDate) || apt.status === 'scheduled' || apt.status === 'in-progress';
    })
    .sort((a, b) => {
      const dateA = parseISO(a.date);
      const dateB = parseISO(b.date);
      if (dateA.getTime() === dateB.getTime()) {
        return a.time.localeCompare(b.time);
      }
      return dateA.getTime() - dateB.getTime();
    });

  return (
    <DashboardLayout role="doctor">
      <div className="space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row md:items-center md:justify-between gap-4"
        >
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">My Schedule</h1>
            <p className="text-muted-foreground mt-1">
              View and manage your appointments
            </p>
          </div>
          <div className="flex gap-2">
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                variant={viewMode === 'day' ? 'default' : 'outline'}
                onClick={() => setViewMode('day')}
              >
                Day View
              </Button>
            </motion.div>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                variant={viewMode === 'week' ? 'default' : 'outline'}
                onClick={() => setViewMode('week')}
              >
                Week View
              </Button>
            </motion.div>
          </div>
        </motion.div>

        {/* Date Navigation */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex items-center justify-between bg-card rounded-2xl border border-border/50 p-4"
        >
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button
              variant="outline"
              onClick={() => setSelectedDate(addDays(selectedDate, viewMode === 'week' ? -7 : -1))}
            >
              <ChevronLeft className="w-4 h-4 mr-1" />
              Previous
            </Button>
          </motion.div>
          <div className="text-center">
            <h3 className="font-semibold text-foreground">
              {viewMode === 'week' 
                ? `Week of ${format(startOfWeek(selectedDate, { weekStartsOn: 1 }), 'MMM d')} - ${format(endOfWeek(selectedDate, { weekStartsOn: 1 }), 'MMM d, yyyy')}`
                : format(selectedDate, 'EEEE, MMMM d, yyyy')
              }
            </h3>
          </div>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button
              variant="outline"
              onClick={() => setSelectedDate(addDays(selectedDate, viewMode === 'week' ? 7 : 1))}
            >
              Next
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </motion.div>
        </motion.div>

        {/* Schedule View */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-card rounded-2xl border border-border/50 p-6"
        >
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Loading schedule...</div>
          ) : (
            <div className="space-y-6">
              {weekDays.map((day, index) => {
                const dayAppointments = getAppointmentsForDate(day);
                const isDayToday = isToday(day);
                
                return (
                  <motion.div 
                    key={index} 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="border-b border-border/30 last:border-0 pb-6 last:pb-0"
                  >
                    <div className="flex items-center gap-3 mb-4">
                      <Calendar className="w-5 h-5 text-primary" />
                      <h3 className={`text-lg font-bold ${isDayToday ? 'text-primary' : 'text-foreground'}`}>
                        {format(day, 'EEEE, MMMM d')}
                        {isDayToday && <span className="ml-2 text-sm font-normal">(Today)</span>}
                      </h3>
                      <span className="text-sm text-muted-foreground">
                        ({dayAppointments.length} appointment{dayAppointments.length !== 1 ? 's' : ''})
                      </span>
                    </div>
                    
                    {dayAppointments.length === 0 ? (
                      <p className="text-sm text-muted-foreground ml-8">No appointments scheduled</p>
                    ) : (
                      <div className="space-y-3 ml-8">
                        {dayAppointments.map((apt, aptIndex) => (
                          <motion.div
                            key={apt.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: (index * 0.1) + (aptIndex * 0.05) }}
                            whileHover={{ x: 4, scale: 1.01 }}
                            className={`flex items-center gap-4 p-4 rounded-xl border transition-colors cursor-pointer ${
                              apt.status === 'in-progress' 
                                ? 'bg-primary/5 border-primary/20' 
                                : apt.status === 'completed'
                                ? 'bg-secondary/30 border-border/20 opacity-75'
                                : 'bg-secondary/50 hover:bg-secondary border-border/30'
                            }`}
                          >
                            <div className="flex-shrink-0">
                              {apt.patient.avatar ? (
                                <img
                                  src={apt.patient.avatar}
                                  alt={apt.patient.name}
                                  className="w-12 h-12 rounded-full object-cover"
                                />
                              ) : (
                                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                                  <User className="w-6 h-6 text-primary" />
                                </div>
                              )}
                            </div>
                            
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-4">
                                <div>
                                  <p className="font-semibold text-foreground">{apt.patient.name}</p>
                                  <p className="text-sm text-muted-foreground">{apt.type}</p>
                                </div>
                                <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                                  apt.status === 'completed' 
                                    ? 'bg-success/10 text-success' 
                                    : apt.status === 'in-progress'
                                    ? 'bg-primary/10 text-primary'
                                    : 'bg-secondary text-muted-foreground'
                                }`}>
                                  {apt.status === 'completed' ? 'Completed' : apt.status === 'in-progress' ? 'In Progress' : 'Scheduled'}
                                </div>
                              </div>
                              
                              <div className="flex items-center gap-4 mt-2 text-sm">
                                <div className="flex items-center gap-2 text-muted-foreground">
                                  <Clock className="w-4 h-4" />
                                  <span>{apt.time}</span>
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
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.div>

        {/* Upcoming Appointments Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-card rounded-2xl border border-border/50 p-6"
        >
          <h2 className="text-lg font-bold text-foreground mb-4">All Upcoming Appointments</h2>
          {futureAppointments.length === 0 ? (
            <p className="text-sm text-muted-foreground">No upcoming appointments</p>
          ) : (
            <div className="space-y-3">
              {futureAppointments.slice(0, 10).map((apt, index) => (
                <motion.div
                  key={apt.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ x: 4, scale: 1.01 }}
                  className="flex items-center gap-4 p-3 rounded-xl bg-secondary/50 hover:bg-secondary transition-colors cursor-pointer"
                >
                  <div className="flex-1">
                    <p className="font-medium text-foreground">{apt.patient.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatAppointmentDate(apt.date)} at {apt.time}
                    </p>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                    apt.status === 'in-progress'
                      ? 'bg-primary/10 text-primary'
                      : 'bg-secondary text-muted-foreground'
                  }`}>
                    {apt.status === 'in-progress' ? 'In Progress' : 'Scheduled'}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </DashboardLayout>
  );
}

