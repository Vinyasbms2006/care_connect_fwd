import { motion } from 'framer-motion';
import { 
  Calendar, 
  FileText, 
  Video, 
  Bell, 
  Pill, 
  Stethoscope,
  Shield,
  Clock
} from 'lucide-react';

const features = [
  {
    icon: Calendar,
    title: 'Smart Scheduling',
    description: 'Book appointments with real-time availability. Get reminders and manage your healthcare calendar effortlessly.',
    color: 'bg-primary/10 text-primary',
  },
  {
    icon: FileText,
    title: 'Digital Health Records',
    description: 'Access your complete medical history, lab results, and prescriptions securely from anywhere.',
    color: 'bg-success/10 text-success',
  },
  {
    icon: Video,
    title: 'Telemedicine',
    description: 'Connect with doctors through secure video consultations from the comfort of your home.',
    color: 'bg-info/10 text-info',
  },
  {
    icon: Bell,
    title: 'Real-time Alerts',
    description: 'Get instant notifications for lab results, appointment reminders, and important health updates.',
    color: 'bg-warning/10 text-warning',
  },
  {
    icon: Pill,
    title: 'Digital Prescriptions',
    description: 'Receive and manage prescriptions digitally. Check medication availability in real-time.',
    color: 'bg-accent/10 text-accent',
  },
  {
    icon: Stethoscope,
    title: 'Symptom Checker',
    description: 'Get preliminary health guidance based on your symptoms before visiting a doctor.',
    color: 'bg-primary/10 text-primary',
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="py-24 bg-secondary/30">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center max-w-3xl mx-auto mb-16"
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-4">
            Features
          </span>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Everything You Need for{' '}
            <span className="gradient-text">Better Healthcare</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            Our comprehensive platform brings together all the tools you need to manage 
            your health journey effectively and securely.
          </p>
        </motion.div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="group"
            >
              <div className="h-full bg-card rounded-2xl p-6 border border-border/50 card-hover">
                <div className={`w-14 h-14 rounded-xl ${feature.color} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform`}>
                  <feature.icon className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold mb-3 text-foreground">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Trust Stats */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-6"
        >
          {[
            { value: '50K+', label: 'Active Patients', icon: Shield },
            { value: '500+', label: 'Expert Doctors', icon: Stethoscope },
            { value: '99.9%', label: 'Uptime', icon: Clock },
            { value: '4.9★', label: 'User Rating', icon: FileText },
          ].map((stat, i) => (
            <div
              key={stat.label}
              className="text-center p-6 rounded-2xl bg-card border border-border/50"
            >
              <div className="text-3xl md:text-4xl font-bold gradient-text mb-2">{stat.value}</div>
              <div className="text-muted-foreground font-medium">{stat.label}</div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
