import { useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { CartProvider, useCart } from './context/CartContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import Chatbot from './components/Chatbot';
import Home from './pages/Home';
import Menu from './pages/Menu';
import Offers from './pages/Offers';
import About from './pages/About';
import Contact from './pages/Contact';
import Wishlist from './pages/Wishlist';

function AppShell() {
  const [chatOpen, setChatOpen] = useState(false);
  const { toastMessage } = useCart();

  return (
    <div className="flex min-h-screen flex-col bg-cream text-choco-dark">
      <Navbar onOpenChatbot={() => setChatOpen(true)} />

      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home onOpenChatbot={() => setChatOpen(true)} />} />
          <Route path="/menu" element={<Menu />} />
          <Route path="/offers" element={<Offers />} />
          <Route path="/about" element={<About onOpenChatbot={() => setChatOpen(true)} />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/wishlist" element={<Wishlist />} />
        </Routes>
      </main>

      <Footer />
      <CartDrawer />
      <Chatbot
        isOpen={chatOpen}
        onOpen={() => setChatOpen(true)}
        onClose={() => setChatOpen(false)}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-choco-dark px-5 py-2.5 text-sm font-semibold text-cream shadow-xl"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <CartProvider>
        <AppShell />
      </CartProvider>
    </BrowserRouter>
  );
}
