import './App.css'
import { useLocation } from 'react-router-dom'
import Home from './pages/Home'
import Navbar from './components/layout/Navbar'
import AppRoutes from './routes/AppRoutes'
import Footer from './components/layout/Footer'
import CartDrawer from './components/cart/CartDrawer'
function App() {

  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <>
      {!isAdminRoute && <Navbar />}
      
      <AppRoutes />
      {!isAdminRoute && <Footer />}
      {!isAdminRoute && <CartDrawer />}
    </>
  )
}

export default App
