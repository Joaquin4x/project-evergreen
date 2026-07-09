import './App.css'
import Home from './pages/Home'
import Navbar from './components/layout/Navbar'
import AppRoutes from './routes/AppRoutes'
import Footer from './components/layout/Footer'
import CartDrawer from './components/cart/CartDrawer'
function App() {

  return (
    <>
      <Navbar/>
      <AppRoutes/>
      <Footer/>
      <CartDrawer/>
    </>
  )
}

export default App
