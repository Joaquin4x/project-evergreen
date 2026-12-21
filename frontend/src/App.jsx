import './App.css'
import { useLocation} from 'react-router-dom'
import Navbar from './components/layout/Navbar'
import AnnouncementBar from './components/layout/AnnouncementBar'
import AppRoutes from './routes/AppRoutes'
import Footer from './components/layout/Footer'
import CartDrawer from './components/cart/CartDrawer'
import ScrollToTop from './components/layout/ScrollToTop'
import usePageMeta from './hooks/usePageMeta'

// Título y descripción por página; el producto y las categorías del catálogo ponen los suyos.
const DEFAULT_META = [
  'Frutos secos, semillas y granola en Uruguay',
  'Frutos secos, semillas, granola y mixes con envío a todo Uruguay. Armá tu propio mix y pagá con Mercado Pago o transferencia.',
]
const PAGE_META = {
  '/armar-mix': ['Armá tu mix de frutos secos', 'Armá tu mix con tus frutos secos, semillas y extras favoritos, hasta 500 g. Envíos a todo Uruguay.'],
  '/nosotros': ['Nosotros', 'Conocé Natural Chill: frutos secos y alimentos naturales, simples y honestos, desde Uruguay.'],
  '/contacto': ['Contacto', 'Escribinos por WhatsApp, Instagram o email. Respondemos consultas sobre productos, pedidos y envíos.'],
  '/terminos': ['Términos y políticas', 'Envíos, pagos, cambios, devoluciones y privacidad en Natural Chill.'],
}
function App() {

  const location = useLocation();
  usePageMeta(...(PAGE_META[location.pathname] ?? DEFAULT_META), location.pathname);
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
