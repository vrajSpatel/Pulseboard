const mongoose = require('mongoose');

const CATEGORIES = ['Ordering', 'Payments', 'Delivery', 'Menus', 'Accounts', 'Notifications'];
const COLUMNS = ['now', 'next', 'later'];

const ref = (model) => ({ type: mongoose.Schema.Types.ObjectId, ref: model });

const ideaSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 5, maxlength: 100 },
  description: { type: String, required: true, trim: true, maxlength: 1000 },
  category: { type: String, enum: CATEGORIES, required: true },
  author: { ...ref('User'), required: true },
  status: { type: String, enum: ['open', 'shipped', 'merged'], default: 'open', index: true },
  voteCount: { type: Number, default: 0 },
  followers: [ref('User')],
  mergedInto: ref('Idea'),
  column: { type: String, enum: [...COLUMNS, null], default: null },
  position: { type: Number, default: 0 },
  rice: {
    reach: Number,
    impact: Number,
    confidence: Number,
    effort: Number,
    score: Number,
  },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Idea', ideaSchema);
module.exports.CATEGORIES = CATEGORIES;
module.exports.COLUMNS = COLUMNS;
