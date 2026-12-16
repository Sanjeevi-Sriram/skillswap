const router = require('express').Router();
const { createSwap, mySwaps, updateStatus, rateSwap } = require('../controllers/swapController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.route('/').get(mySwaps).post(createSwap);
router.patch('/:id/status', updateStatus);
router.post('/:id/rate', rateSwap);

module.exports = router;
