import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { insertUniversitySchema, insertBranchSchema, insertSemesterSchema } from "@shared/schema";
import { z } from "zod";
import express from "express";
import session from "express-session";
import MemoryStore from "memorystore";
import multer from "multer";
import path from "path";
import fs from "fs";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";

const scryptAsync = promisify(scrypt);

const SessionStore = MemoryStore(session);

// Setup multer for file uploads
const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storageMulter = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  }
});

const upload = multer({ 
  storage: storageMulter,
  fileFilter: (req, file, cb) => {
    if (file.fieldname === 'file' && file.mimetype === 'application/pdf') {
      cb(null, true);
    } else if (file.fieldname === 'logo' && ['image/png', 'image/jpeg'].includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type!'));
    }
  },
  limits: {
    fileSize: 20 * 1024 * 1024, // 20MB
  }
});

// Auth Helpers
async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function comparePasswords(supplied: string, stored: string) {
  const [hashed, salt] = stored.split(".");
  const hashedBuf = Buffer.from(hashed, "hex");
  const suppliedBuf = (await scryptAsync(supplied, salt, 64)) as Buffer;
  return timingSafeEqual(hashedBuf, suppliedBuf);
}

// Admin Seeding - NEW CREDENTIALS
const ADMIN_USERNAME = "ssuhs";
const ADMIN_PASSWORD = "Rahman@123";

