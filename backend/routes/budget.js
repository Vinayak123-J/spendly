const router = require('express').Router();
const Budget = require('../models/Budget');
const requireAuth = require('../middleware/auth');

router.use(requireAuth);

const validMonth = (m) => /^\d{4}-(0[1-9]|1[0-2])$/.test(m);

// GET /api/budget/:month
router.get('/:month', async (req, res, next) => {
  try {
    const { month } = req.params;
    if (!validMonth(month)) return res.status(400).json({ message: 'month must be YYYY-MM' });
    const budget = await Budget.findOne({ user: req.userId, month }).lean();
    res.json({ month, amount: budget?.amount || 0 });
  } catch (err) {
    next(err);
  }
});

// PUT /api/budget/:month  { amount }
router.put('/:month', async (req, res, next) => {
  try {
    const { month } = req.params;
    const amount = Number(req.body?.amount);
    if (!validMonth(month)) return res.status(400).json({ message: 'month must be YYYY-MM' });
    if (!Number.isFinite(amount) || amount < 0) {
      return res.status(400).json({ message: 'Budget must be a positive number' });
    }
    const budget = await Budget.findOneAndUpdate(
      { user: req.userId, month },
      { amount },
      { returnDocument: 'after', upsert: true, runValidators: true }
    );
    res.json({ month, amount: budget.amount });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
