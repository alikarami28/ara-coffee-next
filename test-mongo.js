const mongoose = require('mongoose');

const MONGODB_URI = 'mongodb://alikarami28_db_user:Mp2Cw4OjA1g8yXjA@ac-xm8eami-shard-00-00.xifqt1p.mongodb.net:27017,ac-xm8eami-shard-00-01.xifqt1p.mongodb.net:27017,ac-xm8eami-shard-00-02.xifqt1p.mongodb.net:27017/ara-coffee?ssl=true&replicaSet=atlas-mtpmqi-shard-0&authSource=admin&appName=ara-coffee-cluster';

console.log('Connecting to MongoDB...');

mongoose.connect(MONGODB_URI)
    .then(() => {
        console.log('✅ Connected!');
        process.exit(0);
    })
    .catch((err) => {
        console.log('❌ Failed:', err.message);
        process.exit(1);
    });
