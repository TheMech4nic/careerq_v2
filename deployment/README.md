# CareerQ v2 Deployment Guide

## 📦 Deployment Configuration

### Production Environment Variables

A production-ready `.env.production` file has been created with:
- Secure JWT secret
- MongoDB Atlas connection
- OpenRouter API key
- Rate limiting configuration
- CORS settings for production domains

### Docker Setup

**Dockerfile**: Created for containerized deployment
- Uses Node.js 18 Alpine image
- Multi-stage build for efficiency
- Proper environment variable setup

**docker-compose.yml**: For orchestration
- Main application service
- Optional MongoDB service (commented out)
- Volume mounting for persistence

**.dockerignore**: Optimized build context
- Excludes unnecessary files
- Reduces image size

### Process Management

**ecosystem.config.js**: PM2 configuration
- Cluster mode for maximum performance
- Memory management
- Logging configuration
- Automatic restarts

## 🚀 Deployment Options

### 1. Docker Deployment

```bash
# Build and run with Docker
docker-compose up -d --build

# View logs
docker logs careerq_v2

# Stop services
docker-compose down
```

### 2. PM2 Deployment

```bash
# Install PM2 globally
npm install -g pm2

# Build the application
npm run build

# Start with PM2
pm2 start ecosystem.config.js

# Save and setup startup script
pm2 save
pm2 startup
```

### 3. Cloud Deployment (AWS/Google Cloud/Azure)

1. **Build Docker image**:
   ```bash
   docker build -t careerq_v2:latest .
   ```

2. **Push to container registry**:
   ```bash
   docker tag careerq_v2:latest your-registry/careerq_v2:latest
   docker push your-registry/careerq_v2:latest
   ```

3. **Deploy to your cloud provider** using their container service

## 🔒 Security Checklist

- [x] Strong JWT secret (32+ characters)
- [x] Production environment variables
- [x] HTTPS ready configuration
- [x] Rate limiting enabled
- [x] CORS restricted to your domains
- [ ] Add helmet middleware (recommended)
- [ ] Set up proper logging
- [ ] Configure monitoring
- [ ] Set up backups for database

## 📝 Next Steps

1. **Update CORS_ORIGINS** in `.env.production` with your actual domain
2. **Configure your domain** and SSL certificates
3. **Set up monitoring** for the production environment
4. **Configure backups** for your MongoDB database
5. **Set up CI/CD pipeline** for automated deployments

## 🛠️ Maintenance

### Updating the Application

```bash
# Pull latest changes
git pull origin main

# Rebuild Docker containers
docker-compose up -d --build

# Or for PM2
npm run build
pm2 restart careerq_v2
```

### Monitoring

```bash
# For Docker
docker logs -f careerq_v2

# For PM2
pm2 logs
pm2 monit
```

### Scaling

The application is ready for horizontal scaling:
- Docker: Use docker-compose scale or Kubernetes
- PM2: Already configured for cluster mode
- Database: MongoDB Atlas provides built-in scaling

## 📚 Additional Resources

- [Docker Documentation](https://docs.docker.com/)
- [PM2 Documentation](https://pm2.keymetrics.io/)
- [MongoDB Atlas](https://www.mongodb.com/atlas)
- [Node.js Production Best Practices](https://nodejs.org/en/docs/guides/nodejs-docker-webapp/)