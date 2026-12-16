const router = require('express').Router();
const { updateProfile, getMatches, explore, allSkills, getUser } = require('../controllers/userController');
const { protect } = require('../middleware/auth');

router.use(protect); // every user route needs login
router.put('/profile', updateProfile);
router.get('/matches', getMatches);
router.get('/explore', explore);
router.get('/skills', allSkills);
router.get('/:id', getUser); // keep last: ":id" would otherwise swallow "matches", "explore"...

module.exports = router;
