import { db } from "../db/index.js";
import { playerStats, gameResults, PlayerStats, NewPlayerStats, NewGameResult } from "../db/schema.js";
import { eq, desc, sql } from "drizzle-orm";

export interface HabboUser {
  uniqueId: string;
  name: string;
  figureString: string;
  motto: string;
}

export interface GameEndData {
  gameId: string;
  players: HabboUser[];
  winnerTeamColor: string;
  gameDuration: number;
  totalPlayers: number;
}

export class PlayerStatsService {
  
  /**
   * Get or create player stats for a verified Habbo user
   */
  async getOrCreatePlayerStats(habboUser: HabboUser): Promise<PlayerStats> {
    const existing = await db
      .select()
      .from(playerStats)
      .where(eq(playerStats.habboUniqueId, habboUser.uniqueId))
      .limit(1);

    if (existing.length > 0) {
      // Update figureString in case it changed
      const updated = await db
        .update(playerStats)
        .set({ 
          figureString: habboUser.figureString,
          habboUsername: habboUser.name 
        })
        .where(eq(playerStats.habboUniqueId, habboUser.uniqueId))
        .returning();
      
      return updated[0];
    }

    // Create new player stats
    const newStats: NewPlayerStats = {
      habboUniqueId: habboUser.uniqueId,
      habboUsername: habboUser.name,
      figureString: habboUser.figureString,
    };

    const created = await db.insert(playerStats).values(newStats).returning();
    return created[0];
  }

  /**
   * Record game results and update player statistics
   */
  async recordGameResults(gameData: GameEndData, teamPlayers: Map<string, HabboUser[]>): Promise<void> {
    const pointsForWin = 100;
    const pointsForParticipation = 10;

    // Process each player's results
    for (const [teamColor, players] of Array.from(teamPlayers.entries())) {
      const isWinningTeam = teamColor === gameData.winnerTeamColor;
      
      for (const player of players) {
        const pointsEarned = isWinningTeam ? pointsForWin : pointsForParticipation;
        
        // Record game result
        const gameResult: NewGameResult = {
          gameId: gameData.gameId,
          habboUniqueId: player.uniqueId,
          habboUsername: player.name,
          isWinner: isWinningTeam,
          teamColor,
          pointsEarned,
          totalPlayers: gameData.totalPlayers,
          gameDuration: gameData.gameDuration,
        };

        await db.insert(gameResults).values(gameResult);

        // Update player stats
        await this.updatePlayerStats(player, isWinningTeam, pointsEarned);
      }
    }
  }

  /**
   * Update individual player statistics
   */
  private async updatePlayerStats(player: HabboUser, isWinner: boolean, pointsEarned: number): Promise<void> {
    const stats = await this.getOrCreatePlayerStats(player);
    
    const newGamesPlayed = stats.gamesPlayed + 1;
    const newGamesWon = stats.gamesWon + (isWinner ? 1 : 0);
    const newTotalPoints = stats.totalPoints + pointsEarned;
    
    // Update streak
    let newCurrentStreak = isWinner ? stats.currentStreak + 1 : 0;
    let newBestStreak = Math.max(stats.bestStreak, newCurrentStreak);

    await db
      .update(playerStats)
      .set({
        gamesPlayed: newGamesPlayed,
        gamesWon: newGamesWon,
        totalPoints: newTotalPoints,
        currentStreak: newCurrentStreak,
        bestStreak: newBestStreak,
        lastPlayedAt: new Date(),
      })
      .where(eq(playerStats.habboUniqueId, player.uniqueId));
  }

  /**
   * Get player statistics by Habbo unique ID
   */
  async getPlayerStats(habboUniqueId: string): Promise<PlayerStats | null> {
    const result = await db
      .select()
      .from(playerStats)
      .where(eq(playerStats.habboUniqueId, habboUniqueId))
      .limit(1);

    return result.length > 0 ? result[0] : null;
  }

  /**
   * Get global leaderboard (top players by points)
   */
  async getLeaderboard(limit: number = 10): Promise<(PlayerStats & { rank: number })[]> {
    const results = await db
      .select()
      .from(playerStats)
      .orderBy(desc(playerStats.totalPoints), desc(playerStats.gamesWon))
      .limit(limit);

    return results.map((player, index) => ({
      ...player,
      rank: index + 1
    }));
  }

  /**
   * Get player's rank in global leaderboard
   */
  async getPlayerRank(habboUniqueId: string): Promise<number> {
    const playerStatsData = await this.getPlayerStats(habboUniqueId);
    if (!playerStatsData) return 0;

    const betterPlayers = await db
      .select({ count: sql<number>`count(*)` })
      .from(playerStats)
      .where(
        sql`${playerStats.totalPoints} > ${playerStatsData.totalPoints} OR 
            (${playerStats.totalPoints} = ${playerStatsData.totalPoints} AND ${playerStats.gamesWon} > ${playerStatsData.gamesWon})`
      );

    return (betterPlayers[0]?.count || 0) + 1;
  }

  /**
   * Calculate win rate for a player
   */
  getWinRate(stats: PlayerStats): number {
    if (stats.gamesPlayed === 0) return 0;
    return Math.round((stats.gamesWon / stats.gamesPlayed) * 100);
  }
}

export const playerStatsService = new PlayerStatsService();