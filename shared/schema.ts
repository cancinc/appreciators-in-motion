import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const gifs = pgTable("gifs", {
  id: serial("id").primaryKey(),
  filename: text("filename").notNull(),
  originalName: text("original_name").notNull(),
  fileSize: integer("file_size").notNull(),
  mimeType: text("mime_type").notNull().default("image/gif"),
  width: integer("width"),
  height: integer("height"),
  tokenId: integer("token_id"), // The actual token ID from filename
  staticFilename: text("static_filename"), // Corresponding PNG filename
  staticImagePath: text("static_image_path"), // Path to static image for toggle
  logoImagePath: text("logo_image_path"), // Path to logo image for three-way toggle
  tags: text("tags").array().default([]),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertGifSchema = createInsertSchema(gifs).omit({
  id: true,
  createdAt: true,
});

export type InsertGif = z.infer<typeof insertGifSchema>;
export type Gif = typeof gifs.$inferSelect;

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
