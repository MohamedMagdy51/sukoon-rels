import { useEffect, useRef, useState } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { SearchModal } from './components/SearchModal';
import { catalog } from './lib/content';
import { AppStateProvider } from './lib/storage';
import { HomePage } from './pages/HomePage';
import { LessonPage } from './pages/LessonPage';
import { SubjectPage } from './pages/SubjectPage';

function AppShell() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const searchTriggerRef = useRef<HTMLButtonElement>(null);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const location = useLocation();

  const lessonMatch = location.pathname.match(/^\/lesson\/([^/]+)\//);
  const subjectMatch = location.pathname.match(/^\/subject\/([^/]+)/);
  const rawCategoryId = (lessonMatch?.[1] ?? subjectMatch?.[1])?.toLowerCase();

  // Only scope search/UI to a real, discovered category (never invent fake scopes on 404 URLs)
  const activeCategoryId = catalog.categories.some((c) => c.meta.id === rawCategoryId)
    ? rawCategoryId
    : undefined;
  const isLessonRoute = Boolean(lessonMatch && activeCategoryId);
  const isIsolatedView = Boolean(activeCategoryId);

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
      <a href="#main-content" className="ui-skip-link">
        تخطي إلى المحتوى الرئيسي
      </a>

      <Navbar
        searchTriggerRef={searchTriggerRef}
        menuTriggerRef={menuTriggerRef}
        onOpenSearch={() => setSearchOpen(true)}
        showSidebarToggle={isLessonRoute}
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((v) => !v)}
        isIsolatedView={isIsolatedView}
      />

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/subject/:categoryId" element={<SubjectPage />} />
        <Route
          path="/lesson/:categoryId/:slug"
          element={
            <LessonPage
              sidebarOpen={sidebarOpen}
              onCloseSidebar={() => setSidebarOpen(false)}
              menuTriggerRef={menuTriggerRef}
            />
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <SearchModal
        isOpen={searchOpen}
        activeCategoryId={activeCategoryId}
        returnFocusRef={searchTriggerRef}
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
