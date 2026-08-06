import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { CupFormat, CupTournament, Team } from '@/types/tournament'
import {
  createCupTournament,
  createTeams,
  clampTeamCount,
  setMatchWinner,
} from '@/tournaments/cup/cupLogic'
import {
  advanceToKnockout,
  assignDefaultPots,
  createGroupStageTournament,
  isGroupStageTeamCount,
  setGroupMatchWinner,
} from '@/tournaments/cup/groupLogic'

interface TournamentContextValue {
  draftName: string
  draftTeamCount: number
  draftFormat: CupFormat
  draftTeams: Team[] | null
  activeTournament: CupTournament | null
  setDraftName: (name: string) => void
  setDraftTeamCount: (count: number) => void
  setDraftFormat: (format: CupFormat) => void
  generateDraftTeams: () => void
  updateDraftTeam: (
    teamId: string,
    patch: Partial<Pick<Team, 'name' | 'color' | 'pot'>>,
  ) => void
  startCupFromDraft: () => CupTournament | null
  pickWinner: (matchId: string, winnerId: string | null) => void
  pickGroupWinner: (matchId: string, winnerId: string | null) => void
  startKnockoutFromGroups: () => CupTournament | null
  resetAll: () => void
}

const TournamentContext = createContext<TournamentContextValue | null>(null)

export function TournamentProvider({ children }: { children: ReactNode }) {
  const [draftName, setDraftName] = useState('Championship Cup')
  const [draftTeamCount, setDraftTeamCountState] = useState(8)
  const [draftFormat, setDraftFormatState] = useState<CupFormat>('knockout')
  const [draftTeams, setDraftTeams] = useState<Team[] | null>(null)
  const [activeTournament, setActiveTournament] = useState<CupTournament | null>(null)

  const setDraftTeamCount = useCallback((count: number) => {
    const clamped = clampTeamCount(count)
    setDraftTeamCountState(clamped)
    setDraftFormatState((prev) =>
      prev === 'groups' && !isGroupStageTeamCount(clamped) ? 'knockout' : prev,
    )
  }, [])

  const setDraftFormat = useCallback((format: CupFormat) => {
    setDraftFormatState(format)
    if (format === 'groups') {
      setDraftTeamCountState((prev) =>
        isGroupStageTeamCount(prev) ? prev : 16,
      )
    }
  }, [])

  const generateDraftTeams = useCallback(() => {
    const count = clampTeamCount(draftTeamCount)
    setDraftTeamCountState(count)
    const teams = createTeams(count)
    setDraftTeams(
      draftFormat === 'groups' ? assignDefaultPots(teams) : teams,
    )
  }, [draftTeamCount, draftFormat])

  const updateDraftTeam = useCallback(
    (teamId: string, patch: Partial<Pick<Team, 'name' | 'color' | 'pot'>>) => {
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
    try {
      const tournament =
        draftFormat === 'groups'
          ? createGroupStageTournament(draftName, draftTeams)
          : createCupTournament(draftName, draftTeams)
      setActiveTournament(tournament)
      return tournament
    } catch {
      return null
    }
  }, [draftName, draftTeams, draftFormat])

  const pickWinner = useCallback((matchId: string, winnerId: string | null) => {
    setActiveTournament((prev) => {
      if (!prev) return prev
      return {
        ...prev,
        matches: setMatchWinner(prev.matches, matchId, winnerId),
      }
    })
  }, [])

  const pickGroupWinner = useCallback(
    (matchId: string, winnerId: string | null) => {
      setActiveTournament((prev) => {
        if (!prev?.groups) return prev
        return {
          ...prev,
          groups: setGroupMatchWinner(prev.groups, matchId, winnerId),
        }
      })
    },
    [],
  )

  const startKnockoutFromGroups = useCallback(() => {
    if (!activeTournament?.groups) return null
    try {
      const next = advanceToKnockout(activeTournament)
      setActiveTournament(next)
      return next
    } catch {
      return null
    }
  }, [activeTournament])

  const resetAll = useCallback(() => {
    setDraftName('Championship Cup')
    setDraftTeamCount(8)
    setDraftFormatState('knockout')
    setDraftTeams(null)
    setActiveTournament(null)
  }, [])

  const value = useMemo(
    () => ({
      draftName,
      draftTeamCount,
      draftFormat,
      draftTeams,
      activeTournament,
      setDraftName,
      setDraftTeamCount,
      setDraftFormat,
      generateDraftTeams,
      updateDraftTeam,
      startCupFromDraft,
      pickWinner,
      pickGroupWinner,
      startKnockoutFromGroups,
      resetAll,
    }),
    [
      draftName,
      draftTeamCount,
      draftFormat,
      draftTeams,
      activeTournament,
      setDraftTeamCount,
      setDraftFormat,
      generateDraftTeams,
      updateDraftTeam,
      startCupFromDraft,
      pickWinner,
      pickGroupWinner,
      startKnockoutFromGroups,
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
