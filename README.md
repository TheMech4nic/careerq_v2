# CareerQ v2 - AI-Powered Interview Preparation Platform

![CareerQ Logo](https://via.placeholder.com/150?text=CareerQ)

**Empowering job seekers with AI-driven technical interview preparation**

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Architecture](#-architecture)
- [Technology Stack](#-technology-stack)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Configuration](#configuration)
  - [Running the Application](#running-the-application)
- [API Documentation](#-api-documentation)
- [Workflow Design](#-workflow-design)
- [Project Structure](#-project-structure)
- [Security Features](#-security-features)
- [Error Handling](#-error-handling)
- [Validation](#-validation)
- [Pagination](#-pagination)
- [LLM Integration](#-llm-integration)
- [Testing](#-testing)
- [Deployment](#-deployment)
- [Contributing](#-contributing)
- [License](#-license)

## 🌟 Overview

CareerQ v2 is an advanced interview preparation platform that leverages AI to generate realistic technical interview questions and provide detailed scoring feedback. Designed for developers, engineers, and technical professionals, CareerQ helps users practice and improve their interview skills with AI-powered mock interviews.

## ✨ Features

### 🎯 Core Features
- **AI-Generated Questions**: Get realistic interview questions tailored to your role, experience, and tech stack
- **Smart Scoring**: Receive detailed feedback and scores on your answers
- **Interview History**: Track your progress and review past interviews
- **Personalized Practice**: Customize interviews based on job descriptions
- **Performance Analytics**: Monitor your improvement over time

### 🔧 Technical Features
- **JWT Authentication**: Secure user authentication with JSON Web Tokens
- **Rate Limiting**: Protection against brute force attacks
- **Input Validation**: Comprehensive validation using Zod schemas
- **Pagination**: Efficient data retrieval with metadata
- **Error Handling**: Robust error management with specific error types
- **Type Safety**: Full TypeScript support with proper typing

## 🏗️ Architecture

CareerQ v2 follows a **clean, modular architecture** with clear separation of concerns:

```mermaid
graph TD
    A[Client] --> B[Express Server]
    B --> C[Middleware Layer]
    C --> D[Controllers]
    D --> E[Services]
    E --> F[Models]
    F --> G[MongoDB]
    E --> H[LLM Integration]
    H --> I[OpenRouter API]
```

### Layered Architecture

1. **Presentation Layer**: Express routes and controllers
2. **Business Logic Layer**: Services and utilities
3. **Data Access Layer**: Mongoose models and database operations
4. **Integration Layer**: LLM API communication
5. **Validation Layer**: Zod schema validation

## 🛠️ Technology Stack

### Backend
- **Framework**: Express.js (TypeScript)
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: Zod schema validation
- **Rate Limiting**: express-rate-limit
- **AI Integration**: OpenRouter LLM API
- **Documentation**: JSDoc + TypeScript types

### Development Tools
- **Build Tool**: TypeScript compiler
- **Package Manager**: npm
- **Environment**: Node.js 18+
- **Linting**: ESLint (recommended)
- **Formatting**: Prettier (recommended)

## 🚀 Getting Started

### Prerequisites

Before you begin, ensure you have the following installed:

- Node.js (v18 or higher)
- npm (v9 or higher) or yarn
- MongoDB (v6 or higher)
- OpenRouter API key (for LLM integration)

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/your-username/careerq_v2.git
   cd careerq_v2
   ```

2. **Install dependencies**:
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Install TypeScript** (if not already installed):
   ```bash
   npm install -g typescript
   ```

### Configuration

Create a `.env` file in the root directory with the following variables:

```env
# Server Configuration
PORT=4000
HOST=localhost
NODE_ENV=development

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/careerq_v2

# Authentication
JWT_SECRET=your-very-secure-jwt-secret-key-here
JWT_EXPIRES_IN=7d

# LLM Integration
OPENAI_API_KEY=your-openrouter-api-key-here
NEXT_PUBLIC_INTERVIEW_QUESTION_COUNT=5

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000  # 15 minutes
RATE_LIMIT_MAX_REQUESTS=100
```

**Important Notes**:
- Use a strong JWT secret (32+ characters)
- Get OpenRouter API key from [OpenRouter](https://openrouter.ai/)
- For production, use environment variables in your deployment platform

### Running the Application

1. **Development mode** (with hot reload):
   ```bash
   npm run dev
   ```

2. **Production build**:
   ```bash
   npm run build
   npm start
   ```

3. **Clean build**:
   ```bash
   npm run clean
   npm run build
   ```

The server will start at `http://localhost:4000` (or your configured port).

## 📖 API Documentation

### Base URL
```
http://localhost:4000/api
```

### Authentication Routes

#### Register User
```http
POST /api/users/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

#### Login User
```http
POST /api/users/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

### Interview Routes

#### Add Interview (Generate Questions)
```http
POST /api/interview/addInterview
Authorization: Bearer <your-jwt-token>
Content-Type: application/json

{
  "userid": "60d5ec9f8b3e9b0015f8a3b1",
  "yoe": "3",
  "stack": "Node.js, TypeScript, MongoDB",
  "description": "Backend developer position",
  "role": "Backend Developer"
}
```

#### Submit Interview (Get Score)
```http
POST /api/interview/submitInterview
Authorization: Bearer <your-jwt-token>
Content-Type: application/json

{
  "userid": "60d5ec9f8b3e9b0015f8a3b1",
  "jobid": "60d5ec9f8b3e9b0015f8a3b2",
  "answers": "I have 3 years experience with Node.js..."
}
```

#### List Interviews (Paginated)
```http
GET /api/interview/list
Authorization: Bearer <your-jwt-token>

# Query Parameters:
?page=1&limit=10&sortBy=createdAt&sortOrder=desc
```

## 🔄 Workflow Design

### User Journey

```mermaid
journey
    title CareerQ User Journey
    section Registration
      Register: 5: User
      Login: 5: User
    section Interview Setup
      Add Interview: 5: User
      Generate Questions: 5: LLM
    section Interview Process
      Answer Questions: 5: User
      Submit Answers: 5: User
    section Scoring & Feedback
      Score Evaluation: 5: LLM
      Receive Feedback: 5: User
      Review History: 5: User
```

### Technical Workflow

1. **User Authentication Flow**
   ```
   User → Register/Login → JWT Token → Authenticated Requests
   ```

2. **Interview Creation Flow**
   ```
   User → Add Interview → LLM Prompt → Questions → Save to DB → Return to User
   ```

3. **Interview Scoring Flow**
   ```
   User → Submit Answers → LLM Evaluation → Score Calculation → Update DB → Return Feedback
   ```

## 🗂️ Project Structure

```bash
src/
├── app.ts                  # Express application setup
├── index.ts                # Entry point
├── config/
│   ├── constants.ts        # Centralized configuration
│   └── db.ts               # Database connection
├── controllers/
│   ├── users.controller.ts # User authentication logic
│   └── interviews.controller.ts # Interview logic
├── middleware/
│   └── auth.ts             # JWT authentication middleware
├── models/
│   ├── User.ts             # User model
│   ├── JobInformation.ts    # Job details model
│   └── InterviewQuestions.ts # Interview questions model
├── routes/
│   ├── users.route.ts      # User routes
│   └── interviews.route.ts # Interview routes
├── types/
│   ├── index.ts            # Barrel exports
│   └── interview.types.ts  # Type definitions
├── utils/
│   ├── pagination.ts       # Pagination utilities
│   └── llm.utils.ts         # LLM integration utilities
└── validations/
    ├── user.validation.ts   # User validation schemas
    └── interview.validation.ts # Interview validation schemas
```

## 🔒 Security Features

### Authentication
- **JWT Tokens**: Secure stateless authentication
- **Password Hashing**: bcrypt with salt rounds
- **Token Expiration**: Configurable token lifetime
- **Secure Storage**: Only hashed passwords stored in database

### Protection
- **Rate Limiting**: 100 requests/15 minutes per IP
- **Input Validation**: Zod schema validation for all inputs
- **Error Handling**: No stack traces in production
- **CORS**: Proper CORS configuration

### Best Practices
- **Environment Variables**: Sensitive data never hardcoded
- **HTTPS Ready**: Designed for HTTPS deployment
- **Helmet**: Recommended for production (add helmet middleware)
- **CSRF Protection**: Recommended for production forms

## ⚠️ Error Handling

### Error Types Handled
- **Validation Errors**: Zod validation failures
- **Authentication Errors**: JWT token issues
- **Database Errors**: MongoDB operation failures
- **LLM Errors**: AI API response parsing failures
- **Cast Errors**: Invalid ID formats
- **Rate Limit Errors**: Too many requests

### Error Response Format
```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error (development only)",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email format"
    }
  ]
}
```

### Error Handling Flow
```
Try → Catch → Log → Validate Error Type → Return Appropriate Response
```

## ✅ Validation

### Zod Schemas
- **User Registration**: Name, email, password validation
- **User Login**: Email and password required
- **Add Interview**: All fields required
- **Submit Interview**: User ID, job ID, answers required

### Password Requirements
- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number
- At least one special character (@$!%*?&)

## 📄 Pagination

### Features
- **Configurable**: Page size, sorting
- **Metadata**: Total count, page info
- **Performance**: Efficient database queries
- **Flexibility**: Works with any Mongoose model

### Usage Example
```typescript
const result = await paginate(
  InterviewQuestions,
  { userid: "60d5ec9f8b3e9b0015f8a3b1" },
  { page: 1, limit: 10, sortBy: "createdAt", sortOrder: "desc" }
);

// result.data - Array of documents
// result.pagination - Metadata
```

### Response Format
```json
{
  "success": true,
  "message": "Interviews retrieved successfully",
  "data": [...],
  "pagination": {
    "total": 42,
    "page": 1,
    "limit": 10,
    "totalPages": 5,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

## 🤖 LLM Integration

### OpenRouter API
- **Model**: `openai/gpt-oss-120b:free`
- **Prompt Engineering**: Structured prompts for consistent responses
- **Error Handling**: Robust parsing with fallback mechanisms
- **Response Validation**: JSON schema validation

### Prompt Types
1. **Question Generation**: Creates interview questions based on job details
2. **Answer Scoring**: Evaluates answers with detailed feedback

### Fallback Mechanism
- **Text Parsing**: Extracts questions from non-JSON responses
- **Graceful Degradation**: Continues working with partial data
- **Error Recovery**: Maintains functionality despite LLM issues

## 🧪 Testing

### Manual Testing
1. **Register a user** and verify JWT token
2. **Add an interview** and verify questions
3. **Submit answers** and verify scoring
4. **List interviews** and verify pagination
5. **Test error cases** (invalid inputs, missing fields)

### Recommended Test Cases
```bash
# Test authentication
curl -X POST http://localhost:4000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@example.com","password":"Test123!"}'

# Test interview creation
curl -X POST http://localhost:4000/api/interview/addInterview \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"userid":"<id>","yoe":"2","stack":"JavaScript","description":"Frontend role","role":"Frontend Developer"}'
```

## 🚀 Deployment

### Production Checklist
- [ ] Set `NODE_ENV=production`
- [ ] Use strong JWT secret (32+ characters)
- [ ] Configure proper CORS origins
- [ ] Set up HTTPS with valid certificate
- [ ] Configure rate limiting appropriately
- [ ] Set up monitoring and logging
- [ ] Implement backup strategy for database
- [ ] Configure proper error reporting

### Deployment Options

#### Docker (Recommended)
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 4000
CMD ["npm", "start"]
```

#### PM2 Process Manager
```bash
npm install -g pm2
pm2 start dist/index.js --name careerq_v2
pm2 save
pm2 startup
```

#### Cloud Platforms
- **AWS**: EC2 with RDS (MongoDB Atlas)
- **Google Cloud**: Compute Engine with Cloud MongoDB
- **Azure**: Virtual Machines with Cosmos DB
- **Heroku**: Web dyno with MongoDB add-on
- **Render**: Web service with MongoDB

## 🤝 Contributing

### Contribution Guidelines
1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit changes: `git commit -m 'Add some feature'`
4. Push to branch: `git push origin feature/your-feature`
5. Open a pull request

### Code Standards
- Follow existing code style
- Use TypeScript types consistently
- Add JSDoc comments for new functions
- Write meaningful commit messages
- Keep functions small and focused
- Add tests for new features

### Development Workflow
```
Feature Branch → Pull Request → Code Review → Merge to Main → Deployment
```

## 📄 License

This project is licensed under the ISC License. See the [LICENSE](LICENSE) file for details.

---

## 🎯 Roadmap

### Future Enhancements
- [ ] User profiles with detailed analytics
- [ ] Interview categories and tags
- [ ] Multi-language support
- [ ] Video interview practice
- [ ] Company-specific interview prep
- [ ] Integration with LinkedIn/Job platforms
- [ ] Mobile application
- [ ] Team/Enterprise features

## 📞 Support

For issues, questions, or suggestions:
- Open an issue on GitHub
- Check the documentation
- Review the API examples

## 🙏 Acknowledgments

- OpenRouter for LLM API access
- MongoDB for database support
- Express.js community
- TypeScript team
- All contributors and users

---

**Built with ❤️ for developers by developers**

[![GitHub stars](https://img.shields.io/github/stars/your-username/careerq_v2)](https://github.com/your-username/careerq_v2/stargazers)
[![GitHub forks](https://img.shields.io/github/forks/your-username/careerq_v2)](https://github.com/your-username/careerq_v2/network)
[![GitHub license](https://img.shields.io/github/license/your-username/careerq_v2)](https://github.com/your-username/careerq_v2/blob/main/LICENSE)