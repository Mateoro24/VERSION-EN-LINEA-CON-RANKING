import { useLeaderboard, LeaderboardEntry } from "../hooks/usePlayerStats";
import { Card, CardContent, CardHeader, CardTitle } from "./UI/card";
import { Button } from "./UI/button";

interface LeaderboardProps {
  onClose: () => void;
}

export default function Leaderboard({ onClose }: LeaderboardProps) {
  const { leaderboard, loading, error } = useLeaderboard(20);

  return (
    <div 
      className="w-full h-full flex items-center justify-center p-4 relative overflow-hidden"
      style={{
        backgroundImage: `url('/assets/fondo mosaico.png')`,
        backgroundRepeat: 'repeat',
        imageRendering: 'pixelated'
      }}
    >
      <Card className="w-full max-w-4xl text-amber-900 shadow-2xl relative z-10 max-h-[90vh] overflow-hidden"
            style={{
              background: '#F4E4BC',
              border: '4px solid #8B4513',
              borderRadius: '0px',
              imageRendering: 'pixelated',
              boxShadow: '8px 8px 0px #654321'
            }}>
        <CardHeader className="text-center border-b-2 border-amber-800">
          <CardTitle className="text-2xl pixel-text font-bold text-amber-900 mb-2">
            🏆 TABLA DE CLASIFICACIÓN GLOBAL
          </CardTitle>
          <p className="text-sm pixel-text text-amber-700">
            Solo jugadores verificados de Habbo Origins (partidas online)
          </p>
        </CardHeader>
        
        <CardContent className="p-6 overflow-y-auto max-h-[60vh]">
          {loading && (
            <div className="text-center text-amber-700 text-lg pixel-text">
              Cargando clasificación...
            </div>
          )}
          
          {error && (
            <div className="text-center text-red-700 text-lg pixel-text">
              Error: {error}
            </div>
          )}
          
          {!loading && !error && leaderboard.length === 0 && (
            <div className="text-center text-amber-700 text-lg pixel-text">
              No hay estadísticas disponibles aún.
              ¡Sé el primero en jugar online!
            </div>
          )}
          
          {!loading && !error && leaderboard.length > 0 && (
            <div className="space-y-3">
              {leaderboard.map((player, index) => (
                <div 
                  key={player.id}
                  className={`flex items-center p-4 rounded border-2 ${
                    index === 0 ? 'bg-yellow-100 border-yellow-600' :
                    index === 1 ? 'bg-gray-100 border-gray-600' :
                    index === 2 ? 'bg-orange-100 border-orange-600' :
                    'bg-amber-50 border-amber-400'
                  }`}
                  style={{ imageRendering: 'pixelated' }}
                >
                  {/* Rank */}
                  <div className="flex-shrink-0 w-12 text-center">
                    <span className={`text-2xl pixel-text font-bold ${
                      index === 0 ? 'text-yellow-600' :
                      index === 1 ? 'text-gray-600' :
                      index === 2 ? 'text-orange-600' :
                      'text-amber-800'
                    }`}>
                      {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${player.rank}`}
                    </span>
                  </div>
                  
                  {/* Avatar */}
                  <div className="flex-shrink-0 mx-4">
                    <img
                      src={`https://www.habbo.com/habbo-imaging/avatarimage?figure=${player.figureString}&gender=M&direction=2&head_direction=2&action=gesture=nrm&headonly=1&size=m`}
                      alt={`Avatar de ${player.habboUsername}`}
                      className="border border-amber-600 rounded"
                      style={{
                        imageRendering: 'pixelated',
                        width: 'auto',
                        height: 'auto',
                        maxWidth: 'none',
                        maxHeight: 'none'
                      }}
                    />
                  </div>
                  
                  {/* Player info */}
                  <div className="flex-grow">
                    <h3 className="text-lg font-bold pixel-text text-amber-900">
                      {player.habboUsername}
                    </h3>
                    <div className="text-sm pixel-text text-amber-700 grid grid-cols-2 gap-2 mt-1">
                      <span>Puntos: {player.totalPoints}</span>
                      <span>Victorias: {player.gamesWon}</span>
                      <span>Partidas: {player.gamesPlayed}</span>
                      <span>% Victoria: {player.winRate}%</span>
                    </div>
                  </div>
                  
                  {/* Streak info */}
                  <div className="flex-shrink-0 text-right">
                    <div className="text-sm pixel-text text-amber-700">
                      <div>Racha: {player.currentStreak}</div>
                      <div>Mejor: {player.bestStreak}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
        
        <div className="p-4 border-t-2 border-amber-800 text-center">
          <Button
            onClick={onClose}
            className="text-white font-medium relative overflow-hidden pixel-text pixel-scale-150"
            style={{
              backgroundImage: `url('/assets/TABLA HORIZONTAL.png')`,
              backgroundSize: '100% 100%',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat',
              height: '48px',
              minHeight: '48px',
              border: '2px solid #654321',
              borderRadius: '0px',
              imageRendering: 'pixelated',
              fontWeight: 'bold',
              fontSize: '16px',
              textShadow: '1px 1px 0px #000000',
              boxShadow: 'none'
            }}
          >
            VOLVER AL MENÚ
          </Button>
        </div>
      </Card>
    </div>
  );
}