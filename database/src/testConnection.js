const mongoose = require('mongoose');
const connectDB = require('./db');

(async () => {
    try {
        await connectDB();
        console.log('Connection test passed!');
    } catch (err) {
        console.error('Connection failed:', err.message);
        process.exitCode = 1;
    } finally {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }
    }
})();
