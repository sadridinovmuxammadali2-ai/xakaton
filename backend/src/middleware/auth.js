import jwt from "jsonwebtoken";
import { db } from "../db.js";

const JWT_SECRET = process.env.JWT_SECRET || "ziyo-dev-secret-change-me";

if (!process.env.JWT_SECRET && process.env.NODE_ENV === "production") {
  console.warn("[auth] JWT_SECRET o'rnatilmagan — productionda albatta o'rnating!");
}

export const signToken = (user) =>
  jwt.sign({ sub: user.id }, JWT_SECRET, { expiresIn: "7d" });

function resolveUser(req) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) return null;
  try {
    const payload = jwt.verify(header.slice(7), JWT_SECRET);
    return db().users.find((u) => u.id === payload.sub) || null;
  } catch {
    return null;
  }
}

export function optionalAuth(req, _res, next) {
  req.user = resolveUser(req);
  next();
}

export function requireAuth(req, res, next) {
  const user = resolveUser(req);
  if (!user) return res.status(401).json({ error: "Avval tizimga kiring" });
  req.user = user;
  next();
}
