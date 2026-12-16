// User model: account details + the skills a person can teach and wants to learn.
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Skills are stored lowercase & trimmed so "Python " and "python" are treated as the same skill.
const cleanSkills = (arr) =>
  [...new Set((arr || []).map((s) => String(s).trim().toLowerCase()).filter(Boolean))];

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: 50 },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
    },
    password: { type: String, required: true, minlength: 6, select: false }, // never returned by default
    bio: { type: String, maxlength: 300, default: '' },
    college: { type: String, maxlength: 100, default: '' },
    skillsOffered: { type: [String], default: [], set: cleanSkills },
    skillsWanted: { type: [String], default: [], set: cleanSkills },
    ratingSum: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

// Index skills so matching/search queries stay fast as users grow.
userSchema.index({ skillsOffered: 1 });
userSchema.index({ skillsWanted: 1 });

// Average rating is calculated, not stored (a "virtual" field).
userSchema.virtual('rating').get(function () {
  return this.ratingCount ? Math.round((this.ratingSum / this.ratingCount) * 10) / 10 : null;
});

// Hash the password before saving - only when it was changed.
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Instance method used during login.
userSchema.methods.matchPassword = function (entered) {
  return bcrypt.compare(entered, this.password);
};

module.exports = mongoose.model('User', userSchema);
