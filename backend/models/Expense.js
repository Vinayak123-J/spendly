const mongoose = require('mongoose');

const CATEGORIES = [
  'Food', 'Groceries', 'Transport', 'Shopping', 'Bills',
  'Entertainment', 'Health', 'Education', 'Travel', 'Other',
];
const PAYMENT_METHODS = ['UPI', 'Cash', 'Card', 'Net Banking', 'Other'];

const expenseSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [100, 'Title must be under 100 characters'],
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      validate: [(amount) => Number.isFinite(amount) && amount > 0, 'Amount must be greater than 0'],
    },
    category: {
      type: String,
      enum: { values: CATEGORIES, message: 'Unknown category "{VALUE}"' },
      default: 'Other',
    },
    date: {
      type: String,
      required: [true, 'Date is required'],
      validate: {
        validator(value) {
          if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
          const date = new Date(value);
          return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
        },
        message: 'Date must be a valid date in YYYY-MM-DD format',
      },
    },
    paymentMethod: {
      type: String,
      enum: { values: PAYMENT_METHODS, message: 'Unknown payment method "{VALUE}"' },
      default: 'UPI',
    },
    note: { type: String, trim: true, maxlength: [300, 'Note must be under 300 characters'], default: '' },
  },
  { timestamps: true }
);

expenseSchema.index({ user: 1, date: -1 });

module.exports = mongoose.model('Expense', expenseSchema);
module.exports.CATEGORIES = CATEGORIES;
module.exports.PAYMENT_METHODS = PAYMENT_METHODS;
