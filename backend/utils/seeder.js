/**
 * SEEDER SCRIPT
 * Run: node utils/seeder.js
 * This creates an Admin account + sample Vendor + Customer in MongoDB Atlas
 * ⚠️  Only run once! Running again will skip existing emails.
 */

const dotenv = require('dotenv');
dotenv.config();

const mongoose = require('mongoose');
const User = require('../models/User');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB Connected for seeding');
  } catch (err) {
    console.error('❌ DB connection error:', err.message);
    process.exit(1);
  }
};

const seedUsers = async () => {
  await connectDB();

  const usersToCreate = [
    {
      name: 'Admin User',
      email: 'admin@marketplace.com',
      password: 'Admin@1234',
      role: 'admin',
      vendorStatus: 'approved',
    },
    {
      name: 'Test Vendor',
      email: 'vendor@marketplace.com',
      password: 'Vendor@1234',
      role: 'vendor',
      vendorStatus: 'approved',
    },
    {
      name: 'Test Customer',
      email: 'customer@marketplace.com',
      password: 'Customer@1234',
      role: 'customer',
      vendorStatus: 'approved',
    },
  ];

  for (const userData of usersToCreate) {
    let user = await User.findOne({ email: userData.email });
    if (user) {
      console.log(`⚠️  User already exists: ${userData.email} (updating credentials)`);
      user.name = userData.name;
      user.password = userData.password;
      user.role = userData.role;
      user.vendorStatus = userData.vendorStatus;
      await user.save();
    } else {
      user = await User.create(userData);
      console.log(`✅ Created ${user.role}: ${user.email}`);
    }
  }

  console.log('\n🎉 Seeding complete!');
  console.log('----------------------------');
  console.log('Admin:    admin@marketplace.com    / Admin@1234');
  console.log('Vendor:   vendor@marketplace.com   / Vendor@1234');
  console.log('Customer: customer@marketplace.com / Customer@1234');
  console.log('----------------------------');

  mongoose.disconnect();
};

seedUsers().catch((err) => {
  console.error(err);
  process.exit(1);
});
