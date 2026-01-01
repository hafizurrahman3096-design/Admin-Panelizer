import { pgTable, text, serial, integer, timestamp, varchar } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===

export const admins = pgTable("admins", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const universities = pgTable("universities", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  logoPath: text("logo_path"),
});

export const branches = pgTable("branches", {
  id: serial("id").primaryKey(),
  universityId: integer("university_id").notNull().references(() => universities.id),
  name: text("name").notNull(), // e.g., "MBBS", "BDS"
});

export const semesters = pgTable("semesters", {
  id: serial("id").primaryKey(),
  branchId: integer("branch_id").notNull().references(() => branches.id),
  semesterNumber: integer("semester_number").notNull(), // 1, 2, 3...
});

export const pyqs = pgTable("pyqs", {
  id: serial("id").primaryKey(),
  branchId: integer("branch_id").notNull().references(() => branches.id),
  semesterId: integer("semester_id").notNull().references(() => semesters.id),
  year: integer("year").notNull(), // e.g., 2023
  subjectName: text("subject_name").notNull(),
  filePath: text("file_path").notNull(),
  type: text("type").notNull().default("regular"), // e.g., "regular", "supplementary", etc.
  uploadDate: timestamp("upload_date").defaultNow(),
});

// === RELATIONS ===

export const universitiesRelations = relations(universities, ({ many }) => ({
  branches: many(branches),
}));

export const branchesRelations = relations(branches, ({ one, many }) => ({
  university: one(universities, {
    fields: [branches.universityId],
    references: [universities.id],
  }),
  semesters: many(semesters),
  pyqs: many(pyqs),
}));

export const semestersRelations = relations(semesters, ({ one, many }) => ({
  branch: one(branches, {
    fields: [semesters.branchId],
    references: [branches.id],
  }),
  pyqs: many(pyqs),
}));

export const pyqsRelations = relations(pyqs, ({ one }) => ({
  branch: one(branches, {
    fields: [pyqs.branchId],
    references: [branches.id],
  }),
  semester: one(semesters, {
    fields: [pyqs.semesterId],
    references: [semesters.id],
  }),
}));

// === BASE SCHEMAS ===

export const insertAdminSchema = createInsertSchema(admins).omit({ id: true });
export const insertUniversitySchema = createInsertSchema(universities).omit({ id: true });
export const insertBranchSchema = createInsertSchema(branches).omit({ id: true });
export const insertSemesterSchema = createInsertSchema(semesters).omit({ id: true });
export const insertPyqSchema = createInsertSchema(pyqs).omit({ id: true, uploadDate: true });

// === EXPLICIT API CONTRACT TYPES ===

export type Admin = typeof admins.$inferSelect;
export type University = typeof universities.$inferSelect;
export type Branch = typeof branches.$inferSelect;
export type Semester = typeof semesters.$inferSelect;
export type Pyq = typeof pyqs.$inferSelect;

export type InsertAdmin = z.infer<typeof insertAdminSchema>;
export type InsertUniversity = z.infer<typeof insertUniversitySchema>;
export type InsertBranch = z.infer<typeof insertBranchSchema>;
export type InsertSemester = z.infer<typeof insertSemesterSchema>;
export type InsertPyq = z.infer<typeof insertPyqSchema>;

export type PyqResponse = Pyq & { branch?: Branch; semester?: Semester };

// Admin Stats
export interface AdminStats {
  totalBranches: number;
  totalPyqs: number;
  totalUniversities: number;
}
