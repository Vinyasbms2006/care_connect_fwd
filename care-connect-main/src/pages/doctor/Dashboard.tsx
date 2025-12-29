import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { 
  Calendar,
  Clock, 
  User,
  MapPin,
  Video,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/contexts/AuthContext';
import { appointmentsAPI } from '@/lib/api';
import { format, parseISO, isPast, isFuture } from 'date-fns';
import { toast } from 'sonner';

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

// Time slots for availability management
const timeSlots = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '12:00', '12:30', '13:00', '13:30', '14:00', '14:30',
  '15:00', '15:30', '16:00', '16:30', '17:00'
];

export default function DoctorDashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [availability, setAvailability] = useState<Record<string, boolean>>({});
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [showAvailability, setShowAvailability] = useState(false);

  useEffect(() => {
    if (user?.id) {
      fetchAllAppointments();
      loadAvailability();
    }
  }, [user?.id]);

  const fetchAllAppointments = async () => {
    if (!user?.id) return;
    
    setLoading(true);
    try {
      // Fetch all appointments (no date filter)
      const data = await appointmentsAPI.getDoctorSchedule(user.id);
      setAppointments(data.appointments || []);
    } catch (error: any) {
      toast.error('Failed to load appointments');
      console.error('Error fetching appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadAvailability = () => {
    // Load availability from localStorage
    const saved = localStorage.getItem(`availability_${user?.id}_${selectedDate}`);
    if (saved) {
      setAvailability(JSON.parse(saved));
    } else {
      // Default: all slots available
      const defaultAvailability: Record<string, boolean> = {};
      timeSlots.forEach(slot => {
        defaultAvailability[slot] = true;
      });
      setAvailability(defaultAvailability);
    }
  };

  useEffect(() => {
    loadAvailability();
  }, [selectedDate]);

  const handleAvailabilityToggle = (slot: string) => {
    const newAvailability = {
      ...availability,
      [slot]: !availability[slot]
    };
    setAvailability(newAvailability);
    localStorage.setItem(`availability_${user?.id}_${selectedDate}`, JSON.stringify(newAvailability));
    toast.success(`Slot ${slot} ${newAvailability[slot] ? 'enabled' : 'disabled'}`);
  };

  const handleToggleAllDay = (available: boolean) => {
    const newAvailability: Record<string, boolean> = {};
    timeSlots.forEach(slot => {
      newAvailability[slot] = available;
    });
    setAvailability(newAvailability);
    localStorage.setItem(`availability_${user?.id}_${selectedDate}`, JSON.stringify(newAvailability));
    toast.success(`All slots ${available ? 'enabled' : 'disabled'} for this day`);
  };

  const formatAppointmentDate = (dateString: string) => {
    try {
      const date = parseISO(dateString);
      return format(date, 'MMM d, yyyy');
    } catch {
      return dateString;
    }
  };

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

  const allSlotsAvailable = timeSlots.every(slot => availability[slot] === true);
  const allSlotsUnavailable = timeSlots.every(slot => availability[slot] === false);

  return (
    <DashboardLayout role="doctor">
      <div className="space-y-6">
        {/* Welcome Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row md:items-center md:justify-between gap-4"
        >
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">
              Good morning, {user?.name || 'Doctor'}!
            </h1>
            <p className="text-muted-foreground mt-1">
              Manage your schedule and appointments
            </p>
          </div>
        </motion.div>

        {/* Appointments Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-card rounded-2xl border border-border/50 p-6"
        >
          <Tabs defaultValue="future" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="future">
                Future Appointments ({futureAppointments.length})
              </TabsTrigger>
              <TabsTrigger value="past">
                Past Appointments ({pastAppointments.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="future" className="mt-6">
              {loading ? (
                <div className="text-center py-8 text-muted-foreground">Loading appointments...</div>
              ) : futureAppointments.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No future appointments scheduled
                </div>
              ) : (
                <div className="space-y-4">
                  {futureAppointments.map((apt) => (
                    <div
                      key={apt.id}
                      className={`flex items-center gap-4 p-4 rounded-xl transition-colors border ${
                        apt.status === 'in-progress' 
                          ? 'bg-primary/5 border-primary/20' 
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
                            <Calendar className="w-4 h-4" />
                            <span>{formatAppointmentDate(apt.date)}</span>
                          </div>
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
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="past" className="mt-6">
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
                          <div className="px-3 py-1 rounded-full text-xs font-medium bg-success/10 text-success">
                            Completed
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-4 mt-2 text-sm">
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Calendar className="w-4 h-4" />
                            <span>{formatAppointmentDate(apt.date)}</span>
                          </div>
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Clock className="w-4 h-4" />
                            <span>{apt.time}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </motion.div>

        {/* Manage Availability Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-card rounded-2xl border border-border/50 p-6"
        >
          <Button
            variant="outline"
            className="w-full justify-between"
            onClick={() => setShowAvailability(!showAvailability)}
          >
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              <span>Manage Availability</span>
            </div>
            {showAvailability ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </Button>

          {showAvailability && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-base font-semibold">Date Selection</Label>
                  <p className="text-sm text-muted-foreground mt-1">
                    Select a date to manage availability
                  </p>
                </div>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="px-3 py-2 rounded-md border border-input bg-background text-sm"
                />
              </div>

              {/* Full Day Toggle */}
              <div className="p-4 rounded-lg bg-secondary/50 border border-border/30">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <Label className="text-base font-semibold">Entire Day</Label>
                    <p className="text-sm text-muted-foreground">
                      {allSlotsAvailable ? 'All slots are available' : allSlotsUnavailable ? 'All slots are unavailable' : 'Mixed availability'}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant={allSlotsAvailable ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleToggleAllDay(true)}
                    >
                      Available
                    </Button>
                    <Button
                      variant={allSlotsUnavailable ? "destructive" : "outline"}
                      size="sm"
                      onClick={() => handleToggleAllDay(false)}
                    >
                      Unavailable
                    </Button>
                  </div>
                </div>
              </div>

              {/* Time Slots */}
              <div>
                <Label className="text-base font-semibold mb-3 block">Time Slots</Label>
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-9 gap-3">
                  {timeSlots.map((slot) => {
                    const isBooked = appointments.some(
                      apt => apt.time === slot && format(parseISO(apt.date), 'yyyy-MM-dd') === selectedDate
                    );
                    const isAvailable = availability[slot] ?? true;

                    return (
                      <div
                        key={slot}
                        className={`p-3 rounded-lg border-2 transition-all ${
                          isBooked
                            ? 'border-destructive/50 bg-destructive/5'
                            : isAvailable
                            ? 'border-primary/30 bg-primary/5 hover:border-primary/50'
                            : 'border-muted bg-muted/30 opacity-50'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-foreground">{slot}</span>
                          <Switch
                            checked={isAvailable && !isBooked}
                            onCheckedChange={() => handleAvailabilityToggle(slot)}
                            disabled={isBooked}
                          />
                        </div>
                        {isBooked && (
                          <p className="text-xs text-destructive">Booked</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>
    </DashboardLayout>
  );
}
