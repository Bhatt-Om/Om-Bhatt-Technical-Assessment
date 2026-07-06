import mongoose from "mongoose";

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    console.log("MongoDB Connected");
  } catch (error) {
    console.error("Full Error:");
    console.error(error);
    console.error(error.stack);

    process.exit(1);
  }
};

export default connectDB;