import { gifs, users, type Gif, type InsertGif, type User, type InsertUser } from "@shared/schema";

export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // GIF methods
  getAllGifs(): Promise<Gif[]>;
  getGifById(id: number): Promise<Gif | undefined>;
  getGifsByTokenRange(minToken: number, maxToken: number): Promise<Gif[]>;
  searchGifs(query: string): Promise<Gif[]>;
  createGif(gif: InsertGif): Promise<Gif>;
  deleteGif(id: number): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private gifs: Map<number, Gif>;
  private currentUserId: number;
  private currentGifId: number;

  constructor() {
    this.users = new Map();
    this.gifs = new Map();
    this.currentUserId = 1;
    this.currentGifId = 1;
    this.initializeSampleGifs();
  }

  private initializeSampleGifs() {
    this.scanAttachedAssets();
  }

  private scanAttachedAssets() {
    const fs = require('fs');
    const path = require('path');
    
    try {
      const attachedAssetsPath = path.join(process.cwd(), 'attached_assets');
      
      if (!fs.existsSync(attachedAssetsPath)) {
        return;
      }

      const files = fs.readdirSync(attachedAssetsPath);
      const gifFiles = files.filter((file: string) => file.toLowerCase().endsWith('.gif'));

      gifFiles.forEach((filename: string) => {
        const filePath = path.join(attachedAssetsPath, filename);
        
        try {
          const stats = fs.statSync(filePath);
          const tokenId = filename.split('_')[0];
          
          const gif: InsertGif = {
            filename,
            originalName: `Token #${tokenId}`,
            fileSize: stats.size,
            mimeType: "image/gif",
            category: "characters",
            tags: ["token", "character", "nft", tokenId]
          };

          const id = this.currentGifId++;
          const fullGif: Gif = {
            ...gif,
            id,
            createdAt: new Date()
          };
          
          this.gifs.set(id, fullGif);
        } catch (error) {
          console.error(`Error processing ${filename}:`, error);
        }
      });

      console.log(`Loaded ${gifFiles.length} GIF files from attached_assets`);
    } catch (error) {
      console.error('Error scanning attached_assets:', error);
    }
  }
        originalName: "Token #4 - Character Wings",
        fileSize: 3100000,
        mimeType: "image/gif",
        width: 800,
        height: 800,
        category: "characters",
        tags: ["token", "character", "wings", "animation", "fantasy", "nft"]
      },
      {
        filename: "5_1750722810998.gif",
        originalName: "Token #5 - Character Design",
        fileSize: 3800000,
        mimeType: "image/gif",
        width: 800,
        height: 800,
        category: "characters",
        tags: ["token", "character", "animation", "nft"]
      },
      {
        filename: "6_1750722810999.gif",
        originalName: "Token #6 - Character Design",
        fileSize: 3900000,
        mimeType: "image/gif",
        width: 800,
        height: 800,
        category: "characters",
        tags: ["token", "character", "animation", "nft"]
      },
      {
        filename: "7_1750722811000.gif",
        originalName: "Token #7 - Character Design",
        fileSize: 4000000,
        mimeType: "image/gif",
        width: 800,
        height: 800,
        category: "characters",
        tags: ["token", "character", "animation", "nft"]
      },
      {
        filename: "8_1750722810995.gif",
        originalName: "Token #8 - Character Design",
        fileSize: 3400000,
        mimeType: "image/gif",
        width: 800,
        height: 800,
        category: "characters",
        tags: ["token", "character", "animation", "nft"]
      },
      {
        filename: "9_1750722811001.gif",
        originalName: "Token #9 - Character Design",
        fileSize: 4100000,
        mimeType: "image/gif",
        width: 800,
        height: 800,
        category: "characters",
        tags: ["token", "character", "animation", "nft"]
      },
      {
        filename: "10_1750722811002.gif",
        originalName: "Token #10 - Character Design",
        fileSize: 4200000,
        mimeType: "image/gif",
        width: 800,
        height: 800,
        category: "characters",
        tags: ["token", "character", "animation", "nft"]
      }
    ];

    sampleGifs.forEach(gif => {
      const id = this.currentGifId++;
      const fullGif: Gif = {
        id,
        filename: gif.filename,
        originalName: gif.originalName,
        fileSize: gif.fileSize,
        mimeType: gif.mimeType,
        width: gif.width,
        height: gif.height,
        category: gif.category,
        tags: gif.tags,
        createdAt: new Date()
      };
      this.gifs.set(id, fullGif);
    });
  }

  // User methods
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // GIF methods
  async getAllGifs(): Promise<Gif[]> {
    return Array.from(this.gifs.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getGifById(id: number): Promise<Gif | undefined> {
    return this.gifs.get(id);
  }

  async getGifsByCategory(category: string): Promise<Gif[]> {
    return Array.from(this.gifs.values()).filter(gif => 
      gif.category === category
    );
  }

  async searchGifs(query: string): Promise<Gif[]> {
    const lowercaseQuery = query.toLowerCase();
    return Array.from(this.gifs.values()).filter(gif => 
      gif.originalName.toLowerCase().includes(lowercaseQuery) ||
      gif.tags.some(tag => tag.toLowerCase().includes(lowercaseQuery)) ||
      gif.category?.toLowerCase().includes(lowercaseQuery)
    );
  }

  async createGif(insertGif: InsertGif): Promise<Gif> {
    const id = this.currentGifId++;
    const gif: Gif = {
      ...insertGif,
      id,
      createdAt: new Date()
    };
    this.gifs.set(id, gif);
    return gif;
  }

  async deleteGif(id: number): Promise<boolean> {
    return this.gifs.delete(id);
  }
}

export const storage = new MemStorage();
