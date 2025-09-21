# GitHub Pages Deployment Guide

This guide will help you deploy your GIF Gallery app to GitHub Pages.

## 🚀 Quick Start

### Option 1: Automatic Deployment (Recommended)

1. **Push to GitHub**:
   ```bash
   git add .
   git commit -m "Initial commit - GitHub Pages version"
   git push origin main
   ```

2. **Enable GitHub Pages**:
   - Go to your repository settings on GitHub
   - Navigate to "Pages" in the sidebar
   - Under "Source", select "GitHub Actions"
   - The deployment will start automatically

### Option 2: Manual Deployment

1. **Build the project**:
   ```bash
   npm run build
   ```

2. **Copy assets**:
   ```bash
   cp -r attached_assets dist/public/
   ```

3. **Deploy the `dist/public` folder** to any static hosting service

## 📁 What Gets Deployed

The deployment includes:
- ✅ React frontend (built and optimized)
- ✅ All 60 GIF files from `attached_assets/`
- ✅ Corresponding PNG files from `attached_assets/static_assets/`
- ✅ Logo and other assets
- ❌ Backend server (not needed for GitHub Pages)

## 🌍 Access Your Site

After deployment, your site will be available at:
```
https://[your-username].github.io/[repository-name]/
```

Replace `[your-username]` and `[repository-name]` with your actual GitHub username and repository name.

## 🔧 Customization

### Changing the Repository Name
If you want to change the repository name for a cleaner URL:

1. **Rename your repository** on GitHub
2. **Update the base path** (if needed) - the app should work automatically
3. **Redeploy** - GitHub Actions will handle this automatically

### Domain Configuration
To use a custom domain:

1. **Add a CNAME file** to the `dist/public` directory:
   ```bash
   echo "yourdomain.com" > dist/public/CNAME
   ```

2. **Configure DNS** at your domain provider to point to GitHub Pages

## 🐛 Troubleshooting

### Build Fails
- **Check Node.js version**: Ensure you're using Node.js 18 or higher
- **Clear cache**: Run `npm ci` to reinstall dependencies
- **Check file paths**: Ensure all imports use relative paths

### Images Not Loading
- **Verify file structure**: Check that `attached_assets/` is copied to `dist/public/`
- **Check file names**: Ensure GIF and PNG files are named correctly (1.gif, 2.gif, etc.)

### Routing Issues
- The app uses client-side routing, which works well with GitHub Pages
- If you encounter issues, the app will fallback to the home page

### App Not Loading
- **Check the base URL**: Make sure you're accessing the correct GitHub Pages URL
- **Wait for deployment**: GitHub Pages can take a few minutes to update
- **Check build logs**: Look at the Actions tab on GitHub for any deployment errors

## 📈 Monitoring

- **GitHub Actions**: Check the "Actions" tab for deployment status
- **Analytics**: Consider adding Google Analytics if you want usage statistics
- **Updates**: The app will automatically redeploy when you push to the main branch

## 🎯 Performance Tips

- **Images are optimized**: The build process optimizes all assets
- **Caching enabled**: GitHub Pages automatically caches static files
- **CDN**: GitHub Pages uses a global CDN for fast loading

Need help? Create an issue on the repository and provide details about any problems you encounter.