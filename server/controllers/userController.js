// Profile, matching and search endpoints.
const User = require('../models/User');

// Fields that are safe to show to other users (email is hidden until a swap is accepted).
const PUBLIC_FIELDS = 'name bio college skillsOffered skillsWanted ratingSum ratingCount createdAt';

// PUT /api/users/profile - update own profile
const updateProfile = async (req, res) => {
  const allowed = ['name', 'bio', 'college', 'skillsOffered', 'skillsWanted'];
  allowed.forEach((field) => {
    if (req.body[field] !== undefined) req.user[field] = req.body[field];
  });
  const saved = await req.user.save(); // runs schema validation + skill cleaning
  res.json(saved);
};

// GET /api/users/matches - the heart of SkillSwap.
// A PERFECT match teaches something I want AND wants something I teach.
// A HALF match only teaches something I want.
const getMatches = async (req, res) => {
  const me = req.user;
  if (!me.skillsWanted.length) return res.json([]);

  const candidates = await User.find({
    _id: { $ne: me._id },
    skillsOffered: { $in: me.skillsWanted },
  }).select(PUBLIC_FIELDS);

  const results = candidates
    .map((u) => {
      const theyTeachMe = u.skillsOffered.filter((s) => me.skillsWanted.includes(s));
      const iTeachThem = u.skillsWanted.filter((s) => me.skillsOffered.includes(s));
      const type = iTeachThem.length ? 'perfect' : 'half';
      // Score: perfect matches first, then by how many skills overlap, then by rating.
      const score = (type === 'perfect' ? 100 : 0) + (theyTeachMe.length + iTeachThem.length) * 10 + (u.rating || 0);
      return { user: u, theyTeachMe, iTeachThem, type, score };
    })
    .sort((a, b) => b.score - a.score);

  res.json(results);
};

// GET /api/users/explore?skill=python - browse everyone (optionally filter by a skill they teach)
const explore = async (req, res) => {
  const filter = { _id: { $ne: req.user._id } };
  const skill = (req.query.skill || '').trim().toLowerCase();
  if (skill) {
    // escape regex special chars so input like "c++" is safe
    const safe = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.skillsOffered = { $regex: safe };
  }
  const users = await User.find(filter).select(PUBLIC_FIELDS).sort({ createdAt: -1 }).limit(50);
  res.json(users);
};

// GET /api/users/skills - every distinct skill on the platform (for suggestions)
const allSkills = async (req, res) => {
  const [offered, wanted] = await Promise.all([User.distinct('skillsOffered'), User.distinct('skillsWanted')]);
  res.json([...new Set([...offered, ...wanted])].sort());
};

// GET /api/users/:id - view one public profile
const getUser = async (req, res) => {
  const user = await User.findById(req.params.id).select(PUBLIC_FIELDS);
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user);
};

module.exports = { updateProfile, getMatches, explore, allSkills, getUser };
