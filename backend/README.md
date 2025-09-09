# Smart Personal Finance & Expense Tracker (Backend)

A comprehensive Node.js backend API for managing personal finances, expenses, and financial goals with AI-powered recommendations.

## 🚀 Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB with Mongoose ODM
- **Authentication:** JWT (Access + Refresh tokens with httpOnly cookies)
- **Validation:** Joi
- **Security:** bcrypt, helmet, CORS, rate limiting
- **Documentation:** Swagger/OpenAPI 3.0

## 📦 Features

- ✅ **Secure Authentication** - JWT with refresh token rotation
- ✅ **CRUD Transactions** - Income and expense management
- ✅ **Dashboard Analytics** - Financial summary and insights
- ✅ **AI Advisor** - EMI calculations and payment method recommendations
- ✅ **User Profile Management** - Update profile and change password
- ✅ **API Documentation** - Interactive Swagger docs
- ✅ **Data Validation** - Request validation with Joi
- ✅ **Security** - Rate limiting, CORS, input sanitization

## 🏗️ Project Structure

```
backend/
├── config/          # Database configuration
├── controllers/     # Route controllers
├── middleware/      # Custom middleware
├── models/          # Mongoose models
├── routes/          # API routes
├── utils/           # Utility functions
├── docs/            # Swagger documentation
├── seed/            # Database seeding
└── server.js        # Entry point
```

## 🛠️ Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### Installation

1. **Clone and Navigate**
```bash
cd backend
```

2. **Install Dependencies**
```bash
npm install
```

3. **Environment Setup**
```bash
# Copy the environment template
cp .env.example .env

# Edit .env with your values


4. **Start MongoDB** (if running locally)
```bash
# macOS with Homebrew
brew services start mongodb-community

# Ubuntu/Debian
sudo systemctl start mongod

# Windows
net start MongoDB
```

5. **Seed Database** (Optional)
```bash
npm run seed
```

6. **Start Server**
```bash
# Development mode
npm run dev

# Production mode
npm start
```

## 📖 API Documentation

Once the server is running, visit:
- **Swagger UI:** http://localhost:5000/api/docs
- **JSON Spec:** http://localhost:5000/api/docs.json

## 🔗 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - User logout

### Transactions
- `GET /api/transactions` - Get all transactions (with filters)
- `POST /api/transactions` - Create new transaction
- `PUT /api/transactions/:id` - Update transaction
- `DELETE /api/transactions/:id` - Delete transaction
- `GET /api/transactions/categories` - Get user's categories

### Dashboard
- `GET /api/dashboard/summary` - Get financial summary
- `GET /api/dashboard/recent-transactions` - Get recent transactions
- `GET /api/dashboard/spending-insights` - Get spending analytics

### Advisor
- `POST /api/advisor/goal` - Create goal and get advice
- `POST /api/advisor/quick-analysis` - Quick analysis without saving
- `GET /api/advisor/goals` - Get user's goals
- `PUT /api/advisor/goals/:id/status` - Update goal status

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update profile
- `PUT /api/users/change-password` - Change password
- `DELETE /api/users/account` - Delete account

## 🔐 Authentication Flow

1. **Register/Login** → Receive access token + httpOnly refresh cookie
2. **API Requests** → Include `Authorization: Bearer <access_token>`
3. **Token Expiry** → Auto-refresh using `/api/auth/refresh`
4. **Logout** → Clear refresh token and cookie

## 💡 Advisor Feature

The AI advisor analyzes purchase goals and provides:

- **Payment Method Comparison** (Cash, Debit, Credit, EMI)
- **EMI Calculations** with interest rates
- **Pros & Cons** for each payment method
- **Best Recommendation** based on total cost
- **Savings Advice** for goal achievement

### EMI Formula
```
EMI = [P × R × (1+R)^N] / [(1+R)^N – 1]

Where:
P = Principal amount
R = Monthly interest rate
N = Number of months
```

## 🛡️ Security Features

- **Password Hashing** - bcrypt with salt rounds
- **JWT Security** - Short-lived access tokens + secure refresh tokens
- **Rate Limiting** - 100 requests per 15 minutes per IP
- **Input Validation** - Joi schema validation
- **CORS Protection** - Configured for frontend domains
- **Helmet.js** - Security headers
- **HTTP-Only Cookies** - Secure refresh token storage

## 📊 Database Models

### User
```javascript
{
  username: String (unique),
  email: String (unique),
  password: String (hashed),
  phone: String,
  address: String,
  refreshToken: String
}
```

### Transaction
```javascript
{
  userId: ObjectId,
  amount: Number,
  type: 'income' | 'expense',
  category: String,
  description: String,
  date: Date
}
```

### Goal
```javascript
{
  userId: ObjectId,
  productName: String,
  productCost: Number,
  targetDate: Date,
  status: 'active' | 'completed' | 'cancelled'
}
```

## 🧪 Sample Data

After running `npm run seed`, you can login with:

```
Email: ayush@example.com
Password: 123456

Email: john@example.com  
Password: password123

Email: sarah@example.com
Password: mypassword
```

## 🚀 Deployment

### Environment Variables for Production


### Deploy to Render/Railway/Heroku
1. Set environment variables
2. Ensure MongoDB Atlas connection
3. Update CORS origins for frontend domain
4. Deploy with `npm start`

## 🔧 Scripts

```bash
npm start        # Start production server
npm run dev      # Start development server with nodemon
npm run seed     # Seed database with sample data
```

## 📝 TODO / Future Enhancements

- [ ] Payment Gateway Integration (Stripe/Razorpay)
- [ ] Email Notifications
- [ ] Export data to CSV/PDF
- [ ] Budget tracking and alerts
- [ ] Category-wise spending limits
- [ ] Investment tracking
- [ ] Multi-currency support

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

---

**Happy Coding! 🎉**

For support or questions, contact: support@financetracker.com