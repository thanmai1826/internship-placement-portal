const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const path = require('path');
const app = express();

// Database Connection
mongoose.connect('mongodb://127.0.0.1:27017/internship_portal')
    .then(() => console.log('MongoDB Connected'))
    .catch(err => console.error(err));

// Middleware
app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

// Session Configuration
app.use(session({
    secret: 'mysecretkey',
    resave: false,
    saveUninitialized: false
}));

// Routes
const studentRoutes = require('./routes/student');
const adminRoutes = require('./routes/admin');

app.use('/', studentRoutes);
app.use('/admin', adminRoutes);

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});