import { motion } from 'framer-motion';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Pill, Calendar, User, Clock } from 'lucide-react';
import { format } from 'date-fns';

interface Prescription {
  id: string;
  medicine: string;
  dosage: string;
  type: string;
  frequency: string;
  duration: string;
  instructions?: string;
  doctorName: string;
  doctorSpecialty: string;
  prescribedDate: string;
  status: 'active' | 'completed' | 'expired';
}

const mockPrescriptions: Prescription[] = [
  {
    id: '1',
    medicine: 'Paracetamol',
    dosage: '500mg',
    type: 'Tablet',
    frequency: 'Twice Daily',
    duration: '7 Days',
    instructions: 'Take with food',
    doctorName: 'Dr. Michael Chen',
    doctorSpecialty: 'Cardiology',
    prescribedDate: '2024-01-15',
    status: 'active'
  },
  {
    id: '2',
    medicine: 'Amoxicillin',
    dosage: '500mg',
    type: 'Capsule',
    frequency: 'Three Times Daily',
    duration: '10 Days',
    instructions: 'Complete the full course',
    doctorName: 'Dr. Sarah Wilson',
    doctorSpecialty: 'General Medicine',
    prescribedDate: '2024-01-10',
    status: 'active'
  },
  {
    id: '3',
    medicine: 'Ibuprofen',
    dosage: '400mg',
    type: 'Tablet',
    frequency: 'As Needed',
    duration: '14 Days',
    doctorName: 'Dr. Michael Chen',
    doctorSpecialty: 'Cardiology',
    prescribedDate: '2024-01-05',
    status: 'active'
  },
  {
    id: '4',
    medicine: 'Metformin',
    dosage: '500mg',
    type: 'Tablet',
    frequency: 'Once Daily',
    duration: 'Ongoing',
    instructions: 'Take with breakfast',
    doctorName: 'Dr. Emily Davis',
    doctorSpecialty: 'Endocrinology',
    prescribedDate: '2023-12-20',
    status: 'active'
  },
  {
    id: '5',
    medicine: 'Omeprazole',
    dosage: '20mg',
    type: 'Capsule',
    frequency: 'Once Daily',
    duration: '30 Days',
    instructions: 'Take before breakfast',
    doctorName: 'Dr. Sarah Wilson',
    doctorSpecialty: 'General Medicine',
    prescribedDate: '2023-12-15',
    status: 'completed'
  }
];

export default function PatientPrescriptions() {
  const activePrescriptions = mockPrescriptions.filter(p => p.status === 'active');
  const completedPrescriptions = mockPrescriptions.filter(p => p.status === 'completed');

  return (
    <DashboardLayout role="patient">
      <div className="space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">My Prescriptions</h1>
          <p className="text-muted-foreground mt-1">
            View all medications prescribed by your doctors
          </p>
        </motion.div>

        {/* Active Prescriptions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-card rounded-2xl border border-border/50 p-6"
        >
          <h2 className="text-lg font-bold text-foreground mb-6">
            Active Prescriptions ({activePrescriptions.length})
          </h2>

          {activePrescriptions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No active prescriptions
            </div>
          ) : (
            <div className="space-y-4">
              {activePrescriptions.map((prescription) => (
                <div
                  key={prescription.id}
                  className="p-5 rounded-xl bg-primary/5 border border-primary/20 hover:bg-primary/10 transition-colors"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Pill className="w-6 h-6 text-primary" />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <div>
                          <p className="font-semibold text-foreground text-lg">{prescription.medicine}</p>
                          <p className="text-sm text-muted-foreground">
                            {prescription.dosage} • {prescription.type}
                          </p>
                        </div>
                        <div className="px-3 py-1 rounded-full text-xs font-medium bg-success/10 text-success">
                          Active
                        </div>
                      </div>

                      <div className="grid md:grid-cols-2 gap-4 text-sm">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Clock className="w-4 h-4" />
                          <span><strong>Frequency:</strong> {prescription.frequency}</span>
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Calendar className="w-4 h-4" />
                          <span><strong>Duration:</strong> {prescription.duration}</span>
                        </div>
                      </div>

                      {prescription.instructions && (
                        <div className="mt-3 p-3 rounded-lg bg-secondary/50 border border-border/30">
                          <p className="text-sm text-foreground">
                            <strong>Instructions:</strong> {prescription.instructions}
                          </p>
                        </div>
                      )}

                      <div className="mt-4 pt-4 border-t border-border/30">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <User className="w-4 h-4" />
                          <span>
                            Prescribed by <strong className="text-foreground">{prescription.doctorName}</strong> ({prescription.doctorSpecialty})
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          Prescribed on {format(new Date(prescription.prescribedDate), 'MMM d, yyyy')}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Completed Prescriptions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-card rounded-2xl border border-border/50 p-6"
        >
          <h2 className="text-lg font-bold text-foreground mb-6">
            Completed Prescriptions ({completedPrescriptions.length})
          </h2>

          {completedPrescriptions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No completed prescriptions
            </div>
          ) : (
            <div className="space-y-4">
              {completedPrescriptions.map((prescription) => (
                <div
                  key={prescription.id}
                  className="p-5 rounded-xl bg-secondary/30 border border-border/20 opacity-75"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-lg bg-muted/50 flex items-center justify-center flex-shrink-0">
                      <Pill className="w-6 h-6 text-muted-foreground" />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <div>
                          <p className="font-semibold text-foreground text-lg">{prescription.medicine}</p>
                          <p className="text-sm text-muted-foreground">
                            {prescription.dosage} • {prescription.type}
                          </p>
                        </div>
                        <div className="px-3 py-1 rounded-full text-xs font-medium bg-muted/50 text-muted-foreground">
                          Completed
                        </div>
                      </div>

                      <div className="grid md:grid-cols-2 gap-4 text-sm">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Clock className="w-4 h-4" />
                          <span><strong>Frequency:</strong> {prescription.frequency}</span>
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Calendar className="w-4 h-4" />
                          <span><strong>Duration:</strong> {prescription.duration}</span>
                        </div>
                      </div>

                      <div className="mt-4 pt-4 border-t border-border/30">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <User className="w-4 h-4" />
                          <span>
                            Prescribed by <strong className="text-foreground">{prescription.doctorName}</strong> ({prescription.doctorSpecialty})
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          Prescribed on {format(new Date(prescription.prescribedDate), 'MMM d, yyyy')}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </DashboardLayout>
  );
}

