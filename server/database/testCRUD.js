require('dotenv').config({ quiet: true });

const mongoose = require('mongoose');
const connectDB = require('../src/config/db');
const User = require('../src/models/User');
const Check = require('../src/models/Check');

async function testCRUD() {
    let testUser;

    try {
        await connectDB();

        // CREATE: Create a temporary user
        testUser = await User.create({
            name: 'CRUD Test User',
            email: `crudtest_${Date.now()}@example.com`,
            passwordHash: 'temporary_test_hash'
        });

        console.log('CREATE: User created successfully');

        // READ: Find the user
        const foundUser = await User.findById(testUser._id);

        if (!foundUser) throw new Error('User not found');

        console.log('READ: User retrieved successfully');

        // CREATE: Create a spam check
        const check = await Check.create({
            user: testUser._id,
            message: 'Congratulations! You won a prize!',
            label: 'spam',
            confidence: 0.98
        });

        console.log('CREATE: Spam check created successfully');

        // READ: Retrieve the check
        const foundCheck = await Check.findById(check._id);

        if (!foundCheck) throw new Error('Check not found');

        console.log('READ: Spam check retrieved successfully');

        // UPDATE: Update user feedback
        await Check.findByIdAndUpdate(check._id, {
            'feedback.correct': true
        });

        console.log('UPDATE: Feedback updated successfully');

        // DELETE: Delete temporary test records
        await Check.deleteOne({ _id: check._id });
        await User.deleteOne({ _id: testUser._id });

        console.log('DELETE: Test records deleted successfully');

        console.log('All CRUD tests passed!');

    } catch (error) {
        console.error('CRUD test failed:', error.message);

        if (testUser) {
            await Check.deleteMany({ user: testUser._id });
            await User.deleteOne({ _id: testUser._id });
        }

        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
    }
}

testCRUD();
