# Deployment Guide

## Prerequisites

Before deploying, ensure you have:
- Node.js application ready
- MongoDB database (local or cloud)
- Razorpay account with API keys
- Domain name (optional)
- Cloud hosting account (Heroku, AWS, DigitalOcean, etc.)

## Environment Setup

### Production Environment Variables

Create a `.env` file for production with:

```env
NODE_ENV=production
PORT=5000

# MongoDB Atlas Connection
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/cracker_shopping?retryWrites=true&w=majority

# Strong JWT Secret (generate using: node -e "console.log(require('crypto').randomBytes(64).toString('hex'))")
JWT_SECRET=your_very_strong_and_long_secret_key_here
JWT_EXPIRE=7d

# Razorpay Live Keys
RAZORPAY_KEY_ID=rzp_live_xxxxxxxxxx
RAZORPAY_KEY_SECRET=your_live_secret_here

# Frontend URL
FRONTEND_URL=https://yourdomain.com

# File Upload
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads
```

## Database Setup - MongoDB Atlas

### Step 1: Create MongoDB Atlas Account
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Sign up for free tier
3. Create a new cluster

### Step 2: Configure Database
1. Click "Connect" on your cluster
2. Add your IP address (or allow from anywhere: 0.0.0.0/0)
3. Create database user with strong password
4. Get connection string

### Step 3: Update Connection String
```
mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/cracker_shopping?retryWrites=true&w=majority
```

Replace:
- `<username>` with your database username
- `<password>` with your database password
- `cluster0.xxxxx` with your actual cluster URL

## Backend Deployment

### Option 1: Heroku Deployment

#### 1. Install Heroku CLI
```bash
npm install -g heroku
```

#### 2. Login to Heroku
```bash
heroku login
```

#### 3. Create Heroku App
```bash
cd backend
heroku create your-app-name
```

#### 4. Set Environment Variables
```bash
heroku config:set MONGODB_URI="your_mongodb_uri"
heroku config:set JWT_SECRET="your_jwt_secret"
heroku config:set RAZORPAY_KEY_ID="your_key_id"
heroku config:set RAZORPAY_KEY_SECRET="your_key_secret"
heroku config:set FRONTEND_URL="https://your-frontend-url.com"
heroku config:set NODE_ENV=production
```

#### 5. Create Procfile
Create `backend/Procfile`:
```
web: node server.js
```

#### 6. Deploy
```bash
git add .
git commit -m "Deploy to Heroku"
git push heroku main
```

#### 7. Open App
```bash
heroku open
```

### Option 2: AWS EC2 Deployment

#### 1. Launch EC2 Instance
- Ubuntu Server 20.04 LTS
- t2.micro (free tier)
- Configure security group (ports 22, 80, 443, 5000)

#### 2. Connect to Instance
```bash
ssh -i your-key.pem ubuntu@your-ec2-ip
```

#### 3. Install Dependencies
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PM2
sudo npm install -g pm2

# Install Nginx
sudo apt install -y nginx
```

#### 4. Clone Repository
```bash
git clone your-repository-url
cd cracker-shopping-platform/backend
npm install --production
```

#### 5. Create .env File
```bash
nano .env
# Paste your production environment variables
```

#### 6. Start with PM2
```bash
pm2 start server.js --name cracker-shop-api
pm2 save
pm2 startup
```

#### 7. Configure Nginx
```bash
sudo nano /etc/nginx/sites-available/default
```

Add:
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Restart Nginx:
```bash
sudo systemctl restart nginx
```

### Option 3: DigitalOcean App Platform

1. **Create Account** at [DigitalOcean](https://www.digitalocean.com/)
2. **Create App** → Select GitHub repository
3. **Configure Build Settings:**
   - Build Command: `npm install`
   - Run Command: `node server.js`
4. **Add Environment Variables** through UI
5. **Deploy**

## Frontend Deployment

### Option 1: Vercel (Recommended for React)

#### 1. Install Vercel CLI
```bash
npm install -g vercel
```

#### 2. Deploy Frontend
```bash
cd frontend
vercel
```

#### 3. Set Environment Variables
In Vercel Dashboard:
- Go to Project Settings → Environment Variables
- Add: `REACT_APP_API_URL = https://your-backend-url.com/api`

#### 4. Redeploy
```bash
vercel --prod
```

