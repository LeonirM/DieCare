const mongoose = require('mongoose');

const shoppingListItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    quantity: { type: String, default: '1 unit' },
    checked: { type: Boolean, default: false },
  },
  { _id: true }
);

const shoppingListSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    weeklyPlanId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'WeeklyDietPlan',
      required: true,
    },
    categories: {
      vegetables: [shoppingListItemSchema],
      fruits: [shoppingListItemSchema],
      grains: [shoppingListItemSchema],
      protein: [shoppingListItemSchema],
      dairy: [shoppingListItemSchema],
      spices: [shoppingListItemSchema],
      other: [shoppingListItemSchema],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('ShoppingList', shoppingListSchema);
