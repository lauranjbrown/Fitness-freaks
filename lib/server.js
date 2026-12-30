
import { createClient } from "@supabase/supabase-js";
import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";

if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SECRET_KEY) {
  throw new Error("Missing Supabase environment variables");
}

export const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY,
  { auth: { persistSession: false, autoRefreshToken: false } }
);

export { bcrypt };

function jwtKey() {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured");
  }
  return new TextEncoder().encode(process.env.JWT_SECRET);
}

export async function createToken(player) {
  return new SignJWT({ name: player.name })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(player.id))
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(jwtKey());
}

export async function getPlayer(req) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ")
    ? header.slice(7)
    : "";

  if (!token) throw new Error("Please log in again.");

  let payload;
  try {
    ({ payload } = await jwtVerify(token, jwtKey()));
  } catch {
    throw new Error("Your session has expired. Please log in again.");
  }

  const { data, error } = await supabase
    .from("players")
    .select("id, name, avatar")
    .eq("id", payload.sub)
    .single();

  if (error || !data) throw new Error("Player not found.");

  return data;
}
