import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { CupTournament, Team } from '@/types/tournament'
import {
  createCupTournament,
  createTeams,
  clampTeamCount,
  setMatchWinner,
} from '@/tournaments/cup/cupLogic'

interface TournamentContextValue {
  draftName: string
  draftTeamCount: number
  draftTeams: Team[] | null
  activeTournament: CupTournament | null
  setDraftName: (name: string) => void
  setDraftTeamCount: (count: number) => void
  generateDraftTeams: () => void
  updateDraftTeam: (teamId: string, patch: Partial<Pick<Team, 'name' | 'color'>>) => void
  startCupFromDraft: () => CupTournament | null
  pickWinner: (matchId: string, winnerId: string | null) => void
  resetAll: () => void
}

const TournamentContext = createContext<TournamentContextValue | null>(null)

export function TournamentProvider({ children }: { children: ReactNode }) {
  const [draftName, setDraftName] = useState('Championship Cup')
  const [draftTeamCount, setDraftTeamCountState] = useState(8)
  const [draftTeams, setDraftTeams] = useState<Team[] | null>(null)
  const [activeTournament, setActiveTournament] = useState<CupTournament | null>(null)

  const setDraftTeamCount = useCallback((count: number) => {
    setDraftTeamCountState(clampTeamCount(count))
  }, [])

  const generateDraftTeams = useCallback(() => {
    const count = clampTeamCount(draftTeamCount)
    setDraftTeamCountState(count)
    setDraftTeams(createTeams(count))
  }, [draftTeamCount])

  const updateDraftTeam = useCallback(
    (teamId: string, patch: Partial<Pick<Team, 'name' | 'color'>>) => {
      setDraftTeams((prev) =>
        prev
          ? prev.map((t) => (t.id === teamId ? { ...t, ...patch } : t))
          : prev,
      )
    },
    [],
  )

  const startCupFromDraft = useCallback(() => {
    if (!draftTeams || draftTeams.length < 2) return null
    const tournament = createCupTournament(draftName, draftTeams)
    setActiveTournament(tournament)
    return tournament
  }, [draftName, draftTeams])

  const pickWinner = useCallback((matchId: string, winnerId: string | null) => {
    setActiveTournament((prev) => {
      if (!prev) return prev
      return {
        ...prev,
        matches: setMatchWinner(prev.matches, matchId, winnerId),
      }
    })
  }, [])

  const resetAll = useCallback(() => {
    setDraftName('Championship Cup')
    setDraftTeamCount(8)
    setDraftTeams(null)
    setActiveTournament(null)
  }, [])

  const value = useMemo(
    () => ({
      draftName,
      draftTeamCount,
      draftTeams,
      activeTournament,
      setDraftName,
      setDraftTeamCount,
      generateDraftTeams,
      updateDraftTeam,
      startCupFromDraft,
      pickWinner,
      resetAll,
    }),
    [
      draftName,
      draftTeamCount,
      draftTeams,
      activeTournament,
      generateDraftTeams,
      updateDraftTeam,
      startCupFromDraft,
      pickWinner,
      resetAll,
    ],
  )

  return (
    <TournamentContext.Provider value={value}>{children}</TournamentContext.Provider>
  )
}

export function useTournament(): TournamentContextValue {
  const ctx = useContext(TournamentContext)
  if (!ctx) {
    throw new Error('useTournament must be used within TournamentProvider')
  }
  return ctx
}
