
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load .env from the database folder
dotenv.config({
    path: path.resolve(__dirname, '../.env')
});

async function connectDB(uri = process.env.MONGODB_URI) {
    if (!uri) {
        throw new Error('MONGODB_URI is missing from database/.env');
    }

    await mongoose.connect(uri);

    console.log('MongoDB connected:', mongoose.connection.name);
}

module.exports = connectDB;
