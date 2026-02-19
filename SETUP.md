# Setup Guide

## Prerequisites

1. **Node.js** (v14 or higher)
2. **MongoDB** (v4.4 or higher) - Make sure MongoDB is running
3. **npm** or **yarn**

## Quick Start

### 1. Install Dependencies

```bash
npm run install-all
```

Or manually:
```bash
npm install
cd server && npm install
cd ../client && npm install
```

### 2. Configure Environment

Create a `.env` file in the `server/` directory:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/school-saas
JWT_SECRET=your-super-secret-jwt-key-change-in-production
NODE_ENV=development
BASE_DOMAIN=localhost:3000
```

### 3. Start MongoDB

Make sure MongoDB is running on your system:

**Windows:**
```bash
# If installed as service, it should start automatically
# Or run: mongod
```

**Mac/Linux:**
```bash
sudo systemctl start mongod
# or
brew services start mongodb-community
```

### 4. Run the Application

Start both server and client:
```bash
npm run dev
```

Or run separately:

**Terminal 1 (Server):**
```bash
cd server
npm start
```

**Terminal 2 (Client):**
```bash
cd client
npm start
```

### 5. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Health Check**: http://localhost:5000/health

## First Steps

1. **Register a School**
   - Go to http://localhost:3000/register-school
   - Fill in all school details
   - Note your Tenant ID (you'll need it for login)

2. **Login**
   - Go to http://localhost:3000/login
   - Enter Tenant ID, email, and password
   - You'll be redirected to the dashboard

3. **Add Students**
   - Navigate to Students section
   - Click "Add Student"
   - Fill in student details

4. **Mark Attendance**
   - Go to Attendance section
   - Select class and section
   - Mark attendance for students

5. **Manage Fees**
   - Navigate to Fees section
   - Generate fees for students
   - Record payments

6. **Create Results**
   - Go to Results section
   - Add exam results
   - Download PDF report cards

## Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running
- Check MONGODB_URI in `.env` file
- Verify MongoDB is accessible on the specified port

### Port Already in Use
- Change PORT in `.env` file
- Or kill the process using the port

### CORS Errors
- Ensure backend is running on port 5000
- Check API_BASE_URL in client code matches your backend URL

### Module Not Found
- Delete `node_modules` and reinstall:
  ```bash
  rm -rf node_modules
  npm install
  ```

## Production Deployment

1. Set `NODE_ENV=production` in `.env`
2. Use a strong `JWT_SECRET`
3. Update `MONGODB_URI` to production database
4. Build client: `cd client && npm run build`
5. Serve client build with a web server (nginx, etc.)
6. Use PM2 or similar for Node.js process management
