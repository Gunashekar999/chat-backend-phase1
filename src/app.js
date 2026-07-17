const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const chatRoutes = require('./routes/chatRoutes');
const messageRoutes = require('./routes/messageRoutes');

const {
  notFound,
  errorHandler,
} = require('./middleware/errorMiddleware');

const app = express();

// ======================================
// MIDDLEWARE
// ======================================

app.use(cors());

app.use(express.json());

app.use(
  express.urlencoded({
    extended: true,
  })
);

// ======================================
// HOME ROUTE
// ======================================

app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message:
      'Real-Time Chat Backend API is running',
  });
});

// ======================================
// API ROUTES
// ======================================

app.use('/api/auth', authRoutes);

app.use('/api/users', userRoutes);

app.use('/api/chats', chatRoutes);

app.use('/api/messages', messageRoutes);

// ======================================
// SWAGGER API DOCUMENTATION
// ======================================

app.use(
  '/api-docs',
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec)
);

// ======================================
// ERROR MIDDLEWARE
// ======================================

app.use(notFound);

app.use(errorHandler);

module.exports = app;