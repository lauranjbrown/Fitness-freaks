
import { supabase, bcrypt, createToken } from "../lib/server.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { name, pin } = req.body || {};

    if (!name || !/^\d{6,8}$/.test(String(pin || ""))) {
      return res.status(400).json({ error: "Please enter a valid player name and PIN." });
    }

    const { data: player, error } = await supabase
      .from("players")
      .select("id, name, avatar, pin_hash")
      .eq("name", name)
      .single();

    if (error || !player || !player.pin_hash) {
      return res.status(401).json({ error: "Incorrect name or PIN." });
    }

    const valid = await bcrypt.compare(String(pin), player.pin_hash);

    if (!valid) {
      return res.status(401).json({ error: "Incorrect name or PIN." });
    }

    const token = await createToken(player);

    return res.status(200).json({
      token,
      player: {
        id: player.id,
        name: player.name,
        avatar: player.avatar
      }
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ error: "Login failed. Please try again." });
  }
}
