const ContactMessage = require('../models/ContactMessage');
const { asyncHandler } = require('../utils/helpers');
const { notifyAdmins } = require('../utils/notify');

// @desc    Submit public contact inquiry from landing page
// @route   POST /api/contact
// @access  Public
const submitContact = asyncHandler(async (req, res) => {
  const { name, email, subject, message } = req.body;

  const entry = await ContactMessage.create({ name, email, subject, message });

  await notifyAdmins({
    title: 'New Contact Inquiry',
    message: `${name} sent a message: "${subject}".`,
    type: 'system',
    link: '/dashboard/admin?tab=contacts',
  });

  res.status(201).json({
    success: true,
    message: 'Thank you for reaching out! Our team will get back to you soon.',
    data: entry,
  });
});

module.exports = { submitContact };
