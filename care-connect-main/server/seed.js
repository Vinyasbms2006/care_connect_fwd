// Seed script to create initial demo users
// Run with: node seed.js

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/care-connect';

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing users (optional - comment out if you want to keep existing data)
    // await User.deleteMany({});

    // Create demo users
    const salt = await bcrypt.genSalt(10);
    
    const demoUsers = [
      {
        email: 'patient@demo.com',
        password: await bcrypt.hash('demo123', salt),
        name: 'Sarah Johnson',
        role: 'patient',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=face',
      },
      {
        email: 'patient2@demo.com',
        password: await bcrypt.hash('demo123', salt),
        name: 'John Smith',
        role: 'patient',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
      },
      {
        email: 'patient3@demo.com',
        password: await bcrypt.hash('demo123', salt),
        name: 'Emily Davis',
        role: 'patient',
        avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
      },
      {
        email: 'patient4@demo.com',
        password: await bcrypt.hash('demo123', salt),
        name: 'Michael Brown',
        role: 'patient',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face',
      },
      {
        email: 'patient5@demo.com',
        password: await bcrypt.hash('demo123', salt),
        name: 'Jessica Martinez',
        role: 'patient',
        avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face',
      },
      {
        email: 'doctor@demo.com',
        password: await bcrypt.hash('demo123', salt),
        name: 'Dr. Michael Chen',
        role: 'doctor',
        specialty: 'Cardiology',
        avatar: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=150&h=150&fit=crop&crop=face',
      },
      {
        email: 'doctor2@demo.com',
        password: await bcrypt.hash('demo123', salt),
        name: 'Dr. Sarah Wilson',
        role: 'doctor',
        specialty: 'General Medicine',
        avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=150&h=150&fit=crop&crop=face',
      },
      {
        email: 'doctor3@demo.com',
        password: await bcrypt.hash('demo123', salt),
        name: 'Dr. James Anderson',
        role: 'doctor',
        specialty: 'Dermatology',
        avatar: 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=150&h=150&fit=crop&crop=face',
      },
      {
        email: 'doctor4@demo.com',
        password: await bcrypt.hash('demo123', salt),
        name: 'Dr. Lisa Thompson',
        role: 'doctor',
        specialty: 'Pediatrics',
        avatar: 'https://images.unsplash.com/photo-1594824476968-48aa8a67cc03?w=150&h=150&fit=crop&crop=face',
      },
      {
        email: 'doctor5@demo.com',
        password: await bcrypt.hash('demo123', salt),
        name: 'Dr. Robert Taylor',
        role: 'doctor',
        specialty: 'Orthopedics',
        avatar: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=150&h=150&fit=crop&crop=face',
      },
      {
        email: 'doctor6@demo.com',
        password: await bcrypt.hash('demo123', salt),
        name: 'Dr. Maria Garcia',
        role: 'doctor',
        specialty: 'Neurology',
        avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=150&h=150&fit=crop&crop=face',
      },
    ];

    for (const userData of demoUsers) {
      const existingUser = await User.findOne({ email: userData.email });
      if (existingUser) {
        console.log(`⚠️  User ${userData.email} already exists, updating password...`);
        // Set plain text password - pre-save hook will hash it
        existingUser.password = 'demo123'; // Plain text - will be hashed by pre-save hook
        existingUser.name = userData.name;
        existingUser.role = userData.role;
        existingUser.avatar = userData.avatar;
        if (userData.specialty) existingUser.specialty = userData.specialty;
        await existingUser.save();
        console.log(`✅ Updated user: ${userData.email} (${userData.role})`);
      } else {
        // For new users, set plain text password - pre-save hook will hash it
        const user = new User({
          ...userData,
          password: 'demo123' // Plain text - will be hashed by pre-save hook
        });
        await user.save();
        console.log(`✅ Created user: ${userData.email} (${userData.role})`);
      }
    }

    console.log('\n✅ Seeding completed!');
    console.log('\nDemo credentials:');
    console.log('Patients:');
    console.log('  - patient@demo.com / demo123');
    console.log('  - patient2@demo.com / demo123');
    console.log('  - patient3@demo.com / demo123');
    console.log('  - patient4@demo.com / demo123');
    console.log('  - patient5@demo.com / demo123');
    console.log('Doctors:');
    console.log('  - doctor@demo.com / demo123 (Cardiology)');
    console.log('  - doctor2@demo.com / demo123 (General Medicine)');
    console.log('  - doctor3@demo.com / demo123 (Dermatology)');
    console.log('  - doctor4@demo.com / demo123 (Pediatrics)');
    console.log('  - doctor5@demo.com / demo123 (Orthopedics)');
    console.log('  - doctor6@demo.com / demo123 (Neurology)');
    
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
}

seed();

