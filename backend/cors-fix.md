# Quick CORS Fix

If you're having connection issues, try this temporary fix:

## Option 1: Update server.js CORS config

Replace the CORS configuration in `server.js` line 19-22 with:

```javascript
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
```

## Option 2: More permissive CORS (for debugging only)

```javascript
app.use(cors({
  origin: true,
  credentials: true
}));
```

## Option 3: Disable CORS temporarily

```javascript
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});
```

After making changes, restart your backend server.
