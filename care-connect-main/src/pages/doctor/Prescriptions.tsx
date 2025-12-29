import { motion } from 'framer-motion';
import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Search, Pill, X } from 'lucide-react';
import { toast } from 'sonner';

interface Medicine {
  id: string;
  name: string;
  dosage: string;
  type: string;
  description: string;
}

const availableMedicines: Medicine[] = [
  { id: '1', name: 'Paracetamol', dosage: '500mg', type: 'Tablet', description: 'Pain reliever and fever reducer' },
  { id: '2', name: 'Ibuprofen', dosage: '400mg', type: 'Tablet', description: 'Anti-inflammatory and pain reliever' },
  { id: '3', name: 'Amoxicillin', dosage: '500mg', type: 'Capsule', description: 'Antibiotic for bacterial infections' },
  { id: '4', name: 'Aspirin', dosage: '100mg', type: 'Tablet', description: 'Blood thinner and pain reliever' },
  { id: '5', name: 'Metformin', dosage: '500mg', type: 'Tablet', description: 'Diabetes medication' },
  { id: '6', name: 'Atorvastatin', dosage: '20mg', type: 'Tablet', description: 'Cholesterol lowering medication' },
  { id: '7', name: 'Omeprazole', dosage: '20mg', type: 'Capsule', description: 'Acid reflux medication' },
  { id: '8', name: 'Levothyroxine', dosage: '50mcg', type: 'Tablet', description: 'Thyroid hormone replacement' },
  { id: '9', name: 'Amlodipine', dosage: '5mg', type: 'Tablet', description: 'Blood pressure medication' },
  { id: '10', name: 'Metoprolol', dosage: '50mg', type: 'Tablet', description: 'Beta blocker for heart conditions' },
  { id: '11', name: 'Losartan', dosage: '50mg', type: 'Tablet', description: 'Blood pressure medication' },
  { id: '12', name: 'Albuterol', dosage: '100mcg', type: 'Inhaler', description: 'Asthma medication' },
  { id: '13', name: 'Prednisone', dosage: '10mg', type: 'Tablet', description: 'Corticosteroid for inflammation' },
  { id: '14', name: 'Warfarin', dosage: '5mg', type: 'Tablet', description: 'Blood thinner' },
  { id: '15', name: 'Furosemide', dosage: '40mg', type: 'Tablet', description: 'Diuretic for fluid retention' },
  { id: '16', name: 'Sertraline', dosage: '50mg', type: 'Tablet', description: 'Antidepressant' },
  { id: '17', name: 'Gabapentin', dosage: '300mg', type: 'Capsule', description: 'Nerve pain medication' },
  { id: '18', name: 'Tramadol', dosage: '50mg', type: 'Tablet', description: 'Pain reliever' },
  { id: '19', name: 'Ciprofloxacin', dosage: '500mg', type: 'Tablet', description: 'Antibiotic' },
  { id: '20', name: 'Doxycycline', dosage: '100mg', type: 'Capsule', description: 'Antibiotic for infections' }
];

