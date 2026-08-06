import { useMemo, useRef, useState } from 'react'
import type { CupTournament } from '@/types/tournament'
import { roundLabel } from '@/tournaments/cup/cupLogic'
import { usePanZoom } from '@/hooks/usePanZoom'
import { MatchCard } from '@/components/bracket/MatchCard'
import { InfoTip } from '@/components/common/InfoTip'
import { exportNodeToPng } from '@/utils/exportPng'
import './BracketView.css'

interface BracketViewProps {
  tournament: CupTournament
  onPickWinner: (matchId: string, winnerId: string | null) => void
}

const MATCH_HEIGHT = 168
const ROUND_GAP = 100
const MATCH_WIDTH = 220

export function BracketView({ tournament, onPickWinner }: BracketViewProps) {
  const { containerRef, transform, zoomIn, zoomOut, resetView } = usePanZoom()
  const canvasRef = useRef<HTMLDivElement>(null)
  const [exporting, setExporting] = useState(false)

  const teamsById = useMemo(
    () => new Map(tournament.teams.map((t) => [t.id, t])),
    [tournament.teams],
  )

  const totalRounds = Math.log2(tournament.bracketSize)
  const rounds = useMemo(() => {
    const grouped: CupTournament['matches'][] = Array.from({ length: totalRounds }, () => [])
    for (const match of tournament.matches) {
      grouped[match.roundIndex]?.push(match)
    }
    return grouped.map((round) =>
      [...round].sort((a, b) => a.matchIndex - b.matchIndex),
    )
  }, [tournament.matches, totalRounds])

  const firstRoundCount = tournament.bracketSize / 2
  const contentHeight = firstRoundCount * MATCH_HEIGHT
  const contentWidth = totalRounds * MATCH_WIDTH + (totalRounds - 1) * ROUND_GAP + 80

  const onExportPng = async () => {
    if (!canvasRef.current || exporting) return
    setExporting(true)
    try {
      await exportNodeToPng(canvasRef.current, tournament.name || 'tournament-bracket')
    } catch (err) {
      console.error('Failed to export bracket', err)
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="bracket-shell">
      <div className="bracket-toolbar" data-no-pan>
        <div className="bracket-toolbar__hint">
          Drag to pan · Scroll to zoom · Click a team to crown the winner
          <InfoTip text="Click a team in a match to advance them. Click the winner again to clear and pick someone else. Drag empty space to pan; scroll to zoom toward the cursor." />
        </div>
        <div className="bracket-toolbar__actions">
          <button type="button" onClick={zoomOut} aria-label="Zoom out">
            −
          </button>
          <button type="button" onClick={resetView}>
            Reset
          </button>
          <button type="button" onClick={zoomIn} aria-label="Zoom in">
            +
          </button>
          <button
            type="button"
            className="bracket-toolbar__export"
            onClick={onExportPng}
            disabled={exporting}
          >
            {exporting ? 'Exporting…' : 'Export PNG'}
          </button>
        </div>
      </div>

      <div className="bracket-viewport" ref={containerRef}>
        <div
          className="bracket-canvas"
          ref={canvasRef}
          style={{
            width: contentWidth,
            height: contentHeight + 80,
            transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
          }}
        >
          <svg
            className="bracket-connectors"
            width={contentWidth}
            height={contentHeight + 80}
            aria-hidden
          >
            {rounds.slice(0, -1).map((round, r) =>
              round.map((match) => {
                const nextIndex = Math.floor(match.matchIndex / 2)
                const spacing = contentHeight / round.length
                const nextSpacing = contentHeight / (round.length / 2)
                const y1 = 40 + match.matchIndex * spacing + spacing / 2
                const y2 = 40 + nextIndex * nextSpacing + nextSpacing / 2
                const x1 = r * (MATCH_WIDTH + ROUND_GAP) + MATCH_WIDTH
                const x2 = (r + 1) * (MATCH_WIDTH + ROUND_GAP)
                const mid = (x1 + x2) / 2
                const active = Boolean(match.winnerId)
                return (
                  <path
                    key={`${match.id}-line`}
                    d={`M ${x1} ${y1} H ${mid} V ${y2} H ${x2}`}
                    className={`bracket-line${active ? ' is-active' : ''}`}
                  />
                )
              }),
            )}
          </svg>

          <div className="bracket-rounds">
            {rounds.map((round, r) => {
              const spacing = contentHeight / round.length
              return (
                <div
                  key={`round-${r}`}
                  className="bracket-round"
                  style={{ width: MATCH_WIDTH }}
                >
                  <h3 className="bracket-round__label">{roundLabel(r, totalRounds)}</h3>
                  <div className="bracket-round__matches" style={{ height: contentHeight }}>
                    {round.map((match) => (
                      <div
                        key={match.id}
                        className="bracket-round__match-wrap"
                        style={{
                          top: match.matchIndex * spacing + spacing / 2,
                          transform: 'translateY(-50%)',
                        }}
                      >
                        <MatchCard
                          match={match}
                          teamsById={teamsById}
                          onPickWinner={onPickWinner}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