async function seedData() {
  // Seed Admin - Clear old and seed new
  const existingAdmin = await storage.getAdminByUsername(ADMIN_USERNAME);
  if (!existingAdmin) {
    const hashedPassword = await hashPassword(ADMIN_PASSWORD);
    await storage.createAdmin({
      username: ADMIN_USERNAME,
      password: hashedPassword,
    });
    console.log(`Admin seeded: ${ADMIN_USERNAME} / ${ADMIN_PASSWORD}`);
  }

  // Seed Universities if empty
  const universities = await storage.getUniversities();
  if (universities.length === 0) {
    console.log("Seeding initial universities and branches...");
    
    // Create sample universities
    const uni1 = await storage.createUniversity({ name: "SSUHS" });
    const uni2 = await storage.createUniversity({ name: "University of Delhi" });
    const uni3 = await storage.createUniversity({ name: "JAMIA Millia Islamia" });

    // Create branches for SSUHS
    const mbbs = await storage.createBranch({ universityId: uni1.id, name: "MBBS" });
    const bds = await storage.createBranch({ universityId: uni1.id, name: "BDS" });
    const bmlt = await storage.createBranch({ universityId: uni1.id, name: "BMLT" });
    const radiology = await storage.createBranch({ universityId: uni1.id, name: "Radiology" });
    const dpharm = await storage.createBranch({ universityId: uni1.id, name: "D.Pharm" });
    const bscNursing = await storage.createBranch({ universityId: uni1.id, name: "BSc Nursing" });

    // Seed Semesters for MBBS
    for (let i = 1; i <= 9; i++) {
      await storage.createSemester({ branchId: mbbs.id, semesterNumber: i });
    }
    // Seed Semesters for BDS
    for (let i = 1; i <= 4; i++) {
      await storage.createSemester({ branchId: bds.id, semesterNumber: i });
    }
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Session setup
  app.use(
    session({
      store: new SessionStore({ checkPeriod: 86400000 }),
      secret: process.env.SESSION_SECRET || "default_secret",
      resave: false,
      saveUninitialized: false,
      cookie: { secure: app.get("env") === "production" },
    })
  );

  // Serve uploaded files
  app.use('/uploads', express.static(uploadDir));

  // Seed Data
  await seedData();

  // Middleware to check auth
  const requireAuth = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    if ((req.session as any).userId) {
      next();
    } else {
      res.status(401).json({ message: "Unauthorized" });
    }
  };

  // === AUTH API ===
  app.post(api.auth.login.path, async (req, res) => {
    const { username, password } = req.body;
    const admin = await storage.getAdminByUsername(username);
    
    if (!admin || !(await comparePasswords(password, admin.password))) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    (req.session as any).userId = admin.id;
    res.json(admin);
  });

  app.post(api.auth.logout.path, (req, res) => {
    req.session.destroy(() => {
      res.sendStatus(200);
    });
  });

  app.get(api.auth.me.path, async (req, res) => {
    if (!(req.session as any).userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    const admin = await storage.getAdminByUsername(ADMIN_USERNAME);
    res.json(admin);
  });

  // === ADMIN API ===
  app.get(api.admin.stats.path, requireAuth, async (req, res) => {
    const stats = await storage.getStats();
    res.json(stats);
  });

  // === UNIVERSITIES API ===
  app.get(api.universities.list.path, async (req, res) => {
    const universities = await storage.getUniversities();
    res.json(universities);
  });

  app.post(api.universities.create.path, requireAuth, async (req, res) => {
    try {
      const input = insertUniversitySchema.parse(req.body);
      const university = await storage.createUniversity(input);
      res.status(201).json(university);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.delete(api.universities.delete.path, requireAuth, async (req, res) => {
    await storage.deleteUniversity(Number(req.params.id));
    res.sendStatus(204);
  });

  // === BRANCHES API ===
  app.get(api.branches.list.path, async (req, res) => {
    const universityId = req.query.universityId ? Number(req.query.universityId) : undefined;
    const branches = await storage.getBranches(universityId);
    res.json(branches);
  });

  app.post(api.branches.create.path, requireAuth, async (req, res) => {
    try {
      const input = insertBranchSchema.parse(req.body);
      const branch = await storage.createBranch(input);
      res.status(201).json(branch);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.delete(api.branches.delete.path, requireAuth, async (req, res) => {
    await storage.deleteBranch(Number(req.params.id));
    res.sendStatus(204);
  });

  // === SEMESTERS API ===
  app.get(api.semesters.list.path, async (req, res) => {
    const branchId = Number(req.query.branchId);
    if (!branchId) return res.status(400).json({ message: "branchId is required" });
    const semesters = await storage.getSemesters(branchId);
    res.json(semesters);
  });

  app.post(api.semesters.create.path, requireAuth, async (req, res) => {
    try {
      const input = insertSemesterSchema.parse(req.body);
      const semester = await storage.createSemester(input);
      res.status(201).json(semester);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.delete(api.semesters.delete.path, requireAuth, async (req, res) => {
    await storage.deleteSemester(Number(req.params.id));
    res.sendStatus(204);
  });

  // === PYQs API ===
  app.get(api.pyqs.list.path, async (req, res) => {
    const filters = {
      branchId: req.query.branchId ? Number(req.query.branchId) : undefined,
      semesterId: req.query.semesterId ? Number(req.query.semesterId) : undefined,
      year: req.query.year ? Number(req.query.year) : undefined,
    };
    const pyqs = await storage.getPyqs(filters);
    res.json(pyqs);
  });

  // Upload PYQ
  app.post(api.pyqs.create.path, requireAuth, upload.fields([
    { name: 'file', maxCount: 1 },
    { name: 'logo', maxCount: 1 }
  ]), async (req, res) => {
    try {
      const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;
      
      if (!files || !files.file || files.file.length === 0) {
        return res.status(400).json({ message: "No PDF file uploaded" });
      }

      const filePath = `/uploads/${files.file[0].filename}`;
      let logoPath: string | undefined;
      
      if (files.logo && files.logo.length > 0) {
        logoPath = `/uploads/${files.logo[0].filename}`;
        const universityId = Number(req.body.universityId);
        if (universityId) {
          await storage.updateUniversityLogo(universityId, logoPath);
        }
      }
      
      // Ensure semester exists for the branch, or create it if using default 1-8
      const branchId = Number(req.body.branchId);
      const semesterNum = Number(req.body.semesterId);
      let semesterId: number;

      const existingSemesters = await storage.getSemesters(branchId);
      const matchedSemester = existingSemesters.find(s => s.semesterNumber === semesterNum);

      if (matchedSemester) {
        semesterId = matchedSemester.id;
      } else {
        // Create the semester if it doesn't exist (handle the 1-8 default case)
        const newSemester = await storage.createSemester({
          branchId,
          semesterNumber: semesterNum
        });
        semesterId = newSemester.id;
      }

      const input = {
        branchId,
        semesterId,
        year: Number(req.body.year),
        subjectName: req.body.subjectName,
        filePath: filePath,
        type: req.body.type || "regular",
      };

      const pyq = await storage.createPyq(input);
      res.status(201).json(pyq);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Failed to upload PYQ" });
    }
  });

  app.delete(api.pyqs.delete.path, requireAuth, async (req, res) => {
    const pyq = await storage.getPyq(Number(req.params.id));
    if (pyq) {
      const fullPath = path.join(process.cwd(), pyq.filePath);
      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
      }
      await storage.deletePyq(Number(req.params.id));
    }
    res.sendStatus(204);
  });

  return httpServer;
}
