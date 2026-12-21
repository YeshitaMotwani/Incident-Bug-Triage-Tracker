const { z } = require("zod");

const registerSchema = z.object({
  name: z.string({ error: "Name is required" }).trim().min(2).max(80),
  email: z.email({ error: "Valid email is required" }).trim().toLowerCase(),
  password: z
    .string({ error: "Password is required" })
    .min(6, { error: "Password must be at least 6 characters" })
    .max(100),
});

const loginSchema = z.object({
  email: z.email({ error: "Valid email is required" }).trim().toLowerCase(),
  password: z.string({ error: "Password is required" }).min(1, { error: "Password is required" }),
});

module.exports = { registerSchema, loginSchema };