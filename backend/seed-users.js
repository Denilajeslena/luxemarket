require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const defaultUsers = [
  {
    name: 'Admin',
    email: 'admin@marketplace.com',
    password: 'Admin@1234',
    role: 'admin'
  },
  {
    name: 'Vendor',
    email: 'vendor@marketplace.com',
    password: 'Vendor@1234',
    role: 'vendor',
    vendorStatus: 'approved'
  },
  {
    name: 'Customer',
    email: 'customer@marketplace.com',
    password: 'Customer@1234',
    role: 'customer'
  }
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log(`Connected to: ${mongoose.connection.db.databaseName}`);
    
    for (const userData of defaultUsers) {
      // We do not use findOneAndUpdate directly with upsert because we need the 'pre-save' hook to run for password hashing.
      let user = await User.findOne({ email: userData.email });
      
      if (user) {
        console.log(`User ${userData.email} exists and is intact. Skipping.`);
      } else {
        console.log(`User ${userData.email} not found. Creating...`);
        user = new User(userData);
        await user.save();
        console.log(`Saved user: ${userData.email}`);
      }
    }
    
    console.log('Seeding completed.');
  } catch (err) {
    console.error('Error seeding users:', err);
  } finally {
    await mongoose.disconnect();
  }
}

seed();
