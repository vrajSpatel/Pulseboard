const nodemailer = require('nodemailer');
const User = require('../models/User');
const { Vote, Notification } = require('../models/activity');

const transport = process.env.SMTP_HOST
  ? nodemailer.createTransport({ host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT) })
  : null;

// Everyone who voted for or follows an idea, each person once.
async function getAudience(idea) {
  const voters = await Vote.distinct('user', { idea: idea._id });
  const ids = new Map([...voters, ...idea.followers].map((id) => [String(id), id]));
  return [...ids.values()];
}

async function sendEmails(userIds, subject, text) {
  if (!transport) return;
  const users = await User.find({ _id: { $in: userIds } }).lean();
  const results = await Promise.allSettled(
    users.map((user) =>
      transport.sendMail({
        from: 'Pulseboard <updates@pulseboard.local>',
        to: user.email,
        subject,
        text: `Hi ${user.name},\n\n${text}`,
      })
    )
  );
  const failed = results.filter((r) => r.status === 'rejected');
  if (failed.length) console.error(`${failed.length} emails failed: ${failed[0].reason.message}`);
}

async function notify(userIds, idea, message) {
  await Notification.insertMany(userIds.map((user) => ({ user, idea: idea._id, message })));
}

module.exports = { getAudience, notify, sendEmails };
