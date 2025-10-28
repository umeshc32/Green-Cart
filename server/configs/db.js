import mongoose from "mongoose";

const connectDB = async () => {
  try {
    // Connect to MongoDB
    const conn = await mongoose.connect(`${process.env.MONGODB_URI}/greenCart`);

    // Log success message
    console.log(`✅ MongoDB connected`);
  } catch (error) {
    console.log(`❌ MongoDB connection failed: ${error.message}`);
    process.exit(1); // optional: stop server on DB failure
  }
};

export default connectDB;
