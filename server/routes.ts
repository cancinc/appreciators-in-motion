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
