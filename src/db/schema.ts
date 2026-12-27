import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  registrationNumber: text("registration_number").unique(),
  password: text("password").notNull(),
  isDefaultPassword: integer("is_default_password", { mode: "boolean" }).notNull().default(true),
  role: text("role").notNull(), // 'student', 'admin', 'technician'
  mobileNumber: text("mobile_number"),
  department: text("department"), // For technicians
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});

export const complaints = sqliteTable("complaints", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  complaintId: text("complaint_id").notNull().unique(), // e.g., SRMAP-2026-0001
  userId: integer("user_id").references(() => users.id),
  
  // Academic Details
  school: text("school").notNull(),
  program: text("program").notNull(),
  department: text("department").notNull(),
  section: text("section").notNull(),
  registrationNumber: text("registration_number").notNull(),
  
  // Location Details
  block: text("block").notNull(),
  floor: text("floor").notNull(),
  roomNumber: text("room_number").notNull(),
  
  // Complaint Details
  category: text("category").notNull(), // Equipment, Faculty, Security, Discipline, General
  description: text("description").notNull(),
  priority: text("priority").notNull(), // Low, Medium, High
  mediaUrl: text("media_url"),
  isAnonymous: integer("is_anonymous", { mode: "boolean" }).notNull().default(false),
  
  // Status & Routing
  status: text("status").notNull().default("Pending"), // Pending, In Progress, Resolved
  assignedDepartment: text("assigned_department"), // IKTM, CSO, DSA, Admin, Student Affairs
  technicianId: integer("technician_id").references(() => users.id),
  
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});

export const feedbacks = sqliteTable("feedbacks", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  complaintId: integer("complaint_id").references(() => complaints.id).notNull(),
  userId: integer("user_id").references(() => users.id).notNull(),
  rating: integer("rating").notNull(), // 1-5
  comments: text("comments"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});

export const facultyFeedbacks = sqliteTable("faculty_feedbacks", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").references(() => users.id),
  isAnonymous: integer("is_anonymous", { mode: "boolean" }).notNull().default(false),
  facultyName: text("faculty_name").notNull(),
  department: text("department").notNull(),
  subject: text("subject").notNull(),
  rating: integer("rating").notNull(), // 1-5
  comments: text("comments"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});
