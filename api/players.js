
import { supabase, getPlayer } from "../lib/server.js";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    await getPlayer(req);

    const { data, error } = await supabase
      .from("players")
      .select("id, name");

    if (error) throw error;

    const players = {};
    for (const player of data) {
      players[player.name] = player.id;
    }

    return res.status(200).json({ players });
  } catch (error) {
    console.error("Players error:", error);
    return res.status(401).json({ error: "Unable to load players. Please log in again." });
  }
}
