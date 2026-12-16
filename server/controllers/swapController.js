// Swap request lifecycle: pending -> accepted/rejected/cancelled -> completed -> rated.
const SwapRequest = require('../models/SwapRequest');
const User = require('../models/User');

const populateBoth = (q) =>
  q.populate('from', 'name college skillsOffered skillsWanted email ratingSum ratingCount')
    .populate('to', 'name college skillsOffered skillsWanted email ratingSum ratingCount');

// Hide contact emails unless the swap has been accepted (privacy).
const sanitize = (swap) => {
  const obj = swap.toObject();
  if (!['accepted', 'completed'].includes(obj.status)) {
    delete obj.from.email;
    delete obj.to.email;
  }
  return obj;
};

// POST /api/swaps
const createSwap = async (req, res) => {
  const { to, offerSkill, wantSkill, message } = req.body;
  if (!to || !offerSkill || !wantSkill) {
    return res.status(400).json({ message: 'Receiver, offerSkill and wantSkill are required' });
  }
  if (String(to) === String(req.user._id)) {
    return res.status(400).json({ message: 'You cannot send a swap request to yourself' });
  }
  const receiver = await User.findById(to);
  if (!receiver) return res.status(404).json({ message: 'User not found' });

  const offer = offerSkill.trim().toLowerCase();
  const want = wantSkill.trim().toLowerCase();
  if (!req.user.skillsOffered.includes(offer)) {
    return res.status(400).json({ message: 'You can only offer skills listed on your profile' });
  }
  if (!receiver.skillsOffered.includes(want)) {
    return res.status(400).json({ message: `${receiver.name} does not teach "${want}"` });
  }

  const duplicate = await SwapRequest.findOne({
    from: req.user._id, to, wantSkill: want, status: { $in: ['pending', 'accepted'] },
  });
  if (duplicate) return res.status(409).json({ message: 'You already have an open request for this skill' });

  const swap = await SwapRequest.create({ from: req.user._id, to, offerSkill: offer, wantSkill: want, message });
  res.status(201).json(swap);
};

// GET /api/swaps - all swaps where I am sender or receiver
const mySwaps = async (req, res) => {
  const swaps = await populateBoth(
    SwapRequest.find({ $or: [{ from: req.user._id }, { to: req.user._id }] }).sort({ updatedAt: -1 })
  );
  res.json(swaps.map(sanitize));
};

// Which status changes are allowed, and by whom.
const TRANSITIONS = {
  accepted: { from: ['pending'], by: 'to' },
  rejected: { from: ['pending'], by: 'to' },
  cancelled: { from: ['pending'], by: 'from' },
  completed: { from: ['accepted'], by: 'either' },
};

// PATCH /api/swaps/:id/status  { status }
const updateStatus = async (req, res) => {
  const { status } = req.body;
  const rule = TRANSITIONS[status];
  if (!rule) return res.status(400).json({ message: 'Invalid status' });

  const swap = await SwapRequest.findById(req.params.id);
  if (!swap) return res.status(404).json({ message: 'Swap not found' });

  const me = String(req.user._id);
  const role = String(swap.from) === me ? 'from' : String(swap.to) === me ? 'to' : null;
  if (!role) return res.status(403).json({ message: 'Not your swap' });
  if (rule.by !== 'either' && rule.by !== role) {
    return res.status(403).json({ message: `You are not allowed to mark this swap as ${status}` });
  }
  if (!rule.from.includes(swap.status)) {
    return res.status(400).json({ message: `Cannot change a ${swap.status} swap to ${status}` });
  }

  swap.status = status;
  await swap.save();
  res.json(sanitize(await populateBoth(SwapRequest.findById(swap._id))));
};

// POST /api/swaps/:id/rate  { rating: 1-5 } - rate the OTHER person after completion
const rateSwap = async (req, res) => {
  const rating = Number(req.body.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ message: 'Rating must be a whole number from 1 to 5' });
  }
  const swap = await SwapRequest.findById(req.params.id);
  if (!swap) return res.status(404).json({ message: 'Swap not found' });
  if (swap.status !== 'completed') return res.status(400).json({ message: 'You can only rate completed swaps' });

  const me = String(req.user._id);
  let field, otherId;
  if (String(swap.from) === me) { field = 'fromRating'; otherId = swap.to; }
  else if (String(swap.to) === me) { field = 'toRating'; otherId = swap.from; }
  else return res.status(403).json({ message: 'Not your swap' });

  if (swap[field]) return res.status(400).json({ message: 'You already rated this swap' });

  swap[field] = rating;
  await swap.save();
  // $inc is atomic - safe even if two ratings arrive at the same time.
  await User.findByIdAndUpdate(otherId, { $inc: { ratingSum: rating, ratingCount: 1 } });
  res.json(sanitize(await populateBoth(SwapRequest.findById(swap._id))));
};

module.exports = { createSwap, mySwaps, updateStatus, rateSwap };
