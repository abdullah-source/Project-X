# Deployment Guide

This guide covers deploying the TradeBot application to production.

## Table of Contents
1. [Backend Deployment](#backend-deployment)
2. [Frontend Deployment](#frontend-deployment)
3. [Environment Variables](#environment-variables)

## Backend Deployment

### Option 1: Render (Recommended - Free)

1. Create a [Render](https://render.com) account
2. Click "New +" → "Web Service"
3. Connect your GitHub repository
4. Configure:
   - **Name**: tradebot-api
   - **Root Directory**: `backend`
   - **Runtime**: Python 3
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
5. Click "Create Web Service"

### Option 2: Railway

1. Create a [Railway](https://railway.app) account
2. Click "New Project" → "Deploy from GitHub repo"
3. Select your repository
4. Add a service and configure the root directory as `backend`
5. Deploy

### Option 3: Heroku

```bash
# Install Heroku CLI and login
heroku login

# Create app
cd backend
heroku create tradebot-api

# Deploy
git subtree push --prefix backend heroku main
```

## Frontend Deployment

### Option 1: Vercel (Recommended - Free)

1. Create a [Vercel](https://vercel.com) account
2. Import your GitHub repository
3. Configure:
   - **Framework Preset**: Create React App
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `build`
4. Add environment variable:
   - `REACT_APP_API_URL`: Your backend URL (e.g., `https://tradebot-api.onrender.com`)
5. Deploy

### Option 2: Netlify

1. Create a [Netlify](https://netlify.com) account
2. Click "Add new site" → "Import from Git"
3. Select your repository
4. Configure:
   - **Build command**: `npm run build`
   - **Publish directory**: `build`
   - **Base directory**: `frontend`
5. Add environment variable `REACT_APP_API_URL`
6. Deploy

### Option 3: GitHub Pages

```bash
cd frontend

# Add to package.json:
# "homepage": "https://yourusername.github.io/Project-X"

npm install --save-dev gh-pages

# Add to package.json scripts:
# "predeploy": "npm run build",
# "deploy": "gh-pages -d build"

npm run deploy
```

## Environment Variables

### Backend (.env)
```
# Optional - only needed for real trading
EXCHANGE_API_KEY=your_api_key
EXCHANGE_SECRET=your_secret
```

### Frontend (.env)
```
REACT_APP_API_URL=https://your-backend-url.com
```

## CORS Configuration

Update `backend/main.py` CORS settings for production:

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://your-frontend-url.com"],  # Your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

## Post-Deployment Checklist

- [ ] Backend health endpoint returns 200
- [ ] Frontend loads without errors
- [ ] API requests from frontend succeed
- [ ] Charts display correctly
- [ ] Backtest runs successfully
- [ ] Paper trading starts correctly

## Troubleshooting

### CORS Errors
Ensure your backend CORS settings include your frontend domain.

### API Connection Failures
Check that `REACT_APP_API_URL` is set correctly in your frontend environment.

### Build Failures
Ensure all dependencies are in the correct requirements.txt or package.json files.
