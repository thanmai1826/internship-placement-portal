const express = require('express');
const router = express.Router();
const Internship = require('../models/Internship');
const User = require('../models/User');

// Middleware to check admin session
const requireAdmin = (req, res, next) => {
    if (!req.session.userId || req.session.role !== 'admin') {
        return res.redirect('/login');
    }
    next();
};

// Admin Dashboard
router.get('/dashboard', requireAdmin, async (req, res) => {
    const internships = await Internship.find({}).populate('applicants.studentId');
    res.render('admin', { internships });
});

// Add Internship
router.post('/add-internship', requireAdmin, async (req, res) => {
    const { title, company, description, location } = req.body;
    
    const newInternship = new Internship({
        title, company, description, location
    });
    
    await newInternship.save();
    res.redirect('/admin/dashboard');
});

// Shortlist Candidate
router.post('/shortlist/:internshipId/:studentId', requireAdmin, async (req, res) => {
    const { internshipId, studentId } = req.params;
    
    const internship = await Internship.findById(internshipId);
    const applicant = internship.applicants.find(app => app.studentId.toString() === studentId);
    
    if (applicant) {
        applicant.status = 'Shortlisted';
        await internship.save();
    }
    
    res.redirect('/admin/dashboard');
});

module.exports = router;