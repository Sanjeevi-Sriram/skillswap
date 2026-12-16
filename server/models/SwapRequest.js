// SwapRequest model: "I will teach you <offerSkill> if you teach me <wantSkill>".
const mongoose = require('mongoose');

const swapSchema = new mongoose.Schema(
  {
    from: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // sender
    to: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // receiver
    offerSkill: { type: String, required: true, lowercase: true, trim: true }, // sender teaches this
    wantSkill: { type: String, required: true, lowercase: true, trim: true }, // sender learns this
    message: { type: String, maxlength: 300, default: '' },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'completed', 'cancelled'],
      default: 'pending',
    },
    // Each side can rate the other once the swap is completed.
    fromRating: { type: Number, min: 1, max: 5 }, // rating given BY sender
    toRating: { type: Number, min: 1, max: 5 }, // rating given BY receiver
  },
  { timestamps: true }
);

module.exports = mongoose.model('SwapRequest', swapSchema);