export default function DoctorPrescriptions() {
  const [medicines] = useState<Medicine[]>(availableMedicines);
  const [searchQuery, setSearchQuery] = useState('');
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [selectedMedicine, setSelectedMedicine] = useState<Medicine | null>(null);
  const [prescriptionData, setPrescriptionData] = useState({
    patientId: '',
    patientName: '',
    frequency: '',
    duration: '',
    instructions: ''
  });

  const filteredMedicines = medicines.filter(med =>
    med.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    med.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddPrescription = () => {
    if (!selectedMedicine) {
      toast.error('Please select a medicine');
      return;
    }
    if (!prescriptionData.patientName || !prescriptionData.frequency || !prescriptionData.duration) {
      toast.error('Please fill in all required fields');
      return;
    }
    toast.success(`Prescription for ${selectedMedicine.name} added successfully`);
    setAddDialogOpen(false);
    setSelectedMedicine(null);
    setPrescriptionData({
      patientId: '',
      patientName: '',
      frequency: '',
      duration: '',
      instructions: ''
    });
  };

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
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">Prescriptions</h1>
            <p className="text-muted-foreground mt-1">
              Manage and prescribe medications to patients
            </p>
          </div>
          <Button variant="gradient" onClick={() => setAddDialogOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Add Prescription
          </Button>
        </motion.div>

        {/* Search */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-card rounded-2xl border border-border/50 p-6"
        >
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="Search medicines by name or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </motion.div>

        {/* Medicines List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-card rounded-2xl border border-border/50 p-6"
        >
          <h2 className="text-lg font-bold text-foreground mb-6">Available Medicines ({filteredMedicines.length})</h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredMedicines.map((medicine) => (
              <div
                key={medicine.id}
                className="p-4 rounded-xl bg-secondary/50 hover:bg-secondary border border-border/30 transition-colors"
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Pill className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">{medicine.name}</p>
                      <p className="text-sm text-muted-foreground">{medicine.dosage} • {medicine.type}</p>
                    </div>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">{medicine.description}</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full mt-3"
                  onClick={() => {
                    setSelectedMedicine(medicine);
                    setAddDialogOpen(true);
                  }}
                >
                  Prescribe
                </Button>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Add Prescription Dialog */}
        <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Add Prescription</DialogTitle>
              <DialogDescription>
                {selectedMedicine ? `Prescribe ${selectedMedicine.name} to a patient` : 'Select a medicine and patient'}
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4 py-4">
              {!selectedMedicine && (
                <div className="space-y-2">
                  <Label>Select Medicine</Label>
                  <Select onValueChange={(value) => {
                    const med = medicines.find(m => m.id === value);
                    setSelectedMedicine(med || null);
                  }}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a medicine" />
                    </SelectTrigger>
                    <SelectContent>
                      {medicines.map((med) => (
                        <SelectItem key={med.id} value={med.id}>
                          {med.name} ({med.dosage})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {selectedMedicine && (
                <div className="p-4 rounded-lg bg-secondary/50 border border-border/30">
                  <p className="font-semibold">{selectedMedicine.name}</p>
                  <p className="text-sm text-muted-foreground">{selectedMedicine.dosage} • {selectedMedicine.type}</p>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="patientName">Patient Name *</Label>
                <Input
                  id="patientName"
                  placeholder="Enter patient name"
                  value={prescriptionData.patientName}
                  onChange={(e) => setPrescriptionData({ ...prescriptionData, patientName: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="frequency">Frequency *</Label>
                <Select
                  value={prescriptionData.frequency}
                  onValueChange={(value) => setPrescriptionData({ ...prescriptionData, frequency: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select frequency" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="once-daily">Once Daily</SelectItem>
                    <SelectItem value="twice-daily">Twice Daily</SelectItem>
                    <SelectItem value="thrice-daily">Three Times Daily</SelectItem>
                    <SelectItem value="four-times-daily">Four Times Daily</SelectItem>
                    <SelectItem value="as-needed">As Needed</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="duration">Duration *</Label>
                <Select
                  value={prescriptionData.duration}
                  onValueChange={(value) => setPrescriptionData({ ...prescriptionData, duration: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select duration" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="3-days">3 Days</SelectItem>
                    <SelectItem value="5-days">5 Days</SelectItem>
                    <SelectItem value="7-days">7 Days</SelectItem>
                    <SelectItem value="10-days">10 Days</SelectItem>
                    <SelectItem value="14-days">14 Days</SelectItem>
                    <SelectItem value="30-days">30 Days</SelectItem>
                    <SelectItem value="ongoing">Ongoing</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="instructions">Instructions (Optional)</Label>
                <Input
                  id="instructions"
                  placeholder="e.g., Take with food, before bedtime"
                  value={prescriptionData.instructions}
                  onChange={(e) => setPrescriptionData({ ...prescriptionData, instructions: e.target.value })}
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => {
                setAddDialogOpen(false);
                setSelectedMedicine(null);
              }}>
                Cancel
              </Button>
              <Button onClick={handleAddPrescription}>
                Add Prescription
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}

