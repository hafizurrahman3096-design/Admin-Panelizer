import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { insertBranchSchema, insertSemesterSchema } from "@shared/schema";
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
    // Sanitize filename and append timestamp
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  }
});

const upload = multer({ 
  storage: storageMulter,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed!'));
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

// Admin Seeding
const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "admin123"; // This is the secret password

async function seedData() {
  // Seed Admin
  const existingAdmin = await storage.getAdminByUsername(ADMIN_USERNAME);
  if (!existingAdmin) {
    const hashedPassword = await hashPassword(ADMIN_PASSWORD);
    await storage.createAdmin({
      username: ADMIN_USERNAME,
      password: hashedPassword,
    });
    console.log(`Admin seeded: ${ADMIN_USERNAME} / ${ADMIN_PASSWORD}`);
  }

  // Seed Branches if empty
  const branches = await storage.getBranches();
  if (branches.length === 0) {
    console.log("Seeding initial branches...");
    const mbbs = await storage.createBranch({ name: "MBBS" });
    const bds = await storage.createBranch({ name: "BDS" });
    const bmlt = await storage.createBranch({ name: "BMLT" });
    const radiology = await storage.createBranch({ name: "Radiology" });
    const dpharm = await storage.createBranch({ name: "D.Pharm" });
    const bscNursing = await storage.createBranch({ name: "BSc Nursing" });

    // Seed Semesters for MBBS (example)
    for (let i = 1; i <= 9; i++) {
      await storage.createSemester({ branchId: mbbs.id, semesterNumber: i });
    }
     // Seed Semesters for BDS (example)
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
    const admin = await storage.getAdminByUsername(ADMIN_USERNAME); // In single admin mode
    res.json(admin);
  });

  // === ADMIN API ===
  app.get(api.admin.stats.path, requireAuth, async (req, res) => {
    const stats = await storage.getStats();
    res.json(stats);
  });

  // === BRANCHES API ===
  app.get(api.branches.list.path, async (req, res) => {
    const branches = await storage.getBranches();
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
  app.post(api.pyqs.create.path, requireAuth, upload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      // Construct file path to store in DB (relative path)
      const filePath = `/uploads/${req.file.filename}`;
      
      const input = {
        branchId: Number(req.body.branchId),
        semesterId: Number(req.body.semesterId),
        year: Number(req.body.year),
        subjectName: req.body.subjectName,
        filePath: filePath,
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
      // Try to delete file from disk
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
