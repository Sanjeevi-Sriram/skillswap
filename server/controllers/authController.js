// Register, login and "who am I" endpoints.
const User = require('../models/User');
const generateToken = require('../utils/generateToken');

// POST /api/auth/register
const register = async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email and password are required' });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters' });
  }
  const user = await User.create({ name, email, password }); // password hashed by pre-save hook
  res.status(201).json({ token: generateToken(user._id), user: user.toJSON({ virtuals: true }) });
};

// POST /api/auth/login
const login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ message: 'Invalid email or password' }); // same message on purpose
  }
  user.password = undefined;
  res.json({ token: generateToken(user._id), user });
};

// GET /api/auth/me  (protected)
const me = async (req, res) => res.json(req.user);

module.exports = { register, login, me };
