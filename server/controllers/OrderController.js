import Order from "../models/Order.js";
import Product from "../models/Product.js";



// Place Order COD: /api/order/cod
export const placeOrderCOD = async (req, res) => {
try {
    const { userId, items, address } = req.body;
     if(!address || items.length === 0){
        return res.json({ message: "Invalid Data" });
     }

   // Calculate total amount
const amounts = await Promise.all(
    items.map(async (item) => {
        const product = await Product.findById(item.product);
        return product.offerPrice * item.quantity;
    })
);

// Now sum all item totals
let amount = amounts.reduce((sum, value) => sum + value, 0);

// Add 2% tax
amount = Math.round(amount * 1.02);


    await Order.create({
        userId,
        items,
        amount,
        address,
        paymentType: "COD",
       
    });

    return res.json({success: true,  message: "Order Placed Successfully" });

} catch (error) {
   return res.json({ success: false, message: error.message });

    
}
}

// Get Orders by user ID: /api/order/user
export const getUserOrders  = async (req, res) => {

    try {
        const { userId } = req.body;
        const orders = await Order.find({ userId,
            $or : [{paymentType: "COD"}, {isPaid: true}]
         }).populate("items.product").populate("address").sort({ createdAt: -1 });
        return res.json({ success: true, orders });
    } catch (error) {
        return res.json({ success: false, message: error.message });
    }
}

// Get All Orders(for Seller/admin ): /api/order/seller
export const getAllOrders  = async (req, res) => {

    try {
        const orders = await Order.find({ 
            $or : [{paymentType: "COD"}, {isPaid: true}]
         }).populate("items.product").populate("address").sort({ createdAt: -1 });
        return res.json({ success: true, orders });
    } catch (error) {
        return res.json({ success: false, message: error.message });
    }
}