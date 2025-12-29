import { z } from 'zod';
import { insertAdminSchema, insertUniversitySchema, insertBranchSchema, insertSemesterSchema, insertPyqSchema, branches, semesters, pyqs, admins, universities } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

export const api = {
  auth: {
    login: {
      method: 'POST' as const,
      path: '/api/auth/login',
      input: z.object({
        username: z.string(),
        password: z.string(),
      }),
      responses: {
        200: z.custom<typeof admins.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    },
    logout: {
      method: 'POST' as const,
      path: '/api/auth/logout',
      responses: {
        200: z.void(),
      },
    },
    me: {
      method: 'GET' as const,
      path: '/api/auth/me',
      responses: {
        200: z.custom<typeof admins.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    },
  },
  admin: {
    stats: {
      method: 'GET' as const,
      path: '/api/admin/stats',
      responses: {
        200: z.object({
          totalBranches: z.number(),
          totalPyqs: z.number(),
          totalUniversities: z.number(),
        }),
        401: errorSchemas.unauthorized,
      },
    }
  },
  universities: {
    list: {
      method: 'GET' as const,
      path: '/api/universities',
      responses: {
        200: z.array(z.custom<typeof universities.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/universities',
      input: insertUniversitySchema,
      responses: {
        201: z.custom<typeof universities.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/universities/:id',
      responses: {
        204: z.void(),
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      },
    },
  },
  branches: {
    list: {
      method: 'GET' as const,
      path: '/api/branches', // Query param ?universityId=...
      input: z.object({ universityId: z.coerce.number().optional() }).optional(),
      responses: {
        200: z.array(z.custom<typeof branches.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/branches',
      input: insertBranchSchema,
      responses: {
        201: z.custom<typeof branches.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/branches/:id',
      responses: {
        204: z.void(),
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      },
    },
  },
  semesters: {
    list: {
      method: 'GET' as const,
      path: '/api/semesters', // Query param ?branchId=...
      input: z.object({ branchId: z.coerce.number() }),
      responses: {
        200: z.array(z.custom<typeof semesters.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/semesters',
      input: insertSemesterSchema,
      responses: {
        201: z.custom<typeof semesters.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/semesters/:id',
      responses: {
        204: z.void(),
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      },
    },
  },
  pyqs: {
    list: {
      method: 'GET' as const,
      path: '/api/pyqs', // Query params: branchId, semesterId, year
      input: z.object({
        branchId: z.coerce.number().optional(),
        semesterId: z.coerce.number().optional(),
        year: z.coerce.number().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof pyqs.$inferSelect & { branch: typeof branches.$inferSelect, semester: typeof semesters.$inferSelect }>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/pyqs',
      input: z.any(), // Multipart form data
      responses: {
        201: z.custom<typeof pyqs.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/pyqs/:id',
      responses: {
        204: z.void(),
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
