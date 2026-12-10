require('dotenv').config({ quiet: true });

const mongoose = require('mongoose');
const connectDB = require('../src/config/db');
const User = require('../src/models/User');
const Check = require('../src/models/Check');

async function testModels() {
    try {
        await connectDB();

        // Find an existing seeded user
        const user = await User.findOne({
            email: 'demo@example.com'
        });

        if (!user) {
            throw new Error('Demo user not found. Run npm run seed first.');
        }

        console.log('User model test passed:', user.email);

        // Find checks belonging to this user
        const checks = await Check.find({
            user: user._id
        }).sort({ createdAt: -1 });

        console.log('Check model test passed.');
        console.log('Number of checks:', checks.length);

        console.log('All database model tests passed!');

    } catch (error) {
        console.error('Model test failed:', error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
}

testModels();
