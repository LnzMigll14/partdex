import { useEffect } from 'react';
import { Outlet, Route, Routes, useLocation } from 'react-router-dom';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import StatusStrip from './components/StatusStrip.jsx';
import LoadState from './components/LoadState.jsx';
import { useCatalog } from './lib/useCatalog.js';
import Home from './pages/Home.jsx';
import Search from './pages/Search.jsx';
import Part from './pages/Part.jsx';
import Deals from './pages/Deals.jsx';
import Shops from './pages/Shops.jsx';
import NotFound from './pages/NotFound.jsx';

/** Every page: header, the "checked at" strip, the page, the footer. */
function Layout() {
  const { catalog, error, retry } = useCatalog();
  const { pathname } = useLocation();

  // A new page starts at the top.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-10 focus:bg-plate focus:p-3"
      >
        Skip to content
      </a>
      <Header />
      <StatusStrip catalog={catalog} />
      <main id="main" className="flex-1">
        {catalog ? <Outlet context={catalog} /> : <LoadState error={error} retry={retry} />}
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="search" element={<Search />} />
        <Route path="part/:id" element={<Part />} />
        <Route path="deals" element={<Deals />} />
        <Route path="shops" element={<Shops />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
