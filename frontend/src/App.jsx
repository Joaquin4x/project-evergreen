import './App.css'
import { useLocation} from 'react-router-dom'
import Navbar from './components/layout/Navbar'
import AnnouncementBar from './components/layout/AnnouncementBar'
import AppRoutes from './routes/AppRoutes'
import Footer from './components/layout/Footer'
import CartDrawer from './components/cart/CartDrawer'
import ScrollToTop from './components/layout/ScrollToTop'
function App() {

  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <>
      <ScrollToTop />
      {!isAdminRoute && <AnnouncementBar />}
      {!isAdminRoute && <Navbar />}
      
      <AppRoutes />
      
      {!isAdminRoute && <Footer />}
      {!isAdminRoute && <CartDrawer />}
    </>
  )
}

export default App
