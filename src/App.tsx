import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { TournamentProvider } from '@/context/TournamentContext'
import { UiPreferencesProvider } from '@/context/UiPreferencesContext'
import { HomePage } from '@/pages/HomePage'
import { CupSetupPage } from '@/pages/CupSetupPage'
import { CupTeamsPage } from '@/pages/CupTeamsPage'
import { CupGroupsPage } from '@/pages/CupGroupsPage'
import { CupBracketPage } from '@/pages/CupBracketPage'
import { SwissSetupPage } from '@/pages/SwissSetupPage'
import { SwissTeamsPage } from '@/pages/SwissTeamsPage'
import { SwissStagePage } from '@/pages/SwissStagePage'

export default function App() {
  return (
    <UiPreferencesProvider>
      <TournamentProvider>
        <BrowserRouter>
          <div className="app-shell">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/tournaments/cup" element={<CupSetupPage />} />
              <Route path="/tournaments/cup/teams" element={<CupTeamsPage />} />
              <Route path="/tournaments/cup/groups" element={<CupGroupsPage />} />
              <Route path="/tournaments/cup/bracket" element={<CupBracketPage />} />
              <Route path="/tournaments/swiss" element={<SwissSetupPage />} />
              <Route path="/tournaments/swiss/teams" element={<SwissTeamsPage />} />
              <Route path="/tournaments/swiss/stage" element={<SwissStagePage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </BrowserRouter>
      </TournamentProvider>
    </UiPreferencesProvider>
  )
}
