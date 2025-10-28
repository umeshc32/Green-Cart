import jwt from 'jsonwebtoken'

const authSeller = async (req, res, next) => {
  const { isSellerToken } = req.cookies;

  if (!isSellerToken) {
    return res.json({ success: false, message: 'Not Authorized' });
  }

  try {
    const tokenDecode = jwt.verify(token, process.env.JWT_SECRET);

    if (tokenDecode.email === process.env.SELLER_EMAIL) {
      next();
    } else {
      return res.json({ success: false, message: 'Not Authorized' });
    }

  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message });
  }
}


export default authSeller;