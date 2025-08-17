# 🔧 Fix: MongoDB Not Running - Exam Submission Issue

## 🎯 **Root Cause Found:**
MongoDB is not running, which is why exam submissions fail silently.

---

## 🚀 **Solution: Start MongoDB**

### **Method 1: Start MongoDB as Windows Service**
```cmd
# Open Command Prompt as Administrator
net start MongoDB
```

### **Method 2: Start MongoDB Manually**
```cmd
# Navigate to MongoDB bin directory (adjust path as needed)
cd "C:\Program Files\MongoDB\Server\7.0\bin"
mongod --dbpath "C:\data\db"
```

### **Method 3: If MongoDB is not installed**
1. Download MongoDB Community Server from https://www.mongodb.com/try/download/community
2. Install with default settings
3. Start the MongoDB service

---

## 🧪 **Test the Fix:**

### **Step 1: Verify MongoDB is Running**
```cmd
tasklist | findstr mongod
# Should show mongod.exe process
```

### **Step 2: Test Database Connection**
```cmd
# From your project root directory
cd backend
node -e "
const mongoose = require('mongoose');
mongoose.connect('mongodb://localhost:27017/online_exam_system')
  .then(() => { console.log('✅ MongoDB Connected!'); process.exit(0); })
  .catch((e) => { console.log('❌ MongoDB Error:', e.message); process.exit(1); });
"
```

### **Step 3: Restart Backend Server**
```cmd
cd backend
npm start
```

### **Step 4: Test Frontend Submission**
1. Open your React frontend (`cd oes && npm start`)
2. Login as a student
3. Try submitting an exam
4. Should now work!

---

## 🔍 **Alternative: Use MongoDB Atlas (Cloud)**

If local MongoDB continues to be problematic:

1. **Create free MongoDB Atlas account**: https://cloud.mongodb.com
2. **Create a free cluster**
3. **Get connection string** (something like: `mongodb+srv://username:password@cluster.mongodb.net/online_exam_system`)
4. **Update backend/.env**:
   ```
   MONGODB_URI=mongodb+srv://your-connection-string-here
   ```
5. **Restart backend**

---

## 🎯 **Quick Test Script**

Run this to verify everything works:

```bash
# 1. Check MongoDB
tasklist | findstr mongod

# 2. Test backend connection
cd backend
node -e "console.log('Testing...'); require('mongoose').connect('mongodb://localhost:27017/online_exam_system').then(() => console.log('✅ DB OK')).catch(e => console.log('❌', e.message))"

# 3. Start backend
npm start

# 4. In another terminal, start frontend
cd ../oes
npm start
```

---

## ✅ **Expected Results After Fix:**

1. **✅ MongoDB Running**: `tasklist | findstr mongod` shows process
2. **✅ Backend Logs**: No database connection errors
3. **✅ Exam Submission**: Students can submit exams successfully  
4. **✅ Retake Prevention**: Second submission attempt blocked

---

## 🆘 **Still Having Issues?**

**Check these common problems:**

1. **Port 27017 in use**: Another MongoDB instance running
2. **Permission issues**: Run as Administrator
3. **Data directory**: Ensure `C:\data\db` exists (or create it)
4. **Firewall**: Allow MongoDB through Windows firewall
5. **Version conflicts**: Uninstall old MongoDB versions

**Get MongoDB logs:**
```cmd
# Check Windows Event Viewer → Applications and Services Logs → MongoDB
# Or check MongoDB log files in: C:\Program Files\MongoDB\Server\X.X\log\
```
