# GIF Gallery - Static GitHub Pages Version

This is a static version of the GIF Gallery application, specifically configured for deployment on GitHub Pages.

## 🌟 Features

- **60 Animated GIFs**: Curated collection from the Appreciators Chapter 1 series
- **Toggle Functionality**: Switch between animated GIFs and static PNG versions
- **Search & Filter**: Find specific Appreciators by name or tags
- **Individual Downloads**: Download selected GIFs one at a time
- **Responsive Design**: Works on desktop and mobile devices
- **Dark/Light Theme**: Toggle between themes

## 🚀 Live Demo

Visit the live demo at: `https://[your-username].github.io/gif-gallery-app/`

## 📁 Project Structure

```
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── data/           # Static data files
│   │   └── lib/            # Utilities and libraries
├── attached_assets/        # Static GIF and PNG files
├── .github/workflows/      # GitHub Actions for deployment
└── dist/                   # Built files (generated)
```

## 🛠️ Local Development

1. **Clone the repository**
   ```bash
   git clone https://github.com/[your-username]/gif-gallery-app.git
   cd gif-gallery-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:5000`

## 📦 Building for Production

To build the static version for GitHub Pages:

```bash
npm run build:static
```

The built files will be in the `dist/` directory.

## 🚀 Deployment

This project is configured for automatic deployment to GitHub Pages using GitHub Actions.

### Automatic Deployment

1. **Fork this repository**
2. **Enable GitHub Pages** in your repository settings
3. **Set source to "GitHub Actions"**
4. **Push to main branch** - deployment happens automatically

### Manual Deployment

If you prefer manual deployment:

1. Build the project: `npm run build:static`
2. Copy `attached_assets/` to `dist/attached_assets/`
3. Deploy the `dist/` folder to your hosting service

## 🎯 What's Different in the Static Version

This GitHub Pages version differs from the original full-stack application:

### ✅ Available Features
- Browse 60 animated GIFs with static PNG alternatives
- Search and filter functionality
- Individual GIF downloads
- Toggle between GIF/PNG versions
- Responsive gallery view
- Theme switching

### ❌ Not Available (Requires Backend)
- IPFS scraping functionality
- Batch operations with ZIP downloads
- File uploads
- Database operations
- Bulk download as ZIP files

## 🔧 Technical Details

- **Frontend**: React 18 with TypeScript
- **Build Tool**: Vite
- **UI Components**: Shadcn/ui with Radix UI
- **Styling**: Tailwind CSS
- **Routing**: Wouter (hash-based routing for GitHub Pages)
- **State Management**: TanStack Query
- **Theme**: Next-themes for dark/light mode

## 📋 Usage Instructions

1. **Browse Gallery**: Click "View Gallery" to see all 60 GIFs
2. **Search**: Use the search bar to filter by name or tags
3. **Toggle View**: Click the bouncing 🅰️ logo to switch between GIF and PNG
4. **Preview**: Click "Large Preview" for full-size view
5. **Download**: Select GIFs and use the download button for individual downloads

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🎨 Credits

- Original GIF collection: Appreciators Chapter 1 series
- UI Components: Shadcn/ui
- Icons: Lucide React
- Animations: Framer Motion