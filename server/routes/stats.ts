import { Router } from "express";
import { playerStatsService } from "../services/playerStatsService.js";

const router = Router();

// Get player statistics
router.get("/player/:habboUniqueId", async (req, res) => {
  try {
    const { habboUniqueId } = req.params;
    
    const stats = await playerStatsService.getPlayerStats(habboUniqueId);
    if (!stats) {
      return res.status(404).json({ error: "Player stats not found" });
    }

    const rank = await playerStatsService.getPlayerRank(habboUniqueId);
    const winRate = playerStatsService.getWinRate(stats);

    res.json({
      ...stats,
      rank,
      winRate
    });
  } catch (error) {
    console.error("Error fetching player stats:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get global leaderboard
router.get("/leaderboard", async (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 10;
    const leaderboard = await playerStatsService.getLeaderboard(limit);
    
    const leaderboardWithWinRate = leaderboard.map(player => ({
      ...player,
      winRate: playerStatsService.getWinRate(player)
    }));

    res.json(leaderboardWithWinRate);
  } catch (error) {
    console.error("Error fetching leaderboard:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;