import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type { CupTournament, SwissTournament, Team, Tournament } from '@/types/tournament'
import {
  createCupTournament,
  createTeams,
  clampTeamCount,
  setMatchWinner,
} from '@/tournaments/cup/cupLogic'
import {
  clampEvenTeamCount,
  createSwissTournament,
  setSwissMatchWinner,
} from '@/tournaments/swiss/swissLogic'

type DraftFormat = 'cup' | 'swiss'

interface TournamentContextValue {
  draftFormat: DraftFormat
  draftName: string
  draftTeamCount: number
  draftTeams: Team[] | null
  activeTournament: Tournament | null
  setDraftFormat: (format: DraftFormat) => void
  setDraftName: (name: string) => void
  setDraftTeamCount: (count: number) => void
  generateDraftTeams: () => void
  updateDraftTeam: (teamId: string, patch: Partial<Pick<Team, 'name' | 'color'>>) => void
  startCupFromDraft: () => CupTournament | null
  startSwissFromDraft: () => SwissTournament | null
  pickWinner: (matchId: string, winnerId: string | null) => void
  resetAll: () => void
}

const TournamentContext = createContext<TournamentContextValue | null>(null)

export function TournamentProvider({ children }: { children: ReactNode }) {
  const [draftFormat, setDraftFormatState] = useState<DraftFormat>('cup')
  const [draftName, setDraftName] = useState('Championship Cup')
  const [draftTeamCount, setDraftTeamCountState] = useState(8)
  const [draftTeams, setDraftTeams] = useState<Team[] | null>(null)
  const [activeTournament, setActiveTournament] = useState<Tournament | null>(null)
  const draftFormatRef = useRef(draftFormat)

  const setDraftFormat = useCallback((format: DraftFormat) => {
    if (draftFormatRef.current === format) return
    draftFormatRef.current = format
    setDraftFormatState(format)
    setDraftTeams(null)
    setActiveTournament(null)
    if (format === 'swiss') {
      setDraftName('Swiss Stage')
      setDraftTeamCountState(16)
    } else {
      setDraftName('Championship Cup')
      setDraftTeamCountState(8)
    }
  }, [])

  const setDraftTeamCount = useCallback((count: number) => {
    setDraftTeamCountState(
      draftFormatRef.current === 'swiss'
        ? clampEvenTeamCount(count)
        : clampTeamCount(count),
    )
  }, [])

  const generateDraftTeams = useCallback(() => {
    const count =
      draftFormatRef.current === 'swiss'
        ? clampEvenTeamCount(draftTeamCount)
        : clampTeamCount(draftTeamCount)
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

  const startSwissFromDraft = useCallback(() => {
    if (!draftTeams || draftTeams.length < 2 || draftTeams.length % 2 !== 0) return null
    const tournament = createSwissTournament(draftName, draftTeams)
    setActiveTournament(tournament)
    return tournament
  }, [draftName, draftTeams])

  const pickWinner = useCallback((matchId: string, winnerId: string | null) => {
    setActiveTournament((prev) => {
      if (!prev) return prev
      if (prev.type === 'swiss') {
        return setSwissMatchWinner(prev, matchId, winnerId)
      }
      return {
        ...prev,
        matches: setMatchWinner(prev.matches, matchId, winnerId),
      }
    })
  }, [])

  const resetAll = useCallback(() => {
    draftFormatRef.current = 'cup'
    setDraftFormatState('cup')
    setDraftName('Championship Cup')
    setDraftTeamCountState(8)
    setDraftTeams(null)
    setActiveTournament(null)
  }, [])

  const value = useMemo(
    () => ({
      draftFormat,
      draftName,
      draftTeamCount,
      draftTeams,
      activeTournament,
      setDraftFormat,
      setDraftName,
      setDraftTeamCount,
      generateDraftTeams,
      updateDraftTeam,
      startCupFromDraft,
      startSwissFromDraft,
      pickWinner,
      resetAll,
    }),
    [
      draftFormat,
      draftName,
      draftTeamCount,
      draftTeams,
      activeTournament,
      setDraftFormat,
      generateDraftTeams,
      updateDraftTeam,
      startCupFromDraft,
      startSwissFromDraft,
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
