import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email").notNull().unique(),
  isManager: boolean("is_manager").default(false),
  firebaseUid: text("firebase_uid").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const columns = pgTable("columns", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  order: integer("order").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const tasks = pgTable("tasks", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  columnId: integer("column_id").notNull(),
  order: integer("order").notNull(),
  category: text("category"),
  assigneeId: integer("assignee_id"),
  createdBy: integer("created_by"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Define insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  email: true,
  isManager: true,
  firebaseUid: true,
});

export const insertColumnSchema = createInsertSchema(columns).pick({
  title: true,
  order: true,
});

export const insertTaskSchema = createInsertSchema(tasks).pick({
  title: true,
  description: true,
  columnId: true,
  order: true,
  category: true,
  assigneeId: true,
  createdBy: true,
});

// Define types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertColumn = z.infer<typeof insertColumnSchema>;
export type Column = typeof columns.$inferSelect;

export type InsertTask = z.infer<typeof insertTaskSchema>;
export type Task = typeof tasks.$inferSelect;

// Define client-side types
export type FirebaseUser = {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
};

export type KanbanColumn = {
  id: string;
  title: string;
  order: number;
};

export type KanbanTask = {
  id: string;
  title: string;
  description: string;
  columnId: string;
  order: number;
  category?: string;
  assigneeId?: string;
  createdBy?: string;
  createdAt: Date;
};

export type KanbanBoard = {
  columns: Record<string, KanbanColumn>;
  tasks: Record<string, KanbanTask>;
};
