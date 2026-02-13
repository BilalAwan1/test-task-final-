import mongoose from 'mongoose';

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    console.error('MONGO_URI is not defined');
    return;
  }

  // Set up connection error listener before connecting
  mongoose.connection.on('error', err => {
    // console.error(`MongoDB connection error: ${err.message}`);
  });

  try {
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 2000,
    });
    console.log(`MongoDB Connected: ${mongoose.connection.host}`);
  } catch (error) {
    console.error(`Could not connect to MongoDB: ${error.message}`);
    console.warn('Server will run with mock data/errors for DB operations.');
  }
};

export default connectDB;
