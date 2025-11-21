import jwt from 'jsonwebtoken';

const authSeller = async (req, res, next) => {
  try {
    const token = req.cookies.sellerToken; // ✅ correct cookie name

    if (!token) {
      return res.status(401).json({ success: false, message: 'Not Authorized' });
    }

    const tokenDecode = jwt.verify(token, process.env.JWT_SECRET);

    if (tokenDecode.email === process.env.SELLER_EMAIL) {
      next();
    } else {
      return res.status(401).json({ success: false, message: 'Not Authorized' });
    }

  } catch (error) {
    console.log("Auth error:", error.message);
    res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};

export default authSeller;
