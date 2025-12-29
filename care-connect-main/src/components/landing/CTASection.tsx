import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { ArrowRight, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

export function CTASection() {
  return (
    <section className="py-24 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-accent/5" />
      
      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto text-center"
        >
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-primary/10 mb-8">
            <Heart className="w-10 h-10 text-primary" />
          </div>
          
          <h2 className="text-3xl md:text-5xl font-bold mb-6">
            Ready to Take Control of{' '}
            <span className="gradient-text">Your Health?</span>
          </h2>
          
          <p className="text-lg text-muted-foreground mb-10 max-w-2xl mx-auto">
            Join thousands of patients and healthcare providers who trust MediCare 
            for secure, efficient, and compassionate healthcare management.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/auth?mode=register&role=patient">
              <Button variant="hero" size="xl" className="w-full sm:w-auto group">
                Join as Patient
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Link to="/auth?mode=register&role=doctor">
              <Button variant="hero-outline" size="xl" className="w-full sm:w-auto">
                Register as Doctor
              </Button>
            </Link>
          </div>

          {/* Demo Credentials */}
          <div className="mt-12 p-6 rounded-2xl bg-card border border-border/50 max-w-md mx-auto">
            <p className="text-sm font-medium text-foreground mb-3">Demo Credentials</p>
            <div className="space-y-2 text-sm text-muted-foreground">
              <p><strong>Patient:</strong> patient@demo.com / demo123</p>
              <p><strong>Doctor:</strong> doctor@demo.com / demo123</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
