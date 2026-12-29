import { useState } from 'react'
import DashboardPage from './features/dashboard/DashboardPage.tsx'
import OnboardingPage from './features/onboarding/OnboardingPage.tsx'

function App() {
  const [showDashboard, setShowDashboard] = useState(false)

  function openDashboardPreview() {
    window.scrollTo({ top: 0, behavior: 'instant' })
    setShowDashboard(true)
  }

  return showDashboard ? <DashboardPage /> : <OnboardingPage onStart={openDashboardPreview} />
}

export default App
