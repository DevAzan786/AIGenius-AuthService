const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);

    await seedUsers();
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};


const seedUsers = async () => {
  try {
    const User = require('../models/User');

    const count = await User.countDocuments();
    if (count === 0) {
      console.log('Seeding initial users...');

      const usersToSeed = [
        {
          email: 'admin@ai-genius.com',
          password: 'password123',
          role: 'Admin'
        },
        {
          email: 'premium@ai-genius.com',
          password: 'password123',
          role: 'Premium_User'
        },
        {
          email: 'free@ai-genius.com',
          password: 'password123',
          role: 'Free_User'
        }
      ];


      for (const u of usersToSeed) {
        await User.create(u);
      }

      console.log('Database seeded successfully with Admin, Premium_User, and Free_User!');
    } else {
      console.log('Database already has users. Skipping seeding.');
    }
  } catch (error) {
    console.error(`Error seeding users: ${error.message}`);
  }
};

module.exports = connectDB;
