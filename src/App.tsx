import { useEffect, useState } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { SearchModal } from './components/SearchModal';
import { AppStateProvider } from './lib/storage';
import { HomePage } from './pages/HomePage';
import { LessonPage } from './pages/LessonPage';

function AppShell() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const lessonMatch = location.pathname.match(/^\/lesson\/([^/]+)\//);
  const activeCategoryId = lessonMatch ? lessonMatch[1] : undefined;
  const isLessonRoute = Boolean(activeCategoryId);

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="min-h-screen bg-bg text-ink">
      <Navbar
        onOpenSearch={() => setSearchOpen(true)}
        showSidebarToggle={isLessonRoute}
        onToggleSidebar={() => setSidebarOpen((v) => !v)}
      />

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route
          path="/lesson/:categoryId/:slug"
          element={
            <LessonPage
              sidebarOpen={sidebarOpen}
              onCloseSidebar={() => setSidebarOpen(false)}
            />
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <SearchModal
        isOpen={searchOpen}
        activeCategoryId={activeCategoryId}
        onClose={() => setSearchOpen(false)}
      />
    </div>
  );
}

export function App() {
  return (
    <AppStateProvider>
      <HashRouter>
        <AppShell />
      </HashRouter>
    </AppStateProvider>
  );
}

export default App;
