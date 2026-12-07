import "dotenv/config";
import express, {
  type Request,
  type Response,
  type NextFunction,
} from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { PrismaClient } from "@prisma/client";

const app = express();
const db = new PrismaClient();
app.use(cors({ origin: process.env.CLIENT_ORIGIN ?? "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));
const secret = process.env.JWT_SECRET ?? "development-secret-change-me";
type AuthedRequest = Request & {
  user?: { id: string; email: string; weekStartsOn: string };
};
function auth(req: AuthedRequest, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, "");
  try {
    if (!token) throw new Error();
    const decoded = jwt.verify(token, secret) as { id: string };
    db.user
      .findUnique({ where: { id: decoded.id } })
      .then((user) => {
        if (!user) return res.status(401).json({ error: "Unauthorized" });
        req.user = user;
        next();
      })
      .catch(next);
  } catch {
    return res.status(401).json({ error: "Unauthorized" });
  }
}
const credentials = z.object({
  email: z.string().email().max(254),
  password: z.string().min(8).max(128),
});
const habitInput = z.object({
  title: z.string().trim().min(1).max(80),
  note: z.string().max(100).optional(),
  icon: z.string().max(8).optional(),
  color: z
    .string()
    .regex(/^#[\da-f]{6}$/i)
    .optional(),
  completionDates: z.array(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).optional(),
});
const taskInput = z.object({
  title: z.string().trim().min(1).max(80),
  time: z.string().max(5),
  tag: z.string().trim().min(1).max(24),
  done: z.boolean(),
});
const userView = (user: {
  id: string;
  email: string;
  weekStartsOn: string;
}) => ({ id: user.id, email: user.email, weekStartsOn: user.weekStartsOn });
function routeId(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}
function tokenFor(user: { id: string }) {
  return jwt.sign({ id: user.id }, secret, { expiresIn: "7d" });
}
app.post("/api/auth/register", async (req, res) => {
  const parsed = credentials.safeParse(req.body);
  if (!parsed.success)
    return res.status(400).json({ error: parsed.error.issues[0]?.message });
  try {
    const user = await db.user.create({
      data: {
        email: parsed.data.email.toLowerCase(),
        passwordHash: await bcrypt.hash(parsed.data.password, 12),
      },
    });
    res.status(201).json({ token: tokenFor(user), user: userView(user) });
  } catch {
    res
      .status(409)
      .json({ error: "An account with that email already exists" });
  }
});
app.post("/api/auth/login", async (req, res) => {
  const parsed = credentials.safeParse(req.body);
  if (!parsed.success)
    return res.status(400).json({ error: "Invalid email or password" });
  const user = await db.user.findUnique({
    where: { email: parsed.data.email.toLowerCase() },
  });
  if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash)))
    return res.status(401).json({ error: "Invalid email or password" });
  res.json({ token: tokenFor(user), user: userView(user) });
});
app.get("/api/auth/me", auth, (req: AuthedRequest, res) =>
  res.json(userView(req.user!)),
);
app.get("/api/habits", auth, async (req: AuthedRequest, res) =>
  res.json(
    (await db.habit.findMany({ where: { userId: req.user!.id } })).map((h) => ({
      ...h,
      completionDates: JSON.parse(h.completionDates),
    })),
  ),
);
app.post("/api/habits", auth, async (req: AuthedRequest, res) => {
  const p = habitInput.safeParse(req.body);
  if (!p.success)
    return res.status(400).json({ error: p.error.issues[0]?.message });
  const h = await db.habit.create({
    data: {
      ...p.data,
      userId: req.user!.id,
      completionDates: JSON.stringify(p.data.completionDates ?? []),
    },
  });
  res
    .status(201)
    .json({ ...h, completionDates: JSON.parse(h.completionDates) });
});
const updateHabit = async (req: AuthedRequest, res: Response) => {
  const p = habitInput.safeParse(req.body);
  if (!p.success)
    return res.status(400).json({ error: p.error.issues[0]?.message });
  const id = routeId(req.params.id);
  if (!id) return res.sendStatus(404);
  const updated = await db.habit.updateMany({
    where: { id, userId: req.user!.id },
    data: {
      ...p.data,
      completionDates: JSON.stringify(p.data.completionDates ?? []),
    },
  });
  if (!updated.count) return res.sendStatus(404);
  const h = await db.habit.findFirst({ where: { id, userId: req.user!.id } });
  if (!h) return res.sendStatus(404);
  res.json({ ...h, completionDates: JSON.parse(h.completionDates) });
};
app.put("/api/habits/:id", auth, updateHabit);
app.patch("/api/habits/:id", auth, updateHabit);
app.delete("/api/habits/:id", auth, async (req: AuthedRequest, res) => {
  const id = routeId(req.params.id);
  if (!id) return res.sendStatus(404);
  await db.habit.deleteMany({
    where: { id, userId: req.user!.id },
  });
  res.sendStatus(204);
});
app.get("/api/tasks", auth, async (req: AuthedRequest, res) =>
  res.json(await db.task.findMany({ where: { userId: req.user!.id } })),
);
app.post("/api/tasks", auth, async (req: AuthedRequest, res) => {
  const p = taskInput.safeParse(req.body);
  if (!p.success)
    return res.status(400).json({ error: p.error.issues[0]?.message });
  res
    .status(201)
    .json(await db.task.create({ data: { ...p.data, userId: req.user!.id } }));
});
const updateTask = async (req: AuthedRequest, res: Response) => {
  const p = taskInput.safeParse(req.body);
  if (!p.success)
    return res.status(400).json({ error: p.error.issues[0]?.message });
  const id = routeId(req.params.id);
  if (!id) return res.sendStatus(404);
  const updated = await db.task.updateMany({
    where: { id, userId: req.user!.id },
    data: p.data,
  });
  if (!updated.count) return res.sendStatus(404);
  const task = await db.task.findFirst({ where: { id, userId: req.user!.id } });
  if (!task) return res.sendStatus(404);
  res.json(task);
};
app.put("/api/tasks/:id", auth, updateTask);
app.patch("/api/tasks/:id", auth, updateTask);
app.delete("/api/tasks/:id", auth, async (req: AuthedRequest, res) => {
  const id = routeId(req.params.id);
  if (!id) return res.sendStatus(404);
  await db.task.deleteMany({
    where: { id, userId: req.user!.id },
  });
  res.sendStatus(204);
});
app.post("/api/sync/import", auth, async (req: AuthedRequest, res) => {
  const schema = z.object({
    habits: z.array(habitInput).max(500),
    tasks: z.array(taskInput).max(1000),
  });
  const p = schema.safeParse(req.body);
  if (!p.success)
    return res.status(400).json({ error: p.error.issues[0]?.message });
  await db.$transaction([
    db.habit.deleteMany({ where: { userId: req.user!.id } }),
    db.task.deleteMany({ where: { userId: req.user!.id } }),
    db.habit.createMany({
      data: p.data.habits.map((h) => ({
        ...h,
        userId: req.user!.id,
        completionDates: JSON.stringify(h.completionDates ?? []),
      })),
    }),
    db.task.createMany({
      data: p.data.tasks.map((t) => ({ ...t, userId: req.user!.id })),
    }),
  ]);
  res.json({ ok: true });
});
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});
app.listen(Number(process.env.PORT ?? 3001), () =>
  console.log("Rhythm API listening on port " + (process.env.PORT ?? 3001)),
);
