
import { supabase, getPlayer } from "../lib/server.js";

export default async function handler(req, res) {
  try {
    const player = await getPlayer(req);

    if (req.method === "GET") {
      const { data, error } = await supabase
        .from("activities")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      return res.status(200).json({ activities: data });
    }

    if (req.method === "POST") {
      const {
        activity_date,
        activity_type,
        activity_name,
        steps,
        duration_minutes,
        distance_metres,
        notes
      } = req.body || {};

      if (!activity_date || !activity_type) {
        return res.status(400).json({ error: "Activity date and type are required." });
      }

      const { data, error } = await supabase
        .from("activities")
        .insert({
          player_id: player.id,
          activity_date,
          activity_type,
          activity_name: activity_name || "",
          steps: Number(steps) || 0,
          duration_minutes: Number(duration_minutes) || 0,
          distance_metres: Number(distance_metres) || 0,
          notes: notes || ""
        })
        .select()
        .single();

      if (error) throw error;

      return res.status(201).json({ activity: data });
    }

    if (req.method === "DELETE") {
      const { id } = req.body || {};

      if (!id) {
        return res.status(400).json({ error: "Activity ID is required." });
      }

      const { error } = await supabase
        .from("activities")
        .delete()
        .eq("id", id)
        .eq("player_id", player.id);

      if (error) throw error;

      return res.status(200).json({ message: "Activity deleted." });
    }

    return res.status(405).json({ error: "Method not allowed." });

  } catch (error) {
    console.error("Activities error:", error);
    return res.status(500).json({ error: "Unable to process activities. Please try again." });
  }
}
