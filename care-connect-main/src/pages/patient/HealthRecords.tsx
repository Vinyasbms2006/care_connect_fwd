import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { 
  FileText, 
  Heart,
  Activity,
  Calendar,
  TrendingUp,
  TrendingDown,
  Minus,
  Pulse
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { format } from 'date-fns';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

// Animated Number Component
function AnimatedNumber({ value, suffix = '' }: { value: number; suffix?: string }) {
  const [displayValue, setDisplayValue] = useState(0);
  
  useEffect(() => {
    let startTime: number;
    const startValue = 0;
    const endValue = value;
    const duration = 1500;
    
    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / duration, 1);
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      setDisplayValue(Math.floor(startValue + (endValue - startValue) * easeOutQuart));
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    
    requestAnimationFrame(animate);
  }, [value]);
  
  return <span>{displayValue}{suffix}</span>;
}

interface HealthRecord {
  id: string;
  date: string;
  type: 'appointment' | 'lab' | 'prescription' | 'diagnosis';
  title: string;
  description: string;
  doctor?: string;
}

interface VitalSign {
  date: string;
  heartRate: number;
  bloodPressure: {
    systolic: number;
    diastolic: number;
  };
}

export default function HealthRecords() {
  const { user } = useAuth();
  const [healthRecords, setHealthRecords] = useState<HealthRecord[]>([]);
  const [vitalSigns, setVitalSigns] = useState<VitalSign[]>([]);
  const [currentHeartRate, setCurrentHeartRate] = useState(72);
  const [currentBloodPressure, setCurrentBloodPressure] = useState({ systolic: 120, diastolic: 80 });

  useEffect(() => {
    // Load mock data - in real app, this would come from API
    loadHealthData();
  }, []);

  const loadHealthData = () => {
    // Mock health records
    const mockRecords: HealthRecord[] = [
      {
        id: '1',
        date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        type: 'appointment',
        title: 'Annual Checkup',
        description: 'Routine annual physical examination. All vitals within normal range.',
        doctor: 'Dr. Michael Chen'
      },
      {
        id: '2',
        date: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
        type: 'lab',
        title: 'Blood Work Results',
        description: 'Complete blood count (CBC) and metabolic panel. All values within normal limits.',
        doctor: 'Dr. Sarah Wilson'
      },
      {
        id: '3',
        date: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
        type: 'prescription',
        title: 'Prescription: Vitamin D',
        description: 'Vitamin D supplement 1000 IU daily for 3 months.',
        doctor: 'Dr. Michael Chen'
      },
      {
        id: '4',
        date: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000).toISOString(),
        type: 'diagnosis',
        title: 'Diagnosis: Seasonal Allergies',
        description: 'Diagnosed with seasonal allergies. Prescribed antihistamine.',
        doctor: 'Dr. Sarah Wilson'
      }
    ];

    // Mock vital signs history
    const mockVitals: VitalSign[] = [
      { date: new Date(Date.now() - 0).toISOString(), heartRate: 72, bloodPressure: { systolic: 120, diastolic: 80 } },
      { date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), heartRate: 75, bloodPressure: { systolic: 118, diastolic: 78 } },
      { date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(), heartRate: 70, bloodPressure: { systolic: 122, diastolic: 82 } },
      { date: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000).toISOString(), heartRate: 73, bloodPressure: { systolic: 119, diastolic: 79 } },
      { date: new Date(Date.now() - 28 * 24 * 60 * 60 * 1000).toISOString(), heartRate: 74, bloodPressure: { systolic: 121, diastolic: 81 } },
    ];

    setHealthRecords(mockRecords);
    setVitalSigns(mockVitals);
    
    if (mockVitals.length > 0) {
      const latest = mockVitals[0];
      setCurrentHeartRate(latest.heartRate);
      setCurrentBloodPressure(latest.bloodPressure);
    }
  };

  const getRecordIcon = (type: string) => {
    switch (type) {
      case 'appointment':
        return Calendar;
      case 'lab':
        return Activity;
      case 'prescription':
        return FileText;
      case 'diagnosis':
        return FileText;
      default:
        return FileText;
    }
  };

  const getRecordColor = (type: string) => {
    switch (type) {
      case 'appointment':
        return 'text-primary';
      case 'lab':
        return 'text-success';
      case 'prescription':
        return 'text-warning';
      case 'diagnosis':
        return 'text-info';
      default:
        return 'text-muted-foreground';
    }
  };

  const getHeartRateTrend = () => {
    if (vitalSigns.length < 2) return 'stable';
    const recent = vitalSigns[0].heartRate;
    const previous = vitalSigns[1].heartRate;
    if (recent > previous) return 'up';
    if (recent < previous) return 'down';
    return 'stable';
  };

  const getBPTrend = () => {
    if (vitalSigns.length < 2) return 'stable';
    const recent = vitalSigns[0].bloodPressure.systolic;
    const previous = vitalSigns[1].bloodPressure.systolic;
    if (recent > previous) return 'up';
    if (recent < previous) return 'down';
    return 'stable';
  };

  return (
    <DashboardLayout role="patient">
      <div className="space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">Health Records</h1>
          <p className="text-muted-foreground mt-1">
            View your medical history and vital signs
          </p>
        </motion.div>

        {/* Current Vital Signs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 100 }}
            whileHover={{ scale: 1.02, y: -4 }}
          >
            <Card className="relative overflow-hidden group">
              {/* Pulsing background effect */}
              <motion.div
                className="absolute inset-0 bg-destructive/5"
                animate={{
                  scale: [1, 1.1, 1],
                  opacity: [0.3, 0.5, 0.3]
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              />
              
              <CardHeader className="relative z-10">
                <CardTitle className="flex items-center gap-2">
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  >
                    <Heart className="w-5 h-5 text-destructive" />
                  </motion.div>
                  Heart Rate
                </CardTitle>
                <CardDescription>Current heart rate measurement</CardDescription>
              </CardHeader>
              <CardContent className="relative z-10">
                <div className="flex items-baseline gap-2">
                  <motion.span 
                    className="text-4xl font-bold text-foreground"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
                  >
                    <AnimatedNumber value={currentHeartRate} />
                  </motion.span>
                  <span className="text-muted-foreground">bpm</span>
                  <motion.div
                    animate={{ 
                      y: getHeartRateTrend() === 'up' ? [-2, 2, -2] : 
                          getHeartRateTrend() === 'down' ? [2, -2, 2] : 0
                    }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  >
                    {getHeartRateTrend() === 'up' && <TrendingUp className="w-5 h-5 text-success" />}
                    {getHeartRateTrend() === 'down' && <TrendingDown className="w-5 h-5 text-warning" />}
                    {getHeartRateTrend() === 'stable' && <Minus className="w-5 h-5 text-muted-foreground" />}
                  </motion.div>
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  Normal range: 60-100 bpm
                </p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, type: "spring", stiffness: 100 }}
            whileHover={{ scale: 1.02, y: -4 }}
          >
            <Card className="relative overflow-hidden group">
              {/* Animated gradient background */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent"
                animate={{
                  backgroundPosition: ['0% 0%', '100% 100%'],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  repeatType: "reverse"
                }}
              />
              
              <CardHeader className="relative z-10">
                <CardTitle className="flex items-center gap-2">
                  <motion.div
                    animate={{ rotate: [0, 10, -10, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <Activity className="w-5 h-5 text-primary" />
                  </motion.div>
                  Blood Pressure
                </CardTitle>
                <CardDescription>Current blood pressure measurement</CardDescription>
              </CardHeader>
              <CardContent className="relative z-10">
                <div className="flex items-baseline gap-2">
                  <motion.span 
                    className="text-4xl font-bold text-foreground"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.4, type: "spring", stiffness: 200 }}
                  >
                    <AnimatedNumber value={currentBloodPressure.systolic} />/
                    <AnimatedNumber value={currentBloodPressure.diastolic} />
                  </motion.span>
                  <span className="text-muted-foreground">mmHg</span>
                  <motion.div
                    animate={{ 
                      y: getBPTrend() === 'up' ? [-2, 2, -2] : 
                          getBPTrend() === 'down' ? [2, -2, 2] : 0
                    }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  >
                    {getBPTrend() === 'up' && <TrendingUp className="w-5 h-5 text-warning" />}
                    {getBPTrend() === 'down' && <TrendingDown className="w-5 h-5 text-success" />}
                    {getBPTrend() === 'stable' && <Minus className="w-5 h-5 text-muted-foreground" />}
                  </motion.div>
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  Normal range: 90/60 - 120/80 mmHg
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>

        {/* Tabs for Records and Vital Signs History */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Tabs defaultValue="records" className="w-full">
            <TabsList>
              <TabsTrigger value="records">Medical Records</TabsTrigger>
              <TabsTrigger value="vitals">Vital Signs History</TabsTrigger>
            </TabsList>

            <TabsContent value="records" className="mt-6">
              <div className="space-y-4">
                {healthRecords.length === 0 ? (
                  <p className="text-center py-8 text-muted-foreground">No health records available</p>
                ) : (
                  healthRecords.map((record, index) => {
                    const Icon = getRecordIcon(record.type);
                    const colorClass = getRecordColor(record.type);
                    
                    return (
                      <motion.div
                        key={record.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        whileHover={{ x: 4, scale: 1.01 }}
                      >
                      <Card className="cursor-pointer group">
                        <CardHeader>
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-3">
                              <motion.div
                                whileHover={{ rotate: 360 }}
                                transition={{ duration: 0.5 }}
                              >
                                <Icon className={`w-5 h-5 ${colorClass}`} />
                              </motion.div>
                              <div>
                                <CardTitle className="text-lg">{record.title}</CardTitle>
                                <CardDescription>
                                  {format(new Date(record.date), 'MMMM d, yyyy')}
                                  {record.doctor && ` • ${record.doctor}`}
                                </CardDescription>
                              </div>
                            </div>
                            <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${
                              record.type === 'appointment' ? 'bg-primary/10 text-primary' :
                              record.type === 'lab' ? 'bg-success/10 text-success' :
                              record.type === 'prescription' ? 'bg-warning/10 text-warning' :
                              'bg-info/10 text-info'
                            }`}>
                              {record.type}
                            </span>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <p className="text-muted-foreground">{record.description}</p>
                        </CardContent>
                      </Card>
                      </motion.div>
                    );
                  })
                )}
              </div>
            </TabsContent>

            <TabsContent value="vitals" className="mt-6">
              <div className="space-y-4">
                {vitalSigns.length === 0 ? (
                  <p className="text-center py-8 text-muted-foreground">No vital signs history available</p>
                ) : (
                  vitalSigns.map((vital, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      whileHover={{ y: -4, scale: 1.02 }}
                    >
                    <Card className="cursor-pointer">
                      <CardHeader>
                        <CardTitle className="text-lg">
                          {format(new Date(vital.date), 'MMMM d, yyyy')}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm text-muted-foreground mb-1">Heart Rate</p>
                            <p className="text-2xl font-bold text-foreground">{vital.heartRate} bpm</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground mb-1">Blood Pressure</p>
                            <p className="text-2xl font-bold text-foreground">
                              {vital.bloodPressure.systolic}/{vital.bloodPressure.diastolic} mmHg
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    </motion.div>
                  ))
                )}
              </div>
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>
    </DashboardLayout>
  );
}

