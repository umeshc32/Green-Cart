// controllers/OrderController.js
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import Address from "../models/Address.js"; // ← required if frontend may send address ID
import Stripe from "stripe";
import User from "../models/User.js";

// /* ------------------ Helper: resolve address ------------------ */
const resolveAddress = async (address) => {
  // if frontend sent an address id (string), fetch full address doc
  if (typeof address === "string") {
    const addr = await Address.findById(address);
    if (!addr) throw new Error("Address not found for id: " + address);
    // convert mongoose doc to plain object
    return {
      _id: addr._id,
      street: addr.street,
      city: addr.city,
      state: addr.state,
      country: addr.country,
      zip: addr.zip || addr.pincode || "",
      // include other fields if present
    };
  }
  // otherwise assume it's already an object
  return address;
};

/* ------------------ Place Order COD ------------------ */
export const placeOrderCOD = async (req, res) => {
  try {
    const userId = req.userId || req.body.userId;
    const { items, address } = req.body;

    if (!userId) return res.status(401).json({ success: false, message: "User not authenticated" });
    if (!address || !items || !Array.isArray(items) || items.length === 0)
      return res.status(400).json({ success: false, message: "Invalid order data" });

    // resolve address if ID provided
    const addressObj = await resolveAddress(address);

    // calculate amount safely
    let amount = 0;
    for (const it of items) {
      if (!it.product || typeof it.quantity === "undefined")
        return res.status(400).json({ success: false, message: "Invalid item format" });

      const product = await Product.findById(it.product);
      if (!product) return res.status(400).json({ success: false, message: `Product not found: ${it.product}` });

      amount += (Number(product.offerPrice) || 0) * Number(it.quantity);
    }

    // tax 2% and rounding
    const tax = Math.round((amount * 0.02 + Number.EPSILON) * 100) / 100;
    const totalAmount = Math.round((amount + tax + Number.EPSILON) * 100) / 100;

    // create order using schema-safe enum values: paymentType "COD", status "Pending"
    const newOrder = await Order.create({
      userId,
      items,
      amount: totalAmount,
      address: addressObj,
      paymentType: "COD",
      status: "Pending",
    });

    return res.status(201).json({ success: true, message: "Order placed successfully", order: newOrder });
  } catch (err) {
    console.error("placeOrderCOD error:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

/* ------------------ Place Order Stripe (online) ------------------ */
export const placeOrderStripe = async (req, res) => {
  try {
    const userId = req.userId || req.body.userId;
    const { items, address } = req.body;
    const origin = req.headers.origin || req.headers.host || "";

    if (!userId) return res.status(401).json({ success: false, message: "User not authenticated" });
    if (!address || !items || !Array.isArray(items) || items.length === 0)
      return res.status(400).json({ success: false, message: "Invalid order data" });

    // resolve address if it's an id string
    const addressObj = await resolveAddress(address);

    // build product data and compute total
    const productData = [];
    let amount = 0;
    for (const it of items) {
      if (!it.product || typeof it.quantity === "undefined")
        return res.status(400).json({ success: false, message: "Invalid item format" });

      const product = await Product.findById(it.product);
      if (!product) return res.status(400).json({ success: false, message: `Product not found: ${it.product}` });

      const price = Number(product.offerPrice) || 0;
      const qty = Number(it.quantity) || 0;
      productData.push({ name: product.name, price, quantity: qty });
      amount += price * qty;
    }

    // tax and total
    const tax = Math.round((amount * 0.02 + Number.EPSILON) * 100) / 100;
    const totalAmount = Math.round((amount + tax + Number.EPSILON) * 100) / 100;

    // create DB order with schema-safe enums: paymentType "ONLINE", status "Pending"
    const order = await Order.create({
      userId,
      items,
      amount: totalAmount,
      address: addressObj,
      paymentType: "ONLINE", // matches your schema
      status: "Pending",
    });

    // ensure Stripe key exists
    if (!process.env.STRIPE_SECRET_KEY) {
      console.error("Stripe key missing");
      return res.status(500).json({ success: false, message: "Payment gateway not configured" });
    }

    const stripeInstance = new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: "2022-11-15" });
    const currency = (process.env.STRIPE_CURRENCY || "usd").toLowerCase();
    const multiplier = 100; // cents/paise

    const line_items = productData.map((pd) => {
      const unit_amount = Math.round((pd.price * 1.02 + Number.EPSILON) * multiplier); // include 2% tax per item
      return {
        price_data: {
          currency,
          product_data: { name: pd.name },
          unit_amount,
        },
        quantity: pd.quantity,
      };
    });

    const session = await stripeInstance.checkout.sessions.create({
      line_items,
      mode: "payment",
      success_url: `${origin}/loader?next=my-orders`,
      cancel_url: `${origin}/cart`,
      metadata: { orderId: order._id.toString(), userId },
    });

    return res.status(201).json({ success: true, url: session.url, sessionId: session.id, orderId: order._id });
  } catch (err) {
    console.error("placeOrderStripe error:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};


// Stripe Webhook to verify payments Action : /stripe
export const stripeWebhooks = async (request, response) => {
  //  Stripe gateway initialization
  const stripeInstance = new Stripe(process.env.STRIPE_SECRET_KEY);

  const sig = request.headers["stripe-signature"];
  let event;

  try {
    event = stripeInstance.webhooks.constructEvent(request.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {

    return response.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the checkout.session.completed event
  switch (event.type) {
    case "payment_intent.succeeded ": {
      const paymentIntent = event.data.object;
      const paymentIntenetId = paymentIntent.id;

      // Getting  seession metadata from paymentIntent
      const session = await stripeInstance.checkout.sessions.list({
        payment_intent: paymentIntenetId,
      });

      const { orderId, userId } = session.data[0].metadata;
      //   mark order as Paid
      await Order.findByIdAndUpdate(orderId, {
        isPaid: true,
      });

      // clear user cart after successful payment
      await UserActivation.findByIdAndUpdate(userId, {
        cartItems: {},
      });
      break;

    }
    case "payment_intent.payment_failed": {
      const paymentIntent = event.data.object;
      const paymentIntenetId = paymentIntent.id;

      // Getting  seession metadata from paymentIntent
      const session = await stripeInstance.checkout.sessions.list({
        payment_intent: paymentIntenetId,
      });

      const { orderId } = session.data[0].metadata;
      await Order.findByIdAndDelete(orderId);
      break;
    }
     
    default:
      console.error(`Unhandled event type ${event.type}`);
      break;
  }
  response.json({ received: true });
}


// Get Orders by User ID : /api/orders/user
export const getUserOrders = async (req, res) => {
  try {
    // prefer authenticated user id from middleware
    const userId = req.userId || req.body.userId;
    if (!userId) return res.status(401).json({ success: false, message: "User not authenticated" });

    // Return ALL orders for the user (no extra paymentType/isPaid filter)
    const orders = await Order.find({ userId })
      .populate("items.product")   // populate product details
      .sort({ createdAt: -1 });

    return res.json({ success: true, orders });
  } catch (error) {
    console.error("getUserOrders error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Get All Orders for Seller / Admin : /api/order/seller
export const getAllOrders = async (req, res) => {
  try {
    // If you want admin-only access, ensure this route is protected by auth/admin middleware
    const orders = await Order.find()
      .populate("items.product")
      .sort({ createdAt: -1 });

    return res.json({ success: true, orders });
  } catch (error) {
    console.error("getAllOrders error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};



// /* ------------------ Optional: debugging variant (use only in dev) ------------------ */
export const placeOrderStripeDebug = async (req, res) => {
  try {
    console.log("DEBUG start placeOrderStripeDebug");
    console.log("req.userId:", req.userId);
    console.log("req.body:", JSON.stringify(req.body, null, 2));
    // delegate to main handler logic by calling placeOrderStripe or duplicate minimal logic
    // For simplicity, call placeOrderStripe directly:
    return await placeOrderStripe(req, res);
  } catch (error) {
    console.error("placeOrderStripeDebug error:", err);
    return res.status(500).json({ success: false, message: error.message, stack: error.stack });
  }
};
