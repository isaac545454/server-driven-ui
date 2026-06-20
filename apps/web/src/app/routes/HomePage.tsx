import { useQuery } from '@tanstack/react-query';
import { AppShell } from '../components/AppShell';
import { ScreenRenderer } from '../../sdui/ScreenRenderer';
import { api } from '../../lib/api';

export function HomePage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['screen', 'home'],
    queryFn: () => api.getScreen('home'),
    staleTime: 0,
    refetchOnWindowFocus: true,
  });

  return (
    <AppShell theme={data?.theme}>
      {isLoading && (
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="animate-pulse text-theme-muted">Carregando...</div>
        </div>
      )}
      {error && (
        <div className="rounded-lg bg-red-900/30 border border-red-700 p-6 text-center">
          <p className="text-red-300 font-medium">Erro ao carregar a tela</p>
          <p className="text-theme-muted text-sm mt-2">
            {(error as Error).message}
          </p>
          <p className="text-theme-muted text-xs mt-4">
            Execute <code className="bg-black/30 px-2 py-1 rounded">nx run api:seed</code> se o banco estiver vazio.
          </p>
        </div>
      )}
      {data && <ScreenRenderer config={data} />}
    </AppShell>
  );
}
