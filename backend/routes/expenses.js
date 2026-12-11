const router = require('express').Router();
const mongoose = require('mongoose');
const Expense = require('../models/Expense');
const requireAuth = require('../middleware/auth');

router.use(requireAuth);

const pickFields = (body = {}) => {
  const out = {};
  ['title', 'amount', 'category', 'date', 'paymentMethod', 'note'].forEach((k) => {
    if (body[k] !== undefined) out[k] = body[k];
  });
  return out;
};

// Keep existing BSON dates readable when upgrading from the starter archive.
function withDateString(expense) {
  return { ...expense, date: new Date(expense.date).toISOString().slice(0, 10) };
}

router.get('/', async (req, res, next) => {
  try {
    const expenses = await Expense.find({ user: req.userId }).lean();
    res.json(expenses.map(withDateString));
  } catch (err) {
    next(err);
  }
});

// POST /api/expenses
router.post('/', async (req, res, next) => {
  try {
    const expense = await Expense.create({ ...pickFields(req.body), user: req.userId });
    res.status(201).json(expense);
  } catch (err) {
    next(err);
  }
});

// PUT /api/expenses/:id
router.put('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid id' });
    const expense = await Expense.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      pickFields(req.body),
      { returnDocument: 'after', runValidators: true, lean: true }
    );
    if (!expense) return res.status(404).json({ message: 'Expense not found' });
    res.json(withDateString(expense));
  } catch (err) {
    next(err);
  }
});

// DELETE /api/expenses/:id
router.delete('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid id' });
    const expense = await Expense.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!expense) return res.status(404).json({ message: 'Expense not found' });
    res.json({ message: 'Deleted', id: expense._id });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