### Option 2: Netlify

#### 1. Build Production Bundle
```bash
cd frontend
npm run build
```

#### 2. Install Netlify CLI
```bash
npm install -g netlify-cli
```

#### 3. Deploy
```bash
netlify deploy --prod
```

Select `build` folder when prompted.

#### 4. Environment Variables
Add in Netlify Dashboard:
```
REACT_APP_API_URL = https://your-backend-url.com/api
```

### Option 3: Same Server as Backend

#### 1. Build React App
```bash
cd frontend
npm run build
```

#### 2. Serve with Backend
Update `backend/server.js`:
```javascript
const path = require('path');

// Serve static files in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../frontend/build')));
  
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/build', 'index.html'));
  });
}
```

## SSL Certificate Setup

### Using Let's Encrypt (Free)

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Get Certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Auto-renewal
sudo certbot renew --dry-run
```

## Post-Deployment Checklist

### Backend
- [ ] Environment variables set correctly
- [ ] MongoDB connection working
- [ ] API endpoints responding
- [ ] CORS configured for frontend domain
- [ ] Razorpay webhooks configured
- [ ] File upload directory permissions set
- [ ] Logs being captured (PM2 logs)

### Frontend
- [ ] API URL pointing to production backend
- [ ] Build optimized (no console.logs in production)
- [ ] Routes working correctly
- [ ] HTTPS enabled
- [ ] Images loading properly

### Database
- [ ] Backups configured
- [ ] Connection pooling optimized
- [ ] Indexes created for performance

### Security
- [ ] Strong JWT secret
- [ ] HTTPS enabled
- [ ] API rate limiting implemented
- [ ] Input validation working
- [ ] Razorpay keys are LIVE keys (not test)

## Monitoring

### Setup PM2 Monitoring
```bash
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 7
```

### Check Application Health
```bash
# View logs
pm2 logs cracker-shop-api

# Monitor resources
pm2 monit

# View process status
pm2 status
```

## Backup Strategy

### Database Backups
```bash
# MongoDB Atlas - Enable automatic backups
# Or use mongodump for manual backups
mongodump --uri="your_mongodb_uri" --out=/backup/$(date +%Y%m%d)
```

### Application Backups
```bash
# Create automated backups of uploads folder
tar -czf uploads-backup-$(date +%Y%m%d).tar.gz uploads/
```

## Rollback Plan

If deployment fails:

### Backend Rollback
```bash
# Heroku
heroku rollback

# PM2
pm2 restart cracker-shop-api@previous
```

### Frontend Rollback
```bash
# Vercel
vercel rollback

# Manual
git revert HEAD
vercel --prod
```

## Performance Optimization

### Enable Compression
```bash
npm install compression
```

```javascript
const compression = require('compression');
app.use(compression());
```

### Enable Caching
```javascript
app.use(express.static('public', {
  maxAge: '1d'
}));
```

### MongoDB Indexes
```javascript
// Create indexes for frequently queried fields
db.products.createIndex({ category: 1, isActive: 1 });
db.orders.createIndex({ user: 1, createdAt: -1 });
```

## Troubleshooting

### Common Issues

**Issue: Cannot connect to MongoDB**
- Check IP whitelist in MongoDB Atlas
- Verify connection string
- Check firewall rules

**Issue: API returns 502**
- Check if backend server is running: `pm2 status`
- Check nginx configuration
- Review error logs: `pm2 logs`

**Issue: Payment not working**
- Verify Razorpay keys (live vs test)
- Check webhook URL configuration
- Review payment logs

**Issue: Images not loading**
- Check file upload permissions
- Verify CORS settings
- Check static file serving configuration

## Scaling Considerations

### Horizontal Scaling
- Use load balancer (AWS ELB, Nginx)
- Multiple server instances
- Session management with Redis

### Database Scaling
- MongoDB replica sets
- Sharding for large datasets
- Read replicas

### CDN for Static Assets
- Cloudflare
- AWS CloudFront
- Use for images and frontend assets

## Maintenance

### Regular Tasks
- [ ] Review and rotate logs weekly
- [ ] Update dependencies monthly
- [ ] Check security patches
- [ ] Monitor disk space
- [ ] Review error logs
- [ ] Test backup restoration

---

**Support:** For deployment issues, refer to the main README.md or open an issue.
