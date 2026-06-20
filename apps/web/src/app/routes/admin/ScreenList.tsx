import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { slugify } from '@server-drive-ui/shared';
import { api } from '../../../lib/api';

export function ScreenList() {
  const queryClient = useQueryClient();
  const [showCreate, setShowCreate] = useState(false);
  const [slug, setSlug] = useState('');
  const [title, setTitle] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const { data: screens, isLoading, error } = useQuery({
    queryKey: ['admin', 'screens'],
    queryFn: api.listScreens,
  });

  const createMutation = useMutation({
    mutationFn: () => api.createScreen({ slug: slugify(slug), title: title.trim() }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'screens'] });
      setShowCreate(false);
      setSlug('');
      setTitle('');
      setSlugTouched(false);
      setCreateError(null);
    },
    onError: (err) => setCreateError((err as Error).message),
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Telas</h1>
        <button
          onClick={() => setShowCreate(!showCreate)}
          className="bg-spotify-green text-black font-semibold px-4 py-2 rounded-full text-sm hover:scale-105 transition"
        >
          + Nova Tela
        </button>
      </div>

      {showCreate && (
        <form
          className="bg-spotify-gray rounded-lg p-4 mb-6 space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate();
          }}
        >
          <div className="grid grid-cols-2 gap-3">
            <div>
              <input
                placeholder="Título"
                value={title}
                onChange={(e) => {
                  const next = e.target.value;
                  setTitle(next);
                  if (!slugTouched) setSlug(slugify(next));
                }}
                className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-sm"
                required
              />
            </div>
            <div>
              <input
                placeholder="slug (ex: minha-tela)"
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(e.target.value);
                }}
                onBlur={() => setSlug(slugify(slug))}
                className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-sm"
                required
              />
              <p className="text-xs text-spotify-light mt-1">
                Gerado automaticamente do título. Use só a-z, 0-9 e hífens.
              </p>
            </div>
          </div>
          {createError && (
            <p className="text-red-400 text-sm">{createError}</p>
          )}
          <button
            type="submit"
            disabled={createMutation.isPending}
            className="bg-white text-black font-semibold px-4 py-2 rounded-full text-sm"
          >
            Criar
          </button>
        </form>
      )}

      {isLoading && <p className="text-spotify-light">Carregando...</p>}
      {error && (
        <p className="text-red-400">{(error as Error).message}</p>
      )}

      <div className="grid gap-3">
        {screens?.map((screen) => (
          <Link
            key={screen.id}
            to={`/admin/screens/${screen.id}`}
            className="flex items-center justify-between bg-spotify-gray hover:bg-spotify-gray/80 rounded-lg p-4 transition"
          >
            <div>
              <p className="font-semibold">{screen.title}</p>
              <p className="text-spotify-light text-sm">/{screen.slug}</p>
            </div>
            <span
              className={`text-xs font-medium px-2 py-1 rounded-full ${
                screen.status === 'published'
                  ? 'bg-spotify-green/20 text-spotify-green'
                  : 'bg-yellow-500/20 text-yellow-400'
              }`}
            >
              {screen.status}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
