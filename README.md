# 🎓 Multi-Tenant School ERP SaaS

A complete, production-ready multi-tenant School ERP system with full data isolation, role-based access control, and comprehensive school management features.

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Installation](#-installation)
- [Configuration](#-configuration)
- [API Documentation](#-api-documentation)
- [Database Schema](#-database-schema)
- [User Roles & Permissions](#-user-roles--permissions)
- [Usage Guide](#-usage-guide)
- [Multi-Tenant Architecture](#-multi-tenant-architecture)
- [Security Features](#-security-features)
- [Frontend Pages](#-frontend-pages)
- [Troubleshooting](#-troubleshooting)

## ✨ Features

### Core Features
- ✅ **Multi-Tenant Architecture**: Complete data isolation using unique tenantId for each school
- ✅ **Role-Based Access Control**: 5 user roles (Super Admin, School Admin, Teacher, Parent, Student)
- ✅ **School Registration**: Automatic subdomain and tenantId generation
- ✅ **Student Management**: Full CRUD operations with fee structure
- ✅ **Attendance Module**: Mark attendance with MongoDB aggregations for monthly reports
- ✅ **Fee Management**: Generate fees, track payments, bulk fee generation
- ✅ **Results & Report Cards**: Auto-calculate grades, generate PDF report cards
- ✅ **Dashboard Analytics**: Real-time statistics with charts and graphs
- ✅ **Class Performance**: Ranking and performance tracking
- ✅ **Payment Tracking**: Multiple payment methods support

### Technical Features
- ✅ JWT Authentication with secure token management
- ✅ Password hashing with bcrypt
- ✅ Input validation with express-validator
- ✅ MongoDB aggregations for complex queries
- ✅ PDF generation for report cards
- ✅ Responsive modern UI with Tailwind CSS
- ✅ Real-time data visualization with Recharts

## 🛠 Tech Stack

### Backend
- **Runtime**: Node.js (v14+)
- **Framework**: Express.js 4.18.2
- **Database**: MongoDB with Mongoose 8.0.3
- **Authentication**: JWT (jsonwebtoken 9.0.2)
- **Password Hashing**: bcryptjs 2.4.3
- **Validation**: express-validator 7.0.1
- **PDF Generation**: pdfkit 0.14.0
- **File Upload**: multer 1.4.5-lts.1
- **Security**: express-rate-limit 7.1.5
- **CORS**: cors 2.8.5

### Frontend
- **Framework**: React 18.2.0
- **Routing**: React Router DOM 6.20.1
- **HTTP Client**: Axios 1.6.2
- **Styling**: Tailwind CSS 3.3.6
- **Charts**: Recharts 2.10.3
- **Icons**: Lucide React 0.294.0
- **Notifications**: React Hot Toast 2.4.1
- **Date Handling**: date-fns 2.30.0

## 📁 Project Structure

```
school-tenant-saas/
├── server/                    # Backend Application
│   ├── config/
│   │   └── database.js        # MongoDB connection
│   ├── middleware/
│   │   ├── auth.js            # JWT authentication & authorization
│   │   └── tenant.js         # Multi-tenant middleware
│   ├── models/                # MongoDB Schemas
│   │   ├── School.js
│   │   ├── User.js
│   │   ├── Student.js
│   │   ├── Attendance.js
│   │   ├── Fee.js
│   │   ├── Result.js
│   │   └── Class.js
│   ├── routes/                # API Routes
│   │   ├── auth.js
│   │   ├── school.js
│   │   ├── students.js
│   │   ├── attendance.js
│   │   ├── fees.js
│   │   ├── results.js
│   │   └── dashboard.js
│   ├── utils/
│   │   ├── generateTenantId.js
│   │   └── jwt.js
│   ├── index.js               # Server entry point
│   └── package.json
│
├── client/                    # Frontend Application
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   └── Layout.js      # Main layout with sidebar
│   │   ├── context/
│   │   │   └── AuthContext.js # Authentication context
│   │   ├── pages/
│   │   │   ├── Login.js
│   │   │   ├── RegisterSchool.js
│   │   │   ├── Dashboard.js
│   │   │   ├── Students.js
│   │   │   ├── Attendance.js
│   │   │   ├── Fees.js
│   │   │   └── Results.js
│   │   ├── utils/
│   │   │   └── api.js         # API utility functions
│   │   ├── App.js
│   │   ├── index.js
│   │   └── index.css
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── package.json
│
├── package.json               # Root package.json
├── README.md                   # This file
└── SETUP.md                    # Detailed setup guide
```

## 🚀 Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### Step-by-Step Installation

1. **Clone or navigate to the project directory**
```bash
cd School-teant-saas
```

2. **Install all dependencies**
```bash
npm run install-all
```

Or install manually:
```bash
npm install
cd server && npm install
cd ../client && npm install
```

3. **Create environment file**
Create `.env` file in `server/` directory:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/school-saas
JWT_SECRET=your-super-secret-jwt-key-change-in-production
NODE_ENV=development
BASE_DOMAIN=localhost:3000
```

4. **Start MongoDB**
Make sure MongoDB is running on your system.

**Windows:**
```bash
mongod
```

**Mac/Linux:**
```bash
sudo systemctl start mongod
# or
brew services start mongodb-community
```

5. **Run the application**
```bash
npm run dev
```

This starts:
- Backend server on `http://localhost:5000`
- Frontend client on `http://localhost:3000`

## ⚙️ Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Backend server port | 5000 |
| `MONGODB_URI` | MongoDB connection string | mongodb://localhost:27017/school-saas |
| `JWT_SECRET` | Secret key for JWT tokens | (required) |
| `NODE_ENV` | Environment (development/production) | development |
| `BASE_DOMAIN` | Base domain for subdomain routing | localhost:3000 |

### MongoDB Connection
Default connection: `mongodb://localhost:27017/school-saas`

For remote MongoDB:
```
MONGODB_URI=mongodb://username:password@host:port/database
```

## 📡 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication Headers
All protected routes require:
```
Authorization: Bearer <token>
x-tenant-id: <tenantId>
```

### 1. Authentication APIs

#### Register User
```http
POST /api/auth/register
Headers: x-tenant-id: <tenantId>
Body: {
  "email": "user@example.com",
  "password": "password123",
  "name": "User Name",
  "role": "teacher",
  "phone": "1234567890",
  "studentId": "optional_student_id"
}
Response: {
  "message": "User registered successfully",
  "user": { ... },
  "token": "jwt_token"
}
```

#### Login
```http
POST /api/auth/login
Headers: x-tenant-id: <tenantId>
Body: {
  "email": "user@example.com",
  "password": "password123"
}
Response: {
  "message": "Login successful",
  "user": { ... },
  "token": "jwt_token"
}
```

#### Get Current User
```http
GET /api/auth/me
Headers: 
  Authorization: Bearer <token>
  x-tenant-id: <tenantId>
Response: {
  "user": { ... }
}
```

### 2. School APIs

#### Register School
```http
POST /api/school/register
Body: {
  "name": "ABC School",
  "email": "school@example.com",
  "phone": "1234567890",
  "address": "School Address",
  "principalName": "Principal Name",
  "adminEmail": "admin@example.com",
  "adminPassword": "password123"
}
Response: {
  "message": "School registered successfully",
  "school": {
    "id": "...",
    "name": "ABC School",
    "subdomain": "abc-school",
    "tenantId": "unique_tenant_id"
  },
  "admin": { ... },
  "token": "jwt_token"
}
```

#### Get School Info
```http
GET /api/school/info
Headers: x-tenant-id: <tenantId>
Response: {
  "school": { ... }
}
```

### 3. Student APIs

#### Create Student
```http
POST /api/students
Headers: 
  Authorization: Bearer <token>
  x-tenant-id: <tenantId>
Body: {
  "name": "Student Name",
  "rollNumber": "001",
  "class": "10",
  "section": "A",
  "dateOfBirth": "2010-01-01",
  "gender": "male",
  "parentName": "Parent Name",
  "parentContact": "1234567890",
  "parentEmail": "parent@example.com",
  "address": "Address",
  "feeStructure": {
    "monthlyFee": 5000,
    "annualFee": 10000,
    "transportFee": 2000
  }
}
```

#### Get All Students
```http
GET /api/students?class=10&section=A&page=1&limit=50
Headers: 
  Authorization: Bearer <token>
  x-tenant-id: <tenantId>
Response: {
  "students": [ ... ],
  "totalPages": 5,
  "currentPage": 1,
  "total": 250
}
```

#### Get Student by ID
```http
GET /api/students/:id
Headers: 
  Authorization: Bearer <token>
  x-tenant-id: <tenantId>
```

#### Update Student
```http
PUT /api/students/:id
Headers: 
  Authorization: Bearer <token>
  x-tenant-id: <tenantId>
Body: {
  "name": "Updated Name",
  "class": "11",
  ...
}
```

#### Delete Student (Deactivate)
```http
DELETE /api/students/:id
Headers: 
  Authorization: Bearer <token>
  x-tenant-id: <tenantId>
```

### 4. Attendance APIs

#### Mark Single Attendance
```http
POST /api/attendance/mark
Headers: 
  Authorization: Bearer <token>
  x-tenant-id: <tenantId>
Body: {
  "studentId": "student_id",
  "date": "2024-01-15",
  "status": "present",
  "class": "10",
  "section": "A",
  "remarks": "Optional remarks"
}
```

#### Mark Bulk Attendance
```http
POST /api/attendance/mark-bulk
Headers: 
  Authorization: Bearer <token>
  x-tenant-id: <tenantId>
Body: {
  "attendances": [
    { "studentId": "id1", "status": "present" },
    { "studentId": "id2", "status": "absent" }
  ],
  "class": "10",
  "section": "A",
  "date": "2024-01-15"
}
```

#### Get Attendance Report
```http
GET /api/attendance/report?studentId=id&class=10&section=A&month=2024-01&startDate=2024-01-01&endDate=2024-01-31
Headers: 
  Authorization: Bearer <token>
  x-tenant-id: <tenantId>
Response: {
  "report": [
    {
      "studentId": "...",
      "studentName": "...",
      "rollNumber": "...",
      "totalDays": 30,
      "presentDays": 28,
      "absentDays": 2,
      "lateDays": 0,
      "attendancePercentage": 93.33
    }
  ],
  "summary": {
    "totalStudents": 40,
    "averageAttendance": 92.5
  }
}
```

#### Get Class Performance
```http
GET /api/attendance/class-performance?month=2024-01&academicYear=2024
Headers: 
  Authorization: Bearer <token>
  x-tenant-id: <tenantId>
Response: {
  "classPerformance": [
    {
      "class": "10",
      "section": "A",
      "attendancePercentage": 95.5,
      "uniqueStudents": 40
    }
  ]
}
```

#### Get Student Attendance
```http
GET /api/attendance/student/:studentId?month=2024-01&startDate=2024-01-01&endDate=2024-01-31
Headers: 
  Authorization: Bearer <token>
  x-tenant-id: <tenantId>
Response: {
  "attendances": [ ... ],
  "statistics": {
    "totalDays": 30,
    "presentDays": 28,
    "absentDays": 2,
    "lateDays": 0,
    "attendancePercentage": 93.33
  }
}
```

### 5. Fee APIs

#### Generate Fee
```http
POST /api/fees
Headers: 
  Authorization: Bearer <token>
  x-tenant-id: <tenantId>
Body: {
  "studentId": "student_id",
  "feeType": "monthly",
  "amount": 5000,
  "dueDate": "2024-02-01",
  "month": "2024-01",
  "academicYear": "2024"
}
```

#### Generate Bulk Fees
```http
POST /api/fees/generate-bulk
Headers: 
  Authorization: Bearer <token>
  x-tenant-id: <tenantId>
Body: {
  "class": "10",
  "section": "A",
  "feeType": "monthly",
  "amount": 5000,
  "dueDate": "2024-02-01",
  "month": "2024-01",
  "academicYear": "2024"
}
Response: {
  "message": "Bulk fees generated successfully",
  "count": 40
}
```

#### Get Pending Fees
```http
GET /api/fees/pending?studentId=id&class=10&page=1&limit=50
Headers: 
  Authorization: Bearer <token>
  x-tenant-id: <tenantId>
Response: {
  "fees": [ ... ],
  "totalPages": 2,
  "currentPage": 1,
  "total": 75
}
```

#### Get Student Fees
```http
GET /api/fees/student/:studentId?status=pending&academicYear=2024
Headers: 
  Authorization: Bearer <token>
  x-tenant-id: <tenantId>
Response: {
  "fees": [ ... ],
  "summary": [ ... ]
}
```

#### Record Payment
```http
PUT /api/fees/:id/pay
Headers: 
  Authorization: Bearer <token>
  x-tenant-id: <tenantId>
Body: {
  "paidAmount": 5000,
  "paymentMethod": "online",
  "transactionId": "TXN123456"
}
```

#### Get Collection Statistics
```http
GET /api/fees/collection-stats?month=2024-01&academicYear=2024&startDate=2024-01-01&endDate=2024-01-31
Headers: 
  Authorization: Bearer <token>
  x-tenant-id: <tenantId>
Response: {
  "statusBreakdown": [ ... ],
  "monthlyCollection": [ ... ]
}
```

### 6. Results APIs

#### Create Result
```http
POST /api/results
Headers: 
  Authorization: Bearer <token>
  x-tenant-id: <tenantId>
Body: {
  "studentId": "student_id",
  "class": "10",
  "section": "A",
  "academicYear": "2024",
  "term": "first_term",
  "subjects": [
    {
      "subjectName": "Mathematics",
      "marksObtained": 85,
      "totalMarks": 100
    },
    {
      "subjectName": "Science",
      "marksObtained": 90,
      "totalMarks": 100
    }
  ]
}
```

#### Get All Results
```http
GET /api/results/all?academicYear=2024&term=first_term&class=10&section=A
Headers: 
  Authorization: Bearer <token>
  x-tenant-id: <tenantId>
Response: {
  "results": [ ... ]
}
```

#### Get Student Results
```http
GET /api/results/student/:studentId?academicYear=2024&term=first_term
Headers: 
  Authorization: Bearer <token>
  x-tenant-id: <tenantId>
Response: {
  "results": [ ... ]
}
```

#### Get Class Results
```http
GET /api/results/class/:class/:section?academicYear=2024&term=first_term
Headers: 
  Authorization: Bearer <token>
  x-tenant-id: <tenantId>
Response: {
  "results": [ ... ]
}
```

#### Download PDF Report Card
```http
GET /api/results/:resultId/pdf
Headers: 
  Authorization: Bearer <token>
  x-tenant-id: <tenantId>
Response: PDF file download
```

### 7. Dashboard APIs

#### Get Dashboard Statistics
```http
GET /api/dashboard/stats?month=2024-01&academicYear=2024
Headers: 
  Authorization: Bearer <token>
  x-tenant-id: <tenantId>
Response: {
  "totalStudents": 500,
  "totalTeachers": 25,
  "feeCollection": {
    "totalCollection": 2500000,
    "pendingAmount": 500000,
    "paidCount": 450,
    "pendingCount": 50
  },
  "attendancePercentage": 95.5,
  "monthlyFeeCollection": [ ... ]
}
```

## 🗄️ Database Schema

### Collections

All collections include `tenantId` for multi-tenant isolation and `timestamps` (createdAt, updatedAt).

#### 1. schools
```javascript
{
  name: String (required),
  subdomain: String (required, unique),
  tenantId: String (required, unique),
  email: String (required, unique),
  phone: String (required),
  address: String (required),
  principalName: String (required),
  registrationDate: Date,
  isActive: Boolean (default: true)
}
```

#### 2. users
```javascript
{
  tenantId: String (required, indexed),
  email: String (required, unique per tenant),
  password: String (required, hashed),
  role: String (enum: ['super_admin', 'school_admin', 'teacher', 'parent', 'student']),
  name: String (required),
  phone: String,
  schoolId: ObjectId (ref: 'School'),
  studentId: ObjectId (ref: 'Student'),
  isActive: Boolean (default: true)
}
```

#### 3. students
```javascript
{
  tenantId: String (required, indexed),
  name: String (required),
  rollNumber: String (required, unique per tenant),
  class: String (required),
  section: String (required),
  dateOfBirth: Date (required),
  gender: String (enum: ['male', 'female', 'other']),
  parentName: String (required),
  parentContact: String (required),
  parentEmail: String,
  address: String,
  admissionDate: Date,
  feeStructure: {
    monthlyFee: Number,
    annualFee: Number,
    transportFee: Number
  },
  isActive: Boolean (default: true)
}
```

#### 4. attendance
```javascript
{
  tenantId: String (required, indexed),
  studentId: ObjectId (ref: 'Student', required),
  class: String (required),
  section: String (required),
  date: Date (required),
  status: String (enum: ['present', 'absent', 'late', 'excused']),
  markedBy: ObjectId (ref: 'User', required),
  remarks: String
}
```

#### 5. fees
```javascript
{
  tenantId: String (required, indexed),
  studentId: ObjectId (ref: 'Student', required),
  feeType: String (enum: ['monthly', 'annual', 'transport', 'other']),
  amount: Number (required),
  dueDate: Date (required),
  status: String (enum: ['pending', 'paid', 'overdue', 'partial']),
  paidAmount: Number (default: 0),
  paidDate: Date,
  paymentMethod: String (enum: ['cash', 'online', 'cheque', 'bank_transfer']),
  transactionId: String,
  month: String,
  academicYear: String (required)
}
```

#### 6. results
```javascript
{
  tenantId: String (required, indexed),
  studentId: ObjectId (ref: 'Student', required),
  class: String (required),
  section: String (required),
  academicYear: String (required),
  term: String (enum: ['first_term', 'second_term', 'final']),
  subjects: [{
    subjectName: String,
    marksObtained: Number,
    totalMarks: Number,
    grade: String (auto-calculated)
  }],
  totalMarks: Number (auto-calculated),
  percentage: Number (auto-calculated),
  overallGrade: String (auto-calculated),
  rank: Number
}
```

#### 7. classes
```javascript
{
  tenantId: String (required, indexed),
  className: String (required),
  section: String (required),
  classTeacher: ObjectId (ref: 'User'),
  academicYear: String (required),
  capacity: Number (default: 40)
}
```

## 👥 User Roles & Permissions

### Super Admin
- Full system access
- Manage all schools
- System-wide configurations

### School Admin
- Full access to their school's data
- Manage students, teachers, fees
- Generate reports
- Create results
- View dashboard analytics

### Teacher
- Mark attendance
- View students in assigned classes
- Create results
- View attendance reports

### Parent
- View their child's attendance
- View fee status
- View results and report cards
- Limited to their child's data

### Student
- View own attendance
- View own fee status
- View own results
- Limited to own data

## 📖 Usage Guide

### 1. School Registration

1. Navigate to `http://localhost:3000/register-school`
2. Fill in school details:
   - School Name
   - School Email
   - Phone Number
   - Address
   - Principal Name
   - Admin Email (for login)
   - Admin Password (min 6 characters)
3. Click "Register School"
4. **Save the Tenant ID** - You'll need it for login
5. You'll be automatically logged in

### 2. Login

1. Go to `http://localhost:3000/login`
2. Enter:
   - **Tenant ID** (from registration)
   - **Email** (admin email)
   - **Password**
3. Click "Sign In"
4. You'll be redirected to Dashboard

### 3. Add Students

1. Navigate to **Students** section
2. Click **"Add Student"** button
3. Fill in student details:
   - Name, Roll Number
   - Class, Section
   - Date of Birth, Gender
   - Parent details (Name, Contact, Email)
   - Address
   - Fee Structure (Monthly, Annual, Transport fees)
4. Click **"Create"**
5. Student will appear in the list

### 4. Mark Attendance

1. Go to **Attendance** section
2. Select:
   - **Class** (e.g., "10")
   - **Section** (e.g., "A")
   - **Date**
3. Students will load automatically
4. Mark each student as:
   - **Present** (green)
   - **Late** (yellow)
   - **Absent** (red)
5. Click **"Save Attendance"**
6. View reports by clicking **"View Report"**

### 5. Manage Fees

#### Generate Single Fee
1. Go to **Fees** section
2. Click **"Generate Fee"**
3. Fill in:
   - Fee Type (Monthly/Annual/Transport/Other)
   - Amount
   - Due Date
   - Academic Year
   - Month (for monthly fees)
4. Click **"Generate"**

#### Generate Bulk Fees
1. Click **"Generate Fee"**
2. Fill in details
3. Add **Class** field
4. Click **"Bulk Generate"** - Creates fees for all students in that class

#### Record Payment
1. Find the fee in the list
2. Click **"Pay"** button
3. Enter:
   - Payment Amount
   - Payment Method (Cash/Online/Cheque/Bank Transfer)
   - Transaction ID (optional)
4. Click **"Record Payment"**

### 6. Create Results

1. Navigate to **Results** section
2. Click **"Add Result"**
3. Select **Student**
4. Fill in:
   - Term (First Term/Second Term/Final)
   - Academic Year
5. Add Subjects:
   - Click **"+ Add Subject"**
   - Enter Subject Name
   - Enter Marks Obtained
   - Enter Total Marks
6. Grades are calculated automatically
7. Click **"Create Result"**
8. Download PDF by clicking **"PDF"** button

### 7. View Dashboard

Dashboard shows:
- **Total Students** count
- **Teachers** count
- **Fee Collection** (total and pending)
- **Attendance Percentage**
- **Fee Collection Trend** (line chart)
- **Fee Status Overview** (bar chart)
- **Quick Stats** cards

## 🏗️ Multi-Tenant Architecture

### How It Works

1. **School Registration**
   - Each school gets a unique `tenantId` (32-character hex string)
   - Subdomain is auto-generated from school name
   - All data is tagged with this `tenantId`

2. **Data Isolation**
   - Every database query includes `tenantId` filter
   - Middleware enforces tenant isolation
   - Users can only access their tenant's data

3. **Tenant Middleware**
   - `getTenantFromHeader`: Reads tenantId from `x-tenant-id` header
   - `getTenantFromSubdomain`: Extracts tenant from subdomain (for future use)
   - Validates tenant exists and is active

4. **Authentication Flow**
   - User logs in with tenantId + email + password
   - JWT token is generated with user info
   - All subsequent requests include token + tenantId header
   - Middleware validates both token and tenantId match

### Tenant ID Format
- 32-character hexadecimal string
- Example: `a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6`
- Generated using crypto.randomBytes(16)

### Subdomain Format
- Generated from school name
- Lowercase, alphanumeric, hyphens only
- Max 30 characters
- Example: "ABC School" → "abc-school"

## 🔒 Security Features

### Authentication
- **JWT Tokens**: Secure token-based authentication
- **Token Expiry**: 30 days (configurable)
- **Password Hashing**: bcrypt with 10 salt rounds
- **Token Storage**: LocalStorage (frontend)

### Authorization
- **Role-Based Access Control**: Middleware checks user role
- **Route Protection**: All routes require authentication
- **Tenant Validation**: Ensures user can only access their tenant's data

### Data Validation
- **Input Validation**: express-validator on all inputs
- **Email Validation**: Normalized and validated
- **Password Requirements**: Minimum 6 characters
- **Data Sanitization**: All inputs are sanitized

### Security Headers
- **CORS**: Configured for cross-origin requests
- **Rate Limiting**: Available via express-rate-limit
- **Error Handling**: No sensitive data in error messages

## 🎨 Frontend Pages

### 1. Login Page (`/login`)
- Tenant ID input
- Email and password fields
- Link to registration
- Modern gradient design

### 2. Register School Page (`/register-school`)
- School information form
- Admin account creation
- Auto-login after registration
- Responsive design

### 3. Dashboard (`/`)
- Statistics cards
- Charts and graphs
- Quick stats overview
- Real-time data

### 4. Students Page (`/students`)
- Student list with search
- Add/Edit/Delete functionality
- Modal forms
- Responsive table

### 5. Attendance Page (`/attendance`)
- Class and section selection
- Date picker
- Bulk attendance marking
- Attendance reports
- Class performance view

### 6. Fees Page (`/fees`)
- Pending fees list
- Generate fee form
- Bulk fee generation
- Payment recording
- Search functionality

### 7. Results Page (`/results`)
- Results list
- Add result form
- Subject management
- PDF download
- Grade display

## 🐛 Troubleshooting

### MongoDB Connection Error
**Problem**: Cannot connect to MongoDB
**Solution**:
1. Ensure MongoDB is running: `mongod` or check service status
2. Verify MONGODB_URI in `.env` file
3. Check MongoDB port (default: 27017)
4. Verify network/firewall settings

### Port Already in Use
**Problem**: Port 5000 or 3000 already in use
**Solution**:
1. Change PORT in `.env` file
2. Kill process using port:
   ```bash
   # Windows
   netstat -ano | findstr :5000
   taskkill /PID <PID> /F
   
   # Mac/Linux
   lsof -ti:5000 | xargs kill
   ```

### CORS Errors
**Problem**: CORS policy blocking requests
**Solution**:
1. Ensure backend is running on port 5000
2. Check API_BASE_URL in client code
3. Verify CORS configuration in server/index.js

### Module Not Found
**Problem**: Cannot find module errors
**Solution**:
```bash
# Delete node_modules and reinstall
rm -rf node_modules
cd server && rm -rf node_modules
cd ../client && rm -rf node_modules
cd .. && npm run install-all
```

### Authentication Errors
**Problem**: Token invalid or expired
**Solution**:
1. Clear localStorage and login again
2. Check JWT_SECRET in `.env`
3. Verify token is being sent in headers

### Tenant ID Not Found
**Problem**: School not found error
**Solution**:
1. Verify tenantId is correct
2. Check school is active in database
3. Ensure x-tenant-id header is sent

## 📝 Additional Notes

### Grade Calculation
- **A+**: 90% and above
- **A**: 80-89%
- **B+**: 70-79%
- **B**: 60-69%
- **C+**: 50-59%
- **C**: 40-49%
- **F**: Below 40%

### Attendance Percentage
- Calculated as: `(Present Days + Late Days) / Total Days * 100`
- Includes both present and late as attendance

### Fee Status
- **Pending**: Not paid
- **Paid**: Fully paid
- **Partial**: Partially paid
- **Overdue**: Past due date and not paid

### Academic Year Format
- Format: "YYYY" or "YYYY-YYYY"
- Example: "2024" or "2024-2025"

## 🚀 Production Deployment

### Environment Setup
1. Set `NODE_ENV=production`
2. Use strong `JWT_SECRET` (32+ characters)
3. Update `MONGODB_URI` to production database
4. Configure proper CORS origins

### Build Frontend
```bash
cd client
npm run build
```

### Process Management
Use PM2 or similar:
```bash
npm install -g pm2
pm2 start server/index.js --name school-erp
```

### Database
- Use MongoDB Atlas for cloud database
- Enable authentication
- Configure IP whitelist
- Regular backups

## 📄 License

ISC

## 👨‍💻 Support

For issues or questions:
1. Check this README
2. Review SETUP.md for detailed setup
3. Check server logs for errors
4. Verify all environment variables

---

**Built with ❤️ for efficient school management**
