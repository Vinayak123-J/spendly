// Creates a demo account with ~3 months of sample expenses.
// Usage: npm run seed   (only touches the demo account's data)
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Expense = require('../models/Expense');
const Budget = require('../models/Budget');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/spendly';
const DEMO = { name: 'Demo User', email: 'demo@spendly.app', password: 'demo1234' };

const samples = {
  Food: ['Swiggy dinner', 'Zomato lunch', 'Canteen meals', 'Coffee with friends', 'Dosa breakfast'],
  Groceries: ['BigBasket order', 'Vegetables', 'Milk & bread', 'Zepto essentials'],
  Transport: ['Metro card recharge', 'Uber to college', 'Rapido ride', 'Petrol'],
  Shopping: ['T-shirt', 'Headphones', 'Amazon order', 'Shoes'],
  Bills: ['Mobile recharge', 'Electricity bill', 'Internet bill', 'Netflix subscription'],
  Entertainment: ['Movie tickets', 'Bowling', 'Concert pass', 'Game purchase'],
  Health: ['Pharmacy', 'Gym membership', 'Doctor visit'],
  Education: ['Udemy course', 'Books', 'Printouts', 'Exam fee'],
  Travel: ['Weekend trip bus', 'Hotel stay', 'Train tickets'],
  Other: ['Gift', 'Donation', 'Haircut'],
};
const ranges = {
  Food: [80, 600], Groceries: [150, 1500], Transport: [40, 400], Shopping: [300, 3000],
  Bills: [199, 1800], Entertainment: [200, 1200], Health: [100, 1500], Education: [150, 2500],
  Travel: [500, 4000], Other: [100, 800],
};
const weights = ['Food', 'Food', 'Food', 'Transport', 'Transport', 'Groceries', 'Groceries', 'Shopping',
  'Bills', 'Entertainment', 'Health', 'Education', 'Travel', 'Other'];
const methods = ['UPI', 'UPI', 'UPI', 'Card', 'Cash', 'Net Banking'];
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

(async () => {
  await mongoose.connect(MONGO_URI);

  let user = await User.findOne({ email: DEMO.email });
  if (!user) user = await User.create(DEMO);
  await Expense.deleteMany({ user: user._id });
  await Budget.deleteMany({ user: user._id });

  const now = new Date();
  const docs = [];
  for (let back = 0; back < 3; back += 1) {
    const y = now.getFullYear();
    const m = now.getMonth() - back;
    const lastDay = back === 0 ? now.getDate() : new Date(y, m + 1, 0).getDate();
    const count = back === 0 ? Math.max(6, Math.round(lastDay * 0.9)) : 28;
    for (let i = 0; i < count; i += 1) {
      const category = pick(weights);
      const [lo, hi] = ranges[category];
      const day = 1 + Math.floor(Math.random() * lastDay);
      docs.push({
        user: user._id,
        title: pick(samples[category]),
        amount: Math.round(lo + Math.random() * (hi - lo)),
        category,
        date: new Date(Date.UTC(y, m, day)).toISOString().slice(0, 10),
        paymentMethod: pick(methods),
      });
    }
    const key = new Date(y, m, 1);
    await Budget.create({
      user: user._id,
      month: `${key.getFullYear()}-${String(key.getMonth() + 1).padStart(2, '0')}`,
      amount: 20000,
    });
  }
  await Expense.insertMany(docs);

  console.log(`✅ Seeded ${docs.length} expenses for ${DEMO.email} (password: ${DEMO.password})`);
  await mongoose.disconnect();
})().catch((err) => {
  console.error('❌ Seed failed:', err.message);
  process.exit(1);
});
