const mongoose = require('mongoose');

const { Schema } = mongoose;
const id = (ref) => ({ type: Schema.Types.ObjectId, ref, required: true });
const now = { type: Date, default: Date.now };

const voteSchema = new Schema({ idea: id('Idea'), user: id('User'), createdAt: now });
voteSchema.index({ idea: 1, user: 1 }, { unique: true });

const commentSchema = new Schema({
  idea: { ...id('Idea'), index: true },
  user: id('User'),
  body: { type: String, required: true, trim: true, maxlength: 500 },
  createdAt: now,
});

// requesters is frozen at ship time so later activity can't change the adoption rate.
const releaseSchema = new Schema({
  idea: { ...id('Idea'), unique: true },
  note: { type: String, required: true, trim: true, maxlength: 1000 },
  requesters: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  shippedAt: now,
});

const notificationSchema = new Schema({
  user: { ...id('User'), index: true },
  idea: id('Idea'),
  message: { type: String, required: true },
  read: { type: Boolean, default: false },
  createdAt: now,
});

const eventSchema = new Schema({
  name: { type: String, enum: ['feature_used'], required: true },
  featureId: id('Idea'),
  userId: id('User'),
  occurredAt: now,
});
eventSchema.index({ featureId: 1, occurredAt: 1 });

module.exports = {
  Vote: mongoose.model('Vote', voteSchema),
  Comment: mongoose.model('Comment', commentSchema),
  Release: mongoose.model('Release', releaseSchema),
  Notification: mongoose.model('Notification', notificationSchema),
  Event: mongoose.model('Event', eventSchema),
};
