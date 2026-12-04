import { LoginPage } from './components/pages/LoginPage/LoginPage'
import { RegisterPage } from './components/pages/RegisterPage/RegisterPage'

// Two pages only, so no router yet: Vite serves index.html for every path.
function App() {
  return window.location.pathname === '/registro' ? <RegisterPage /> : <LoginPage />
}

export default App
