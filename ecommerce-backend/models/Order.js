const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    name: String,
    price: Number,
    qty: Number
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: [orderItemSchema],
    shipping: {
      fullName: { type: String, required: true },
      address: { type: String, required: true },
      city: { type: String, required: true },
      country: { type: String, required: true },
      postalCode: { type: String, required: true },
      phone: { type: String, default: "" }
    },
    total: { type: Number, required: true },
    status: { type: String, enum: ["paid", "pending", "cancelled"], default: "paid" },
    paymentInfo: { provider: { type: String, default: "dummy" }, reference: { type: String, default: "" } }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);
