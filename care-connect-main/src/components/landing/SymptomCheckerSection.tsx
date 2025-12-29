import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { 
  Stethoscope, 
  ChevronRight, 
  AlertCircle, 
  CheckCircle,
  ArrowLeft,
  Thermometer,
  HeartPulse,
  Brain,
  Bone
} from 'lucide-react';

const symptomCategories = [
  { id: 'general', name: 'General', icon: Thermometer, symptoms: ['Fever', 'Fatigue', 'Weight Loss', 'Night Sweats'] },
  { id: 'respiratory', name: 'Respiratory', icon: HeartPulse, symptoms: ['Cough', 'Shortness of Breath', 'Chest Pain', 'Wheezing'] },
  { id: 'neurological', name: 'Neurological', icon: Brain, symptoms: ['Headache', 'Dizziness', 'Memory Issues', 'Numbness'] },
  { id: 'musculoskeletal', name: 'Musculoskeletal', icon: Bone, symptoms: ['Joint Pain', 'Muscle Aches', 'Back Pain', 'Stiffness'] },
];

const recommendations: Record<string, { severity: 'low' | 'medium' | 'high'; message: string; action: string }> = {
  'Fever+Cough': { severity: 'medium', message: 'These symptoms may indicate a respiratory infection.', action: 'Schedule a virtual consultation' },
  'Headache+Dizziness': { severity: 'medium', message: 'These symptoms could be related to blood pressure or inner ear issues.', action: 'Book an appointment with a specialist' },
  'Chest Pain': { severity: 'high', message: 'Chest pain requires immediate medical attention.', action: 'Seek emergency care' },
  'default': { severity: 'low', message: 'Your symptoms appear mild. Monitor and rest.', action: 'Self-care recommended' },
};

