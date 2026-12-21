const dotenv = require("dotenv");
const mongoose = require("mongoose");
const Incident = require("./models/Incident");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
dotenv.config();

const now = Date.now();
const hoursAgo = (h) => new Date(now - h * 60 * 60 * 1000);

const sampleIncidents = [
  {
    title: "JWT refresh tokens expiring prematurely under peak load",
    description:
      "Users on EU-West are being logged out every ~8 minutes after the v2.4.1 deploy. Redis clock skew suspected on replica nodes.",
    service: "auth-api",
    severity: "critical",
    status: "investigating",
    assignee: "Yeshita",
    notes: [
      {
        author: "Yeshita",
        body: "Confirmed 5x spike in 401 responses starting at 14:12 UTC. Checking Redis TTL drift across pods.",
        createdAt: hoursAgo(2),
      },
      {
        author: "Rohan",
        body: "Rolled back auth-worker-3 as a mitigation; error rate dropped by 40%.",
        createdAt: hoursAgo(1),
      },
    ],
    createdAt: hoursAgo(3),
    updatedAt: hoursAgo(1),
  },
  {
    title: "Webhook signature verification failing for Razorpay retries",
    description:
      "Retried payment.captured webhooks return 400 Invalid Signature because express.json() alters the raw request body before HMAC verification.",
    service: "payments",
    severity: "critical",
    status: "open",
    assignee: "Ananya",
    notes: [
      {
        author: "Ananya",
        body: "Captured raw body buffer issue in middleware order. Patch branch ready for review.",
        createdAt: hoursAgo(1),
      },
    ],
    createdAt: hoursAgo(2),
    updatedAt: hoursAgo(1),
  },
  {
    title: "Slow invoice PDF generation stalling billing queue",
    description:
      "Average job duration jumped from 1.2s to 19s when rendering multi-page GST invoices, causing backlog warnings.",
    service: "billing-worker",
    severity: "high",
    status: "investigating",
    assignee: "Karthik",
    notes: [
      {
        author: "Karthik",
        body: "Profiled Chromium headless instance; font fallback loading is adding ~14s per job.",
        createdAt: hoursAgo(4),
      },
    ],
    createdAt: hoursAgo(6),
    updatedAt: hoursAgo(4),
  },
  {
    title: "Intermittent 502 errors on autocomplete endpoint",
    description:
      "Search service returns 502 during index compaction windows every 6 hours. Clients see blank dropdown suggestions.",
    service: "search-api",
    severity: "medium",
    status: "open",
    assignee: "Yeshita",
    notes: [],
    createdAt: hoursAgo(8),
    updatedAt: hoursAgo(8),
  },
  {
    title: "Duplicate OTP SMS triggered on slow 3G retries",
    description:
      "Mobile clients retry POST /otp/send after a 3s timeout, dispatching 2–3 SMS messages per login attempt.",
    service: "auth-api",
    severity: "medium",
    status: "open",
    assignee: "Priya",
    notes: [],
    createdAt: hoursAgo(12),
    updatedAt: hoursAgo(12),
  },
  {
    title: "Stale cache headers served for updated static assets",
    description:
      "CDN edge nodes continued serving old app.css bundles for 4 hours after release due to missing content-hash invalidation.",
    service: "cdn-edge",
    severity: "high",
    status: "resolved",
    assignee: "Rohan",
    resolvedAt: hoursAgo(5),
    notes: [
      {
        author: "Rohan",
        body: "Triggered manual purge and enabled automatic cache invalidation in the CI deploy step.",
        createdAt: hoursAgo(5),
      },
    ],
    createdAt: hoursAgo(18),
    updatedAt: hoursAgo(5),
  },
  {
    title: "Webhook retry backoff capping too early",
    description:
      "Exponential backoff maxes out at 30s instead of 15m, hammering downstream merchant endpoints during outages.",
    service: "payments",
    severity: "low",
    status: "resolved",
    assignee: "Ananya",
    resolvedAt: hoursAgo(10),
    notes: [
      {
        author: "Ananya",
        body: "Updated maxDelayMs to 900000 and verified with unit tests.",
        createdAt: hoursAgo(10),
      },
    ],
    createdAt: hoursAgo(26),
    updatedAt: hoursAgo(10),
  },
  {
    title: "Typo in CSV header for monthly tax summary export",
    description:
      "Finance export labels 'Total Amount' as 'Total Amnt' in downloaded reports.",
    service: "billing-worker",
    severity: "low",
    status: "resolved",
    assignee: "Karthik",
    resolvedAt: hoursAgo(20),
    notes: [],
    createdAt: hoursAgo(30),
    updatedAt: hoursAgo(20),
  },
];

async function seed() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is missing in server/.env");
  }

  await mongoose.connect(process.env.MONGO_URI);
  const demoEmail = "demo@pulsetriage.dev";
  const demoPassword = "Password123!";
  const existingDemo = await User.findOne({ email: demoEmail });
  if (!existingDemo) {
    const passwordHash = await bcrypt.hash(demoPassword, 10);
    await User.create({
      name: "Demo Engineer",
      email: demoEmail,
      passwordHash,
    });
    console.log(`Seeded demo user: ${demoEmail} / ${demoPassword}`);
  }
  await Incident.deleteMany({});
  await Incident.insertMany(sampleIncidents, { timestamps: false });

  console.log(`Seeded ${sampleIncidents.length} incidents successfully.`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
