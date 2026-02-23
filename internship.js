const mongoose = require('mongoose');

const internshipSchema = new mongoose.Schema({
    title: { type: String, required: true },
    company: { type: String, required: true },
    description: { type: String, required: true },
    location: { type: String, required: true },
    applicants: [
        {
            studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
            status: { type: String, default: 'Applied' } // Applied, Shortlisted, Rejected
        }
    ]
});

module.exports = mongoose.model('Internship', internshipSchema);