export function SymptomCheckerSection() {
  const [step, setStep] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [showResult, setShowResult] = useState(false);
  const [medicalConcern, setMedicalConcern] = useState('');

  const getRecommendation = () => {
    if (selectedSymptoms.includes('Chest Pain')) return recommendations['Chest Pain'];
    if (selectedSymptoms.includes('Fever') && selectedSymptoms.includes('Cough')) return recommendations['Fever+Cough'];
    if (selectedSymptoms.includes('Headache') && selectedSymptoms.includes('Dizziness')) return recommendations['Headache+Dizziness'];
    return recommendations['default'];
  };

  const toggleSymptom = (symptom: string) => {
    setSelectedSymptoms(prev => 
      prev.includes(symptom) 
        ? prev.filter(s => s !== symptom)
        : [...prev, symptom]
    );
  };

  const handleAnalyze = () => {
    if (selectedSymptoms.length === 0) {
      return;
    }
    
    // If 3 or 4 symptoms selected, medical concern is required
    if ((selectedSymptoms.length === 3 || selectedSymptoms.length === 4) && !medicalConcern.trim()) {
      toast.error('Please provide details about your medical concern');
      return;
    }
    
    setShowResult(true);
    setStep(2);
  };

  const reset = () => {
    setStep(0);
    setSelectedCategory(null);
    setSelectedSymptoms([]);
    setShowResult(false);
    setMedicalConcern('');
  };

  const recommendation = getRecommendation();

  return (
    <section id="symptom-checker" className="py-24">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center max-w-3xl mx-auto mb-12"
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-accent/10 text-accent text-sm font-semibold mb-4">
            Interactive Tool
          </span>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            AI-Powered <span className="gradient-accent-text">Symptom Checker</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            Get preliminary health guidance based on your symptoms. 
            <span className="text-muted-foreground/80"> This tool provides informational guidance only and is not a medical diagnosis.</span>
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-3xl mx-auto"
        >
          <div className="bg-card rounded-3xl border border-border/50 shadow-xl overflow-hidden">
            {/* Progress Bar */}
            <div className="h-1 bg-secondary">
              <div 
                className="h-full bg-primary transition-all duration-500"
                style={{ width: `${((step + 1) / 3) * 100}%` }}
              />
            </div>

            <div className="p-6 md:p-8">
              <AnimatePresence mode="wait">
                {/* Step 0: Category Selection */}
                {step === 0 && (
                  <motion.div
                    key="step0"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                        <Stethoscope className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold">Select Symptom Category</h3>
                        <p className="text-sm text-muted-foreground">Choose the area that best describes your concern</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      {symptomCategories.map((category) => (
                        <button
                          key={category.id}
                          onClick={() => {
                            setSelectedCategory(category.id);
                            setStep(1);
                          }}
                          className={`p-5 rounded-xl border-2 transition-all text-left group hover:border-primary hover:bg-primary/5 ${
                            selectedCategory === category.id 
                              ? 'border-primary bg-primary/5' 
                              : 'border-border'
                          }`}
                        >
                          <category.icon className="w-8 h-8 text-primary mb-3 group-hover:scale-110 transition-transform" />
                          <div className="font-semibold text-foreground">{category.name}</div>
                          <div className="text-xs text-muted-foreground mt-1">
                            {category.symptoms.length} symptoms
                          </div>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}

                {/* Step 1: Symptom Selection */}
                {step === 1 && selectedCategory && (
                  <motion.div
                    key="step1"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <div className="flex items-center justify-between mb-6">
                      <button
                        onClick={() => setStep(0)}
                        className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        Back
                      </button>
                      <span className="text-sm text-muted-foreground">
                        {selectedSymptoms.length} selected
                      </span>
                    </div>

                    <h3 className="text-xl font-bold">Select Your Symptoms</h3>
                    <p className="text-sm text-muted-foreground">Choose all symptoms that apply to you</p>

                    <div className="grid grid-cols-2 gap-3">
                      {symptomCategories
                        .find(c => c.id === selectedCategory)
                        ?.symptoms.map((symptom) => (
                          <button
                            key={symptom}
                            onClick={() => toggleSymptom(symptom)}
                            className={`p-4 rounded-xl border-2 transition-all text-left ${
                              selectedSymptoms.includes(symptom)
                                ? 'border-primary bg-primary/10'
                                : 'border-border hover:border-primary/50'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-medium">{symptom}</span>
                              {selectedSymptoms.includes(symptom) && (
                                <CheckCircle className="w-5 h-5 text-primary" />
                              )}
                            </div>
                          </button>
                        ))}
                    </div>

                    {/* Medical Concern Field - Required when 3 or 4 symptoms selected */}
                    {(selectedSymptoms.length === 3 || selectedSymptoms.length === 4) && (
                      <div className="space-y-2">
                        <Label htmlFor="medicalConcern">
                          Medical Concern Details <span className="text-destructive">*</span>
                        </Label>
                        <Textarea
                          id="medicalConcern"
                          value={medicalConcern}
                          onChange={(e) => setMedicalConcern(e.target.value)}
                          placeholder="Please provide details about your medical concern..."
                          rows={4}
                          className="resize-none"
                        />
                        <p className="text-xs text-muted-foreground">
                          Please describe your symptoms and any concerns you have
                        </p>
                      </div>
                    )}

                    <Button 
                      onClick={handleAnalyze}
                      disabled={selectedSymptoms.length === 0}
                      className="w-full"
                      variant="gradient"
                      size="lg"
                    >
                      Analyze Symptoms
                      <ChevronRight className="w-5 h-5" />
                    </Button>
                  </motion.div>
                )}

                {/* Step 2: Results */}
                {step === 2 && showResult && (
                  <motion.div
                    key="step2"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="space-y-6"
                  >
                    <div className={`p-6 rounded-2xl ${
                      recommendation.severity === 'high' 
                        ? 'bg-destructive/10 border border-destructive/30'
                        : recommendation.severity === 'medium'
                        ? 'bg-warning/10 border border-warning/30'
                        : 'bg-success/10 border border-success/30'
                    }`}>
                      <div className="flex items-start gap-4">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                          recommendation.severity === 'high'
                            ? 'bg-destructive/20'
                            : recommendation.severity === 'medium'
                            ? 'bg-warning/20'
                            : 'bg-success/20'
                        }`}>
                          <AlertCircle className={`w-6 h-6 ${
                            recommendation.severity === 'high'
                              ? 'text-destructive'
                              : recommendation.severity === 'medium'
                              ? 'text-warning'
                              : 'text-success'
                          }`} />
                        </div>
                        <div>
                          <h4 className="font-bold text-lg mb-1">
                            {recommendation.severity === 'high' 
                              ? 'Urgent Attention Needed'
                              : recommendation.severity === 'medium'
                              ? 'Medical Attention Recommended'
                              : 'Low Concern'}
                          </h4>
                          <p className="text-muted-foreground">{recommendation.message}</p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-secondary/50 p-4 rounded-xl">
                      <p className="text-sm font-medium mb-2">Your reported symptoms:</p>
                      <div className="flex flex-wrap gap-2">
                        {selectedSymptoms.map(symptom => (
                          <span 
                            key={symptom}
                            className="px-3 py-1 bg-card rounded-full text-sm font-medium"
                          >
                            {symptom}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <Button variant="outline" onClick={reset} className="flex-1">
                        Start Over
                      </Button>
                      <Button variant="gradient" className="flex-1">
                        {recommendation.action}
                      </Button>
                    </div>

                    <p className="text-xs text-center text-muted-foreground">
                      ⚠️ This is not a medical diagnosis. Always consult with a healthcare professional for proper medical advice.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
