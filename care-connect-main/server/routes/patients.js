import express from 'express';
import Appointment from '../models/Appointment.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Get patient records (EHR snippets)
router.get('/:id/records', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    // Patients can only see their own records
    // Doctors can see any patient's records
    if (req.user.role === 'patient' && req.user._id.toString() !== id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Get patient's appointment history
    const appointments = await Appointment.find({ patient: id })
      .populate('doctor', 'name specialty')
      .sort({ date: -1 })
      .limit(10);

    // Basic EHR data structure
    const records = {
      patientId: id,
      appointments: appointments.map(apt => ({
        id: apt._id.toString(),
        date: apt.date,
        doctor: apt.doctor.name,
        specialty: apt.doctor.specialty,
        type: apt.type,
        status: apt.status,
        notes: apt.notes
      })),
      // Placeholder for additional EHR data
      vitals: [],
      prescriptions: [],
      labResults: []
    };

    res.json({ records });
  } catch (error) {
    console.error('Get patient records error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;

