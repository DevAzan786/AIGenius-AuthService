require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const connectDB = require('./src/config/db');
const authRoutes = require('./src/routes/authRoutes');
const aiRoutes = require('./src/routes/aiRoutes');
const errorHandler = require('./src/middlewares/errorHandler');

const app = express();
const PORT = process.env.PORT || 5000;

// 1. Establish database connection (includes auto-seeding logic)
connectDB();

// 2. Setup standard global middlewares
app.use(cors({
  origin: true, // dynamically reflects origin, allowing flexible frontend or API testing integrations
  credentials: true // REQUIRED to allow client-side to receive and send the httpOnly Refresh Token cookie
}));
app.use(express.json());
app.use(cookieParser()); // REQUIRED to parse the incoming cookies containing the Refresh Token

// 3. Mount core routes
app.use('/api/auth', authRoutes);
app.use('/api/ai', aiRoutes);

// 4. Base landing endpoint with api info
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to the AI-Genius Secure Core Authentication Subsystem.',
    status: 'operational',
    documentation: {
      auth_endpoints: {
        login: 'POST /api/auth/login (Requires email, password)',
        refresh: 'POST /api/auth/refresh (Uses secure cookie, silent refresh)',
        logout: 'POST /api/auth/logout (Revokes session and clears cookie)'
      },
      ai_endpoints: {
        free_model: 'GET /api/ai/free-model (Requires basic authentication)',
        premium_model: 'POST /api/ai/premium-model (Requires Premium_User or Admin roles)',
        purge_cache: 'DELETE /api/ai/purge-cache (Requires Admin role)'
      }
    }
  });
});

// 5. Catch-all for unmatched routes (404 Error handler)
app.use((req, res, next) => {
  const error = new Error(`Endpoint not found: [${req.method} ${req.originalUrl}]`);
  error.statusCode = 404;
  next(error);
});

// 6. Centralized error handling (Must be defined last to catch all thrown errors)
app.use(errorHandler);

// Start the server
app.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`⚡ AI-Genius Auth Server is now active on port ${PORT}`);
  console.log(`⚡ Environment mode: ${process.env.NODE_ENV || 'development'}`);
  console.log(`=======================================================`);
});
