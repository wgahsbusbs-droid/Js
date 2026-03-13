backend/
├── src/
│   ├── config/
│   │   ├── database.js
│   │   ├── redis.js
│   │   └── cloudinary.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── postController.js
│   │   ├── storyController.js
│   │   ├── chatController.js
│   │   ├── notificationController.js
│   │   └── adminController.js
│   ├── middleware/
│   │   ├── auth.js
│   │   ├── validation.js
│   │   ├── rateLimit.js
│   │   └── upload.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Post.js
│   │   ├── Story.js
│   │   ├── Message.js
│   │   ├── Notification.js
│   │   └── Report.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── posts.js
│   │   ├── stories.js
│   │   ├── chat.js
│   │   └── admin.js
│   ├── services/
│   │   ├── socketService.js
│   │   ├── recommendationService.js
│   │   ├── notificationService.js
│   │   └── moderationService.js
│   ├── utils/
│   │   ├── cloudinary.js
│   │   ├── validation.js
│   │   └── helpers.js
│   └── app.js
├── socket/
│   └── socketHandler.js
├── Dockerfile
├── docker-compose.yml
└── package.json
{
  "name": "zyvo-backend",
  "version": "1.0.0",
  "description": "Production social media platform",
  "main": "src/app.js",
  "scripts": {
    "start": "node src/app.js",
    "dev": "nodemon src/app.js",
    "test": "jest --coverage"
  },
  "dependencies": {
    "express": "^4.18.2",
    "mongoose": "^7.5.0",
    "bcryptjs": "^2.4.3",
    "jsonwebtoken": "^9.0.2",
    "socket.io": "^4.7.2",
    "socket.io-redis": "^6.1.1",
    "redis": "^4.6.7",
    "bullmq": "^4.9.1",
    "cloudinary": "^1.40.0",
    "multer": "^1.4.5-lts.1",
    "helmet": "^7.0.0",
    "cors": "^2.8.5",
    "express-rate-limit": "^6.9.0",
    "express-validator": "^7.0.1",
    "joi": "^17.9.2",
    "winston": "^3.11.0",
    "ioredis": "^5.3.2",
    "sharp": "^0.32.6",
    "node-cron": "^3.0.3"
  },
  "devDependencies": {
    "nodemon": "^3.0.1",
    "jest": "^29.7.0",
    "supertest": "^6.3.3"
  }
}
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      maxPoolSize: 50,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });

    console.log(`MongoDB Connected: ${conn.connection.host}`);
    
    // Create indexes for performance
    await createIndexes();
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
};

const createIndexes = async () => {
  // User indexes
  await mongoose.model('User').collection.createIndex({ username: 1 }, { unique: true });
  await mongoose.model('User').collection.createIndex({ email: 1 }, { unique: true });
  await mongoose.model('User').collection.createIndex({ followers: 1 });
  await mongoose.model('User').collection.createIndex({ following: 1 });

  // Post indexes
  await mongoose.model('Post').collection.createIndex({ createdAt: -1 });
  await mongoose.model('Post').collection.createIndex({ likes: 1 });
  await mongoose.model('Post').collection.createIndex({ userId: 1 });

  // Notification indexes
  await mongoose.model('Notification').collection.createIndex({ userId: 1, read: 1 });
  await mongoose.model('Notification').collection.createIndex({ createdAt: -1 });
};

module.exports = connectDB;
const Redis = require('ioredis');

const redis = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379,
  maxRetriesPerRequest: 3,
  lazyConnect: true,
});

redis.on('error', (err) => {
  console.error('Redis error:', err);
});

redis.on('connect', () => {
  console.log('Redis connected');
});

module.exports = redis;
const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'zyvo',
    allowed_formats: ['jpg', 'jpeg', 'png', 'mp4', 'mov', 'webp'],
    transformation: [
      { width: 1024, height: 1024, crop: 'limit' },
      { quality: 'auto' },
      { fetch_format: 'auto' }
    ]
  },
});

module.exports = { cloudinary, storage };
