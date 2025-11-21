import jwt from 'jsonwebtoken';

const authUser = async (req, res, next) => {
  try {
    // Match whatever cookie name you use when setting token
    const token = req.cookies.token || req.cookies.userToken;

    if (!token) {
      return res.json({ success: false, message: 'Not Authorized - No token' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!decoded.id) {
      return res.json({ success: false, message: 'Not Authorized - Invalid token' });
    }

    req.userId = decoded.id;
    next();

  } catch (error) {
    console.log("Auth error:", error.message);
    res.json({ success: false, message: 'Not Authorized' });
  }
};

export default authUser;
