import { FeedPage } from './components/pages/FeedPage/FeedPage'
import { LoginPage } from './components/pages/LoginPage/LoginPage'
import { RegisterPage } from './components/pages/RegisterPage/RegisterPage'

// Three pages, so no router yet: Vite serves index.html for every path.
function App() {
  if (window.location.pathname === '/registro') return <RegisterPage />
  if (window.location.pathname === '/login') return <LoginPage />
  return <FeedPage />
}

export default App
