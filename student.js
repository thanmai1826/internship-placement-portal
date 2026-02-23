const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Internship = require('../models/Internship');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const path = require('path');

// Multer Configuration for Resume Upload
const storage = multer.diskStorage({
    destination: './public/uploads/',
    filename: function(req, file, cb) {
        cb(null, 'resume-' + Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

// Middleware to check session
const requireLogin = (req, res, next) => {
    if (!req.session.userId) {
        return res.redirect('/login');
    }
    next();
};

// Home Page
router.get('/', (req, res) => {
    res.render('index');
});

// Register
router.get('/register', (req, res) => {
    res.render('register');
});

router.post('/register', upload.single('resume'), async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);
        
        const newUser = new User({
            name,
            email,
            password: hashedPassword,
            role: role || 'student',
            resume: req.file ? req.file.filename : ''
        });

        await newUser.save();
        res.redirect('/login');
    } catch (error) {
        console.log(error);
        res.send("Error registering user");
    }
});

// Login
router.get('/login', (req, res) => {
    res.render('login');
});

router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (user && await bcrypt.compare(password, user.password)) {
        req.session.userId = user._id;
        req.session.role = user.role;
        
        if (user.role === 'admin') {
            res.redirect('/admin/dashboard');
        } else {
            res.redirect('/dashboard');
        }
    } else {
        res.send("Invalid credentials");
    }
});

// Logout
router.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/');
});

// Student Dashboard
router.get('/dashboard', requireLogin, async (req, res) => {
    const user = await User.findById(req.session.userId);
    const internships = await Internship.find({ 'applicants.studentId': req.session.userId });
    
    res.render('dashboard', { user, internships });
});

// View All Internships
router.get('/internships', requireLogin, async (req, res) => {
    const internships = await Internship.find({});
    res.render('internships', { internships, userId: req.session.userId });
});

// Apply for Internship
router.post('/apply/:id', requireLogin, async (req, res) => {
    const internship = await Internship.findById(req.params.id);
    
    // Check if already applied
    const alreadyApplied = internship.applicants.some(app => app.studentId.toString() === req.session.userId);
    
    if (!alreadyApplied) {
        internship.applicants.push({ studentId: req.session.userId });
        await internship.save();
    }
    
    res.redirect('/internships');
});

module.exports = router;