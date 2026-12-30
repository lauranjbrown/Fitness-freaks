
import { supabase, bcrypt } from "../lib/server.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { setupSecret, pins } = req.body || {};

    if (!process.env.SETUP_CODE) {
      return res.status(500).json({ error: "SETUP_CODE is not configured in Vercel." });
    }

    if (setupSecret !== process.env.SETUP_CODE) {
      return res.status(401).json({ error: "Incorrect setup code." });
    }

    const names = ["Lauran", "Alex", "Lisa", "Amy"];

    for (const name of names) {
      if (!/^\d{6,8}$/.test(String(pins?.[name] || ""))) {
        return res.status(400).json({
          error: `Please enter a 6–8 digit PIN for ${name}.`
        });
      }
    }

    const { data: players, error } = await supabase
      .from("players")
      .select("id, name, pin_hash")
      .in("name", names);

    if (error) throw error;

    if (!players || players.length !== names.length) {
      return res.status(400).json({
        error: "The four player records could not all be found."
      });
    }

    if (players.some(player => player.pin_hash)) {
      return res.status(403).json({
        error: "PINs have already been set up. Contact the administrator."
      });
    }

    for (const player of players) {
      const pinHash = await bcrypt.hash(String(pins[player.name]), 12);

      const { error: updateError } = await supabase
        .from("players")
        .update({ pin_hash: pinHash })
        .eq("id", player.id);

      if (updateError) throw updateError;
    }

    return res.status(200).json({
      message: "All four player PINs have been saved successfully!"
    });
  } catch (error) {
    console.error("Setup error:", error);
    return res.status(500).json({
      error: "PIN setup failed. Please check the server configuration."
    });
  }
}
