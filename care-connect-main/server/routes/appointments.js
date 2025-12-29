import express from 'express';
import Appointment from '../models/Appointment.js';
import User from '../models/User.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Create appointment (Patient only)
router.post('/', authenticate, requireRole('patient'), async (req, res) => {
  try {
    const { doctorId, date, time, type, notes } = req.body;

    if (!doctorId || !date || !time) {
      return res.status(400).json({ message: 'Doctor, date, and time are required' });
    }

    // Verify doctor exists
    const doctor = await User.findById(doctorId);
    if (!doctor || doctor.role !== 'doctor') {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    // Check if doctor is available (no overlapping appointments)
    // Normalize date to start of day for comparison
    const appointmentDate = new Date(date);
    appointmentDate.setHours(0, 0, 0, 0);
    const nextDay = new Date(appointmentDate);
    nextDay.setDate(nextDay.getDate() + 1);
    
    const existingAppointment = await Appointment.findOne({
      doctor: doctorId,
      date: { $gte: appointmentDate, $lt: nextDay },
      time,
      status: { $in: ['scheduled', 'in-progress'] }
    });

    if (existingAppointment) {
      return res.status(400).json({ message: 'Doctor is not available at this time' });
    }

    // Create appointment
    // Use the normalized date from availability check
    const appointment = new Appointment({
      patient: req.user._id,
      doctor: doctorId,
      date: appointmentDate,
      time,
      type: type || 'In-Person',
      notes: notes || '',
      specialty: doctor.specialty || ''
    });

    await appointment.save();

    // Populate patient and doctor details
    await appointment.populate('patient', 'name email avatar');
    await appointment.populate('doctor', 'name email avatar specialty');

    res.status(201).json({
      message: 'Appointment booked successfully',
      appointment: {
        id: appointment._id.toString(),
        patient: {
          id: appointment.patient._id.toString(),
          name: appointment.patient.name,
          email: appointment.patient.email,
          avatar: appointment.patient.avatar
        },
        doctor: {
          id: appointment.doctor._id.toString(),
          name: appointment.doctor.name,
          email: appointment.doctor.email,
          avatar: appointment.doctor.avatar,
          specialty: appointment.doctor.specialty
        },
        date: appointment.date,
        time: appointment.time,
        type: appointment.type,
        status: appointment.status,
        notes: appointment.notes
      }
    });
  } catch (error) {
    console.error('Create appointment error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get patient appointments
router.get('/patient/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    // Patients can only see their own appointments
    if (req.user.role === 'patient' && req.user._id.toString() !== id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const appointments = await Appointment.find({ patient: id })
      .populate('doctor', 'name email avatar specialty')
      .populate('patient', 'name email avatar')
      .sort({ date: 1, time: 1 });

    res.json({
      appointments: appointments.map(apt => ({
        id: apt._id.toString(),
        doctor: {
          id: apt.doctor._id.toString(),
          name: apt.doctor.name,
          avatar: apt.doctor.avatar,
          specialty: apt.doctor.specialty
        },
        date: apt.date,
        time: apt.time,
        type: apt.type,
        status: apt.status,
        notes: apt.notes
      }))
    });
  } catch (error) {
    console.error('Get patient appointments error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get doctor schedule
router.get('/doctor/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { date } = req.query;

    // Doctors can only see their own schedule
    if (req.user.role === 'doctor' && req.user._id.toString() !== id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const query = { doctor: id };
    
    // If date is provided, filter by date
    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      query.date = { $gte: startOfDay, $lte: endOfDay };
    }

    const appointments = await Appointment.find(query)
      .populate('patient', 'name email avatar')
      .populate('doctor', 'name email avatar specialty')
      .sort({ date: 1, time: 1 });

    res.json({
      appointments: appointments.map(apt => ({
        id: apt._id.toString(),
        patient: {
          id: apt.patient._id.toString(),
          name: apt.patient.name,
          avatar: apt.patient.avatar
        },
        date: apt.date,
        time: apt.time,
        type: apt.type,
        status: apt.status,
        notes: apt.notes
      }))
    });
  } catch (error) {
    console.error('Get doctor schedule error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all doctors (for appointment booking)
router.get('/doctors', authenticate, async (req, res) => {
  try {
    const doctors = await User.find({ role: 'doctor' })
      .select('name email avatar specialty')
      .sort({ name: 1 });

    res.json({
      doctors: doctors.map(doctor => ({
        id: doctor._id.toString(),
        name: doctor.name,
        email: doctor.email,
        avatar: doctor.avatar,
        specialty: doctor.specialty
      }))
    });
  } catch (error) {
    console.error('Get doctors error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Cancel and delete appointment (Patient only)
router.patch('/:id/cancel', authenticate, requireRole('patient'), async (req, res) => {
  try {
    const { id } = req.params;

    const appointment = await Appointment.findById(id)
      .populate('patient', 'name email')
      .populate('doctor', 'name email');

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // Verify the appointment belongs to the authenticated patient
    if (appointment.patient._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Check if appointment can be cancelled (must be scheduled and in the future)
    const appointmentDate = new Date(appointment.date);
    const now = new Date();
    const hoursUntilAppointment = (appointmentDate.getTime() - now.getTime()) / (1000 * 60 * 60);

    if (appointment.status === 'completed' || appointment.status === 'cancelled') {
      return res.status(400).json({ message: 'Appointment cannot be cancelled' });
    }

    if (hoursUntilAppointment < 24) {
      return res.status(400).json({ message: 'Appointments can only be cancelled at least 24 hours in advance' });
    }

    // Update appointment status
    appointment.status = 'cancelled';
    await appointment.save();

    res.json({
      message: 'Appointment cancelled successfully',
      appointment: {
        id: appointment._id.toString(),
        status: appointment.status
      }
    });
  } catch (error) {
    console.error('Cancel appointment error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;

