import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertGifSchema } from "@shared/schema";
import path from "path";
import fs from "fs";
import multer from "multer";
import archiver from "archiver";

// Configure multer for file uploads
const upload = multer({
  dest: 'attached_assets/',
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'image/gif') {
      cb(null, true);
    } else {
      cb(new Error('Only GIF files are allowed'), false);
    }
  },
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB limit
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Serve uploaded files statically
  app.use('/uploads', (req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET');
    next();
  });

  // Serve GIF files from attached_assets and uploads directories
  app.get('/api/gifs/:filename', async (req, res) => {
    try {
      const { filename } = req.params;
      
      // First try attached_assets directory
      let filePath = path.join(process.cwd(), 'attached_assets', filename);
      
      if (!fs.existsSync(filePath)) {
        // Fallback to uploads directory
        filePath = path.join(process.cwd(), 'uploads', filename);
      }
      
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ message: 'File not found' });
      }

      res.setHeader('Content-Type', 'image/gif');
      res.setHeader('Cache-Control', 'public, max-age=31536000');
      
      const fileStream = fs.createReadStream(filePath);
      fileStream.pipe(res);
    } catch (error) {
      console.error('Error serving GIF:', error);
      res.status(500).json({ message: 'Error serving file' });
    }
  });

  // Serve static PNG files from static_assets directory
  app.get('/api/static/:filename', async (req, res) => {
    try {
      const { filename } = req.params;
      const filePath = path.join(process.cwd(), 'attached_assets', 'static_assets', filename);
      
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ message: 'Static file not found' });
      }

      res.setHeader('Content-Type', 'image/png');
      res.setHeader('Cache-Control', 'public, max-age=31536000');
      
      const fileStream = fs.createReadStream(filePath);
      fileStream.pipe(res);
    } catch (error) {
      console.error('Error serving static image:', error);
      res.status(500).json({ message: 'Error serving static file' });
    }
  });

  // Serve the Appreciator logo
  app.get('/api/assets/appreciator-logo.png', async (req, res) => {
    try {
      const filePath = path.join(process.cwd(), 'attached_assets', 'Appreciator-A_1750823446748.png');
      
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ message: 'Logo not found' });
      }

      res.setHeader('Content-Type', 'image/png');
      res.setHeader('Cache-Control', 'public, max-age=31536000');
      
      const fileStream = fs.createReadStream(filePath);
      fileStream.pipe(res);
    } catch (error) {
      console.error('Error serving logo:', error);
      res.status(500).json({ message: 'Error serving logo' });
    }
  });

  // Scraper endpoints
  app.post('/api/scraper/search', async (req, res) => {
    try {
      const { fileNumber } = req.body;
      
      if (!fileNumber || fileNumber < 1 || fileNumber > 6666) {
        return res.status(400).json({ error: 'Invalid file number. Must be between 1 and 6666.' });
      }

      // Create directories if they don't exist
      const scraperGifDir = path.join(process.cwd(), 'uploads', 'scraped_gifs');
      const scraperPngDir = path.join(process.cwd(), 'uploads', 'scraped_pngs');
      
      if (!fs.existsSync(scraperGifDir)) {
        fs.mkdirSync(scraperGifDir, { recursive: true });
      }
      if (!fs.existsSync(scraperPngDir)) {
        fs.mkdirSync(scraperPngDir, { recursive: true });
      }

      // Import required modules for scraping
      const fetch = (await import('node-fetch')).default;
      const { JSDOM } = await import('jsdom');
      
      const gifPath = path.join(scraperGifDir, `${fileNumber}.gif`);
      const pngPath = path.join(scraperPngDir, `${fileNumber}.png`);

      // Use the correct IPFS gateway and format
      const IPFS_BASE_URL = "https://ipfs.filebase.io/ipfs/bafybeibqunvukim6czvbu2rj3o4yizat7g6tdm7vz5wewclwykgxiv3h6y/html";
      const ipfsGateways = [
        `${IPFS_BASE_URL}/${fileNumber}.html`
      ];

      let response = null;
      let html = null;
      
      for (const url of ipfsGateways) {
        try {
          console.log(`Trying gateway: ${url}`);
          response = await fetch(url, { 
            timeout: 10000,
            headers: {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            }
          });
          
          if (response.ok) {
            html = await response.text();
            console.log(`Success with gateway, HTML length: ${html.length}`);
            break;
          }
        } catch (error) {
          console.log(`Gateway failed: ${url} - ${error.message}`);
          continue;
        }
      }
      
      if (!response || !response.ok || !html) {
        return res.status(404).json({ 
          fileNumber,
          success: false,
          error: `File #${fileNumber} not found on any IPFS gateway`
        });
      }
      
      const dom = new JSDOM(html);
      const document = dom.window.document;
      
      let gifData = null;
      let pngData = null;
      let logoData = null;

      // Look for specific elements with src="originalImage" (PNG) and src="gifImage" (GIF)
      const originalImage = document.querySelector('img[src="originalImage"]');
      const gifImage = document.querySelector('img[src="gifImage"]');
      
      console.log(`Found originalImage element: ${!!originalImage}`);
      console.log(`Found gifImage element: ${!!gifImage}`);
      
      // If specific elements not found, fallback to searching all img tags
      if (!originalImage || !gifImage) {
        console.log('Specific elements not found, searching all img tags...');
        const imgTags = document.querySelectorAll('img');
        console.log(`Found ${imgTags.length} img tags for file ${fileNumber}`);

        // Save all images found - we'll create three separate files
        const logoBase64Start = "iVBORw0KGgoAAAANSUhEUgAAAZAAAAGbCAYAAADqeMYPAAAACXBIWXMAAAsSAAALEgHS3X78AAAgAE";
        let largeStaticData;

        for (const img of imgTags) {
          const src = img.getAttribute('src') || '';
          console.log(`Image src preview: ${src.substring(0, 100)}...`);
          
          if (src.includes('data:image/gif;base64,')) {
            gifData = src.split('data:image/gif;base64,')[1];
            console.log(`Found GIF data, length: ${gifData?.length}`);
          } else if (src.includes('data:image/png;base64,')) {
            const currentPngData = src.split('data:image/png;base64,')[1];
            if (currentPngData.startsWith(logoBase64Start)) {
              logoData = currentPngData;
              console.log(`Found logo PNG, length: ${currentPngData?.length}`);
            } else {
              largeStaticData = currentPngData;
              console.log(`Found large static PNG, length: ${currentPngData?.length}`);
            }
          }
        }
        
        // Use the large static image as primary PNG
        pngData = largeStaticData;
      }
      
      // Extract data from specific elements if found
      if (originalImage) {
        const srcData = originalImage.getAttribute('src') || '';
        if (srcData.includes('data:image/png;base64,')) {
          pngData = srcData.split('data:image/png;base64,')[1];
          console.log(`Extracted PNG from originalImage, length: ${pngData.length}`);
        }
      }
      
      if (gifImage) {
        const srcData = gifImage.getAttribute('src') || '';
        if (srcData.includes('data:image/gif;base64,')) {
          gifData = srcData.split('data:image/gif;base64,')[1];
          console.log(`Extracted GIF from gifImage, length: ${gifData.length}`);
        }
      }
      
      // Also check for PNG data in external script files
      if (!pngData) {
        const scriptTags = document.querySelectorAll('script[src]');
        for (const script of scriptTags) {
          const src = script.getAttribute('src');
          if (src && src.includes('ipfs')) {
            try {
              console.log(`Fetching external script: ${src}`);
              const scriptResponse = await fetch(src, { timeout: 10000 });
              if (scriptResponse.ok) {
                const scriptContent = await scriptResponse.text();
                if (scriptContent.includes('data:image/png;base64,')) {
                  const matches = scriptContent.match(/data:image\/png;base64,([A-Za-z0-9+/=]+)/);
                  if (matches && matches[1]) {
                    pngData = matches[1];
                    console.log(`Found PNG in external script, length: ${pngData.length}`);
                    break;
                  }
                }
              }
            } catch (error) {
              console.log(`Failed to fetch script ${src}: ${error.message}`);
            }
          }
        }
      }

      let success = false;
      const errors = [];

      // Save GIF if found
      if (gifData) {
        try {
          const buffer = Buffer.from(gifData, 'base64');
          fs.writeFileSync(gifPath, buffer);
          success = true;

          // Add to storage
          const newGif = await storage.createGif({
            filename: `${fileNumber}.gif`,
            originalName: `Scraped Token #${fileNumber}`,
            fileSize: buffer.length,
            width: 0,
            height: 0,
            category: "scraped",
            tags: ["scraped"],
            staticImagePath: pngData ? `/api/scraped/pngs/${fileNumber}.png` : undefined
          });

        } catch (error) {
          errors.push(`Failed to save GIF: ${error.message}`);
        }
      } else {
        errors.push('No GIF data found in HTML');
      }

      // Save large static PNG if found
      if (pngData) {
        try {
          const buffer = Buffer.from(pngData, 'base64');
          fs.writeFileSync(pngPath, buffer);
          success = true;
        } catch (error) {
          errors.push(`Failed to save PNG: ${error.message}`);
        }
      }

      // Save logo PNG if found
      if (logoData) {
        try {
          const logoPath = path.join(process.cwd(), 'uploads', 'scraped_logos', `${fileNumber}.png`);
          fs.mkdirSync(path.dirname(logoPath), { recursive: true });
          const buffer = Buffer.from(logoData, 'base64');
          fs.writeFileSync(logoPath, buffer);
          console.log(`Logo PNG saved: ${logoPath}`);
        } catch (error) {
          errors.push(`Failed to save logo PNG: ${error.message}`);
        }
      }

      if (!success) {
        return res.status(404).json({
          fileNumber,
          success: false,
          error: errors.join('; ') || 'No image data found'
        });
      }

      res.json({
        fileNumber,
        success: true,
        gifData: gifData ? true : false,
        pngData: pngData ? true : false,
        logoData: logoData ? true : false,
        gifPath: gifData ? `/api/scraped/gifs/${fileNumber}.gif` : null,
        pngPath: pngData ? `/api/scraped/pngs/${fileNumber}.png` : null,
        logoPath: logoData ? `/api/scraped/logos/${fileNumber}.png` : null,
        staticImagePath: pngData ? `/api/scraped/pngs/${fileNumber}.png` : null
      });

    } catch (error) {
      console.error('Scraper error:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error during scraping'
      });
    }
  });

  // Serve scraped GIF files
  app.get('/api/scraped/gifs/:filename', async (req, res) => {
    try {
      const { filename } = req.params;
      const filePath = path.join(process.cwd(), 'uploads', 'scraped_gifs', filename);
      
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ message: 'Scraped GIF not found' });
      }

      res.setHeader('Content-Type', 'image/gif');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      
      const fileStream = fs.createReadStream(filePath);
      fileStream.pipe(res);
    } catch (error) {
      console.error('Error serving scraped GIF:', error);
      res.status(500).json({ message: 'Error serving scraped GIF' });
    }
  });

  // Serve scraped PNG files
  app.get('/api/scraped/pngs/:filename', async (req, res) => {
    try {
      const { filename } = req.params;
      const filePath = path.join(process.cwd(), 'uploads', 'scraped_pngs', filename);
      
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ message: 'Scraped PNG not found' });
      }

      res.setHeader('Content-Type', 'image/png');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      
      const fileStream = fs.createReadStream(filePath);
      fileStream.pipe(res);
    } catch (error) {
      console.error('Error serving scraped PNG:', error);
      res.status(500).json({ message: 'Error serving scraped PNG' });
    }
  });

  // Serve scraped logo PNG files
  app.get('/api/scraped/logos/:filename', async (req, res) => {
    try {
      const { filename } = req.params;
      const filePath = path.join(process.cwd(), 'uploads', 'scraped_logos', filename);
      
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ message: 'Scraped logo not found' });
      }

      res.setHeader('Content-Type', 'image/png');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      
      const fileStream = fs.createReadStream(filePath);
      fileStream.pipe(res);
    } catch (error) {
      console.error('Error serving scraped logo:', error);
      res.status(500).json({ message: 'Error serving scraped logo' });
    }
  });

  // Browse scraped files endpoint
  app.get('/api/scraped', async (req, res) => {
    try {
      const scraped = {
        gifs: [],
        pngs: [],
        logos: []
      };

      // List GIF files
      const gifDir = path.join(process.cwd(), 'uploads', 'scraped_gifs');
      if (fs.existsSync(gifDir)) {
        scraped.gifs = fs.readdirSync(gifDir).filter(f => f.endsWith('.gif'));
      }

      // List PNG files
      const pngDir = path.join(process.cwd(), 'uploads', 'scraped_pngs');
      if (fs.existsSync(pngDir)) {
        scraped.pngs = fs.readdirSync(pngDir).filter(f => f.endsWith('.png'));
      }

      // List logo files
      const logoDir = path.join(process.cwd(), 'uploads', 'scraped_logos');
      if (fs.existsSync(logoDir)) {
        scraped.logos = fs.readdirSync(logoDir).filter(f => f.endsWith('.png'));
      }

      res.json(scraped);
    } catch (error) {
      console.error('Error listing scraped files:', error);
      res.status(500).json({ message: 'Error listing scraped files' });
    }
  });

  // Bulk download scraped files
  app.post('/api/scraper/download-bulk', async (req, res) => {
    try {
      const { fileNumbers } = req.body;
      
      if (!fileNumbers || !Array.isArray(fileNumbers) || fileNumbers.length === 0) {
        return res.status(400).json({ error: 'File numbers array is required' });
      }

      const archiver = (await import('archiver')).default;
      const archive = archiver('zip', { zlib: { level: 9 } });

      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', `attachment; filename="appreciators-${fileNumbers[0]}-${fileNumbers[fileNumbers.length - 1]}.zip"`);
      
      archive.pipe(res);

      let addedFiles = 0;
      const scraperGifDir = path.join(process.cwd(), 'uploads', 'scraped_gifs');
      const scraperPngDir = path.join(process.cwd(), 'uploads', 'scraped_pngs');
      const scraperLogoDir = path.join(process.cwd(), 'uploads', 'scraped_logos');

      for (const fileNumber of fileNumbers) {
        // Add GIF if it exists
        const gifPath = path.join(scraperGifDir, `${fileNumber}.gif`);
        if (fs.existsSync(gifPath)) {
          archive.file(gifPath, { name: `gifs/${fileNumber}.gif` });
          addedFiles++;
        }

        // Add PNG if it exists
        const pngPath = path.join(scraperPngDir, `${fileNumber}.png`);
        if (fs.existsSync(pngPath)) {
          archive.file(pngPath, { name: `pngs/${fileNumber}.png` });
          addedFiles++;
        }

        // Add logo if it exists
        const logoPath = path.join(scraperLogoDir, `${fileNumber}.png`);
        if (fs.existsSync(logoPath)) {
          archive.file(logoPath, { name: `logos/${fileNumber}.png` });
          addedFiles++;
        }
      }

      if (addedFiles === 0) {
        return res.status(404).json({ error: 'No files found for the specified numbers' });
      }

      archive.finalize();
    } catch (error) {
      console.error('Error creating bulk download:', error);
      res.status(500).json({ error: 'Internal server error during bulk download' });
    }
  });

  // Get all GIFs
  app.get('/api/gifs', async (req, res) => {
    try {
      const { search, category } = req.query;
      
      let gifs;
      if (search) {
        gifs = await storage.searchGifs(search as string);
      } else if (category && category !== 'all') {
        gifs = await storage.getGifsByCategory(category as string);
      } else {
        gifs = await storage.getAllGifs();
      }
      
      res.json(gifs);
    } catch (error) {
      console.error('Error fetching GIFs:', error);
      res.status(500).json({ message: 'Error fetching GIFs' });
    }
  });

  // Get single GIF
  app.get('/api/gifs/:id', async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const gif = await storage.getGifById(id);
      
      if (!gif) {
        return res.status(404).json({ message: 'GIF not found' });
      }
      
      res.json(gif);
    } catch (error) {
      console.error('Error fetching GIF:', error);
      res.status(500).json({ message: 'Error fetching GIF' });
    }
  });

  // Upload new GIF
  app.post('/api/gifs/upload', upload.single('gif'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: 'No file uploaded' });
      }

      const { originalname, filename, size, mimetype } = req.file;
      const { tags = [] } = req.body;

      const gifData = {
        filename,
        originalName: originalname,
        fileSize: size,
        mimeType: mimetype,
        category: 'uncategorized',
        tags: Array.isArray(tags) ? tags : tags.split(',').map((t: string) => t.trim()),
      };

      const result = insertGifSchema.safeParse(gifData);
      if (!result.success) {
        return res.status(400).json({ 
          message: 'Invalid data', 
          errors: result.error.errors 
        });
      }

      const gif = await storage.createGif(result.data);
      res.status(201).json(gif);
    } catch (error) {
      console.error('Error uploading GIF:', error);
      res.status(500).json({ message: 'Error uploading file' });
    }
  });

  // Download single GIF
  app.get('/api/gifs/:id/download', async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const gif = await storage.getGifById(id);
      
      if (!gif) {
        return res.status(404).json({ message: 'GIF not found' });
      }

      let filePath = path.join(process.cwd(), 'attached_assets', gif.filename);
      
      if (!fs.existsSync(filePath)) {
        filePath = path.join(process.cwd(), 'uploads', gif.filename);
      }
      
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ message: 'File not found on disk' });
      }

      res.setHeader('Content-Disposition', `attachment; filename="${gif.originalName}"`);
      res.setHeader('Content-Type', 'image/gif');
      
      const fileStream = fs.createReadStream(filePath);
      fileStream.pipe(res);
    } catch (error) {
      console.error('Error downloading GIF:', error);
      res.status(500).json({ message: 'Error downloading file' });
    }
  });

  // Bulk download GIFs as ZIP
  app.post('/api/gifs/download-bulk', async (req, res) => {
    try {
      const { gifIds } = req.body;
      
      if (!Array.isArray(gifIds) || gifIds.length === 0) {
        return res.status(400).json({ message: 'No GIF IDs provided' });
      }

      const gifs = await Promise.all(
        gifIds.map((id: number) => storage.getGifById(id))
      );

      const validGifs = gifs.filter(Boolean);
      
      if (validGifs.length === 0) {
        return res.status(404).json({ message: 'No valid GIFs found' });
      }

      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', 'attachment; filename="gifs.zip"');

      const archive = archiver('zip', {
        zlib: { level: 9 }
      });

      archive.on('error', (err) => {
        console.error('Archive error:', err);
        res.status(500).json({ message: 'Error creating archive' });
      });

      archive.pipe(res);

      for (const gif of validGifs) {
        if (!gif) continue;
        
        let filePath = path.join(process.cwd(), 'attached_assets', gif.filename);
        
        if (!fs.existsSync(filePath)) {
          filePath = path.join(process.cwd(), 'uploads', gif.filename);
        }
        
        if (fs.existsSync(filePath)) {
          archive.file(filePath, { name: gif.originalName });
        }
      }

      await archive.finalize();
    } catch (error) {
      console.error('Error creating bulk download:', error);
      res.status(500).json({ message: 'Error creating bulk download' });
    }
  });

  // Delete GIF
  app.delete('/api/gifs/:id', async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const gif = await storage.getGifById(id);
      
      if (!gif) {
        return res.status(404).json({ message: 'GIF not found' });
      }

      // Delete file from disk
      const filePath = path.join(process.cwd(), 'uploads', gif.filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }

      const deleted = await storage.deleteGif(id);
      
      if (deleted) {
        res.json({ message: 'GIF deleted successfully' });
      } else {
        res.status(500).json({ message: 'Error deleting GIF' });
      }
    } catch (error) {
      console.error('Error deleting GIF:', error);
      res.status(500).json({ message: 'Error deleting GIF' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
