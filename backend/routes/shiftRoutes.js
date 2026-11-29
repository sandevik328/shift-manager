// URLs for shifts. Every route here requires a logged-in user.

const express = require('express');
const {
  getShifts, getStats, getShift, createShift, updateShift, deleteShift,
} = require('../controllers/shiftController');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth); // the guard is applied to all routes below

router.get('/', getShifts);
router.get('/stats', getStats); // must be above '/:id', otherwise "stats" would be read as an id
router.get('/:id', getShift);
router.post('/', createShift);
router.put('/:id', updateShift);
router.delete('/:id', deleteShift);

module.exports = router;
