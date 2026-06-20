import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HomePage } from './app/routes/HomePage';
import { DashboardLayout } from './app/routes/admin/DashboardLayout';
import { ScreenList } from './app/routes/admin/ScreenList';
import { ScreenEditor } from './app/routes/admin/ScreenEditor';
import { SectionEditor } from './app/routes/admin/SectionEditor';
import { ToastProvider } from './app/components/Toast';
import './styles.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1 },
  },
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/admin" element={<DashboardLayout />}>
              <Route index element={<ScreenList />} />
              <Route path="screens/:id" element={<ScreenEditor />} />
              <Route
                path="screens/:id/sections/:sectionId"
                element={<SectionEditor />}
              />
            </Route>
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </QueryClientProvider>
  </StrictMode>
);
