const express = require('express');
const {
  getShifts, getStats, getShift, createShift, updateShift, deleteShift,
} = require('../controllers/shiftController');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth);

router.get('/', getShifts);
router.get('/stats', getStats);
router.get('/:id', getShift);
router.post('/', createShift);
router.put('/:id', updateShift);
router.delete('/:id', deleteShift);

module.exports = router;
