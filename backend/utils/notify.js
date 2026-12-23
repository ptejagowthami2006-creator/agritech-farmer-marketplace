const Notification = require('../models/Notification');
const User = require('../models/User');

const createNotification = async ({ recipient, title, message, type = 'system', link = '' }) => {
  try {
    if (!recipient) return null;
    return await Notification.create({ recipient, title, message, type, link });
  } catch (error) {
    console.error('Notification creation failed:', error.message);
    return null;
  }
};

const notifyAdmins = async ({ title, message, type = 'system', link = '/dashboard/admin' }) => {
  try {
    const admins = await User.find({ role: 'admin', isActive: true }).select('_id');
    if (!admins.length) return;
    await Notification.insertMany(
      admins.map((admin) => ({
        recipient: admin._id,
        title,
        message,
        type,
        link,
      }))
    );
  } catch (error) {
    console.error('Admin notification failed:', error.message);
  }
};

module.exports = { createNotification, notifyAdmins };
