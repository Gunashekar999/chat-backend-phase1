const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Real-Time Chat Backend API',
      version: '2.0.0',
      description:
        'REST API documentation for Real-Time Chat Backend',
    },
    servers: [
      {
        url:
          process.env.NODE_ENV === 'production'
            ? 'https://chat-backend-phase1.onrender.com'
            : 'http://localhost:5000',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },

  apis: ['./src/routes/*.js'],
};

module.exports = swaggerJsdoc(options);