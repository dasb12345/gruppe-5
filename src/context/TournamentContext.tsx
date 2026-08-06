import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type {
  CupFormat,
  CupTournament,
  SwissTournament,
  Team,
  Tournament,
} from '@/types/tournament'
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
import {
  clampEvenTeamCount,
  createSwissTournament,
  setSwissMatchWinner,
} from '@/tournaments/swiss/swissLogic'

type DraftFormat = 'cup' | 'swiss'

interface TournamentContextValue {
  draftFormat: DraftFormat
  draftCupFormat: CupFormat
  draftName: string
  draftTeamCount: number
  draftTeams: Team[] | null
  activeTournament: Tournament | null
  setDraftFormat: (format: DraftFormat) => void
  setDraftCupFormat: (format: CupFormat) => void
  setDraftName: (name: string) => void
  setDraftTeamCount: (count: number) => void
  generateDraftTeams: () => void
  updateDraftTeam: (
    teamId: string,
    patch: Partial<Pick<Team, 'name' | 'color' | 'pot'>>,
  ) => void
  startCupFromDraft: () => CupTournament | null
  startSwissFromDraft: () => SwissTournament | null
  pickWinner: (matchId: string, winnerId: string | null) => void
  pickGroupWinner: (matchId: string, winnerId: string | null) => void
  startKnockoutFromGroups: () => CupTournament | null
  resetAll: () => void
}

const TournamentContext = createContext<TournamentContextValue | null>(null)

export function TournamentProvider({ children }: { children: ReactNode }) {
  const [draftFormat, setDraftFormatState] = useState<DraftFormat>('cup')
  const [draftCupFormat, setDraftCupFormatState] = useState<CupFormat>('knockout')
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
      setDraftCupFormatState('knockout')
    } else {
      setDraftName('Championship Cup')
      setDraftTeamCountState(8)
    }
  }, [])

  const setDraftCupFormat = useCallback((format: CupFormat) => {
    setDraftCupFormatState(format)
    if (format === 'groups') {
      setDraftTeamCountState((prev) =>
        isGroupStageTeamCount(prev) ? prev : 16,
      )
    }
  }, [])

  const setDraftTeamCount = useCallback((count: number) => {
    if (draftFormatRef.current === 'swiss') {
      setDraftTeamCountState(clampEvenTeamCount(count))
      return
    }
    const clamped = clampTeamCount(count)
    setDraftTeamCountState(clamped)
    setDraftCupFormatState((prev) =>
      prev === 'groups' && !isGroupStageTeamCount(clamped) ? 'knockout' : prev,
    )
  }, [])

  const generateDraftTeams = useCallback(() => {
    const count =
      draftFormatRef.current === 'swiss'
        ? clampEvenTeamCount(draftTeamCount)
        : clampTeamCount(draftTeamCount)
    setDraftTeamCountState(count)
    const teams = createTeams(count)
    setDraftTeams(
      draftCupFormat === 'groups' ? assignDefaultPots(teams) : teams,
    )
  }, [draftTeamCount, draftCupFormat])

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
        draftCupFormat === 'groups'
          ? createGroupStageTournament(draftName, draftTeams)
          : createCupTournament(draftName, draftTeams)
      setActiveTournament(tournament)
      return tournament
    } catch {
      return null
    }
  }, [draftName, draftTeams, draftCupFormat])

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

  const pickGroupWinner = useCallback(
    (matchId: string, winnerId: string | null) => {
      setActiveTournament((prev) => {
        if (!prev || prev.type !== 'cup' || !prev.groups) return prev
        return {
          ...prev,
          groups: setGroupMatchWinner(prev.groups, matchId, winnerId),
        }
      })
    },
    [],
  )

  const startKnockoutFromGroups = useCallback(() => {
    if (!activeTournament || activeTournament.type !== 'cup' || !activeTournament.groups) {
      return null
    }
    try {
      const next = advanceToKnockout(activeTournament)
      setActiveTournament(next)
      return next
    } catch {
      return null
    }
  }, [activeTournament])

  const resetAll = useCallback(() => {
    draftFormatRef.current = 'cup'
    setDraftFormatState('cup')
    setDraftCupFormatState('knockout')
    setDraftName('Championship Cup')
    setDraftTeamCountState(8)
    setDraftTeams(null)
    setActiveTournament(null)
  }, [])

  const value = useMemo(
    () => ({
      draftFormat,
      draftCupFormat,
      draftName,
      draftTeamCount,
      draftTeams,
      activeTournament,
      setDraftFormat,
      setDraftCupFormat,
      setDraftName,
      setDraftTeamCount,
      generateDraftTeams,
      updateDraftTeam,
      startCupFromDraft,
      startSwissFromDraft,
      pickWinner,
      pickGroupWinner,
      startKnockoutFromGroups,
      resetAll,
    }),
    [
      draftFormat,
      draftCupFormat,
      draftName,
      draftTeamCount,
      draftTeams,
      activeTournament,
      setDraftFormat,
      setDraftCupFormat,
      setDraftTeamCount,
      generateDraftTeams,
      updateDraftTeam,
      startCupFromDraft,
      startSwissFromDraft,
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
