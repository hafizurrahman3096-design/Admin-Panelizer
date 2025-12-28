import { db } from "./db";
import { eq, and, count } from "drizzle-orm";
import {
  admins, branches, semesters, pyqs,
  type Admin, type InsertAdmin,
  type Branch, type InsertBranch,
  type Semester, type InsertSemester,
  type Pyq, type InsertPyq, type PyqResponse,
  type AdminStats
} from "@shared/schema";

export interface IStorage {
  // Admin
  getAdminByUsername(username: string): Promise<Admin | undefined>;
  createAdmin(admin: InsertAdmin): Promise<Admin>;
  getStats(): Promise<AdminStats>;

  // Branches
  getBranches(): Promise<Branch[]>;
  getBranch(id: number): Promise<Branch | undefined>;
  createBranch(branch: InsertBranch): Promise<Branch>;
  deleteBranch(id: number): Promise<void>;

  // Semesters
  getSemesters(branchId: number): Promise<Semester[]>;
  getSemester(id: number): Promise<Semester | undefined>;
  createSemester(semester: InsertSemester): Promise<Semester>;
  deleteSemester(id: number): Promise<void>;

  // PYQs
  getPyqs(filters?: { branchId?: number; semesterId?: number; year?: number }): Promise<PyqResponse[]>;
  getPyq(id: number): Promise<Pyq | undefined>;
  createPyq(pyq: InsertPyq): Promise<Pyq>;
  deletePyq(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // Admin
  async getAdminByUsername(username: string): Promise<Admin | undefined> {
    const [admin] = await db.select().from(admins).where(eq(admins.username, username));
    return admin;
  }

  async createAdmin(insertAdmin: InsertAdmin): Promise<Admin> {
    const [admin] = await db.insert(admins).values(insertAdmin).returning();
    return admin;
  }

  async getStats(): Promise<AdminStats> {
    const [branchCount] = await db.select({ count: count() }).from(branches);
    const [pyqCount] = await db.select({ count: count() }).from(pyqs);
    return {
      totalBranches: branchCount.count,
      totalPyqs: pyqCount.count,
    };
  }

  // Branches
  async getBranches(): Promise<Branch[]> {
    return await db.select().from(branches).orderBy(branches.name);
  }

  async getBranch(id: number): Promise<Branch | undefined> {
    const [branch] = await db.select().from(branches).where(eq(branches.id, id));
    return branch;
  }

  async createBranch(insertBranch: InsertBranch): Promise<Branch> {
    const [branch] = await db.insert(branches).values(insertBranch).returning();
    return branch;
  }

  async deleteBranch(id: number): Promise<void> {
    // Note: This might fail if there are foreign keys (cascading delete not set in schema)
    // For now, assume simple delete. In production, we'd delete related semesters/pyqs first or use cascade.
    // Manually delete related items to be safe
    const branchSemesters = await db.select().from(semesters).where(eq(semesters.branchId, id));
    const semesterIds = branchSemesters.map(s => s.id);
    
    // Delete PYQs for this branch
    await db.delete(pyqs).where(eq(pyqs.branchId, id));
    
    // Delete Semesters
    await db.delete(semesters).where(eq(semesters.branchId, id));
    
    // Delete Branch
    await db.delete(branches).where(eq(branches.id, id));
  }

  // Semesters
  async getSemesters(branchId: number): Promise<Semester[]> {
    return await db.select().from(semesters)
      .where(eq(semesters.branchId, branchId))
      .orderBy(semesters.semesterNumber);
  }

  async getSemester(id: number): Promise<Semester | undefined> {
    const [semester] = await db.select().from(semesters).where(eq(semesters.id, id));
    return semester;
  }

  async createSemester(insertSemester: InsertSemester): Promise<Semester> {
    const [semester] = await db.insert(semesters).values(insertSemester).returning();
    return semester;
  }

  async deleteSemester(id: number): Promise<void> {
    await db.delete(pyqs).where(eq(pyqs.semesterId, id));
    await db.delete(semesters).where(eq(semesters.id, id));
  }

  // PYQs
  async getPyqs(filters?: { branchId?: number; semesterId?: number; year?: number }): Promise<PyqResponse[]> {
    let conditions = [];
    if (filters?.branchId) conditions.push(eq(pyqs.branchId, filters.branchId));
    if (filters?.semesterId) conditions.push(eq(pyqs.semesterId, filters.semesterId));
    if (filters?.year) conditions.push(eq(pyqs.year, filters.year));

    const result = await db.query.pyqs.findMany({
      where: conditions.length > 0 ? and(...conditions) : undefined,
      with: {
        branch: true,
        semester: true,
      },
      orderBy: (pyqs, { desc }) => [desc(pyqs.year), desc(pyqs.uploadDate)],
    });
    
    return result;
  }

  async getPyq(id: number): Promise<Pyq | undefined> {
    const [pyq] = await db.select().from(pyqs).where(eq(pyqs.id, id));
    return pyq;
  }

  async createPyq(insertPyq: InsertPyq): Promise<Pyq> {
    const [pyq] = await db.insert(pyqs).values(insertPyq).returning();
    return pyq;
  }

  async deletePyq(id: number): Promise<void> {
    await db.delete(pyqs).where(eq(pyqs.id, id));
  }
}

export const storage = new DatabaseStorage();
