import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { SectionRow, ThemePreset } from '@server-drive-ui/shared';
import { THEME_PRESET_IDS, THEME_PRESETS } from '@server-drive-ui/shared';
import { api } from '../../../lib/api';
import { ScreenRenderer } from '../../../sdui/ScreenRenderer';
import { useToast } from '../../components/Toast';

function PublishSpinner() {
  return (
    <span
      className="inline-block h-4 w-4 rounded-full border-2 border-black/20 border-t-black animate-spin"
      aria-hidden
    />
  );
}

function SortableSection({
  section,
  screenId,
  onToggle,
  onDelete,
}: {
  section: SectionRow;
  screenId: string;
  onToggle: (id: string, enabled: boolean) => void;
  onDelete: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: section.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-3 bg-spotify-gray rounded-lg p-3"
    >
      <button
        type="button"
        className="cursor-grab text-spotify-light hover:text-white px-1"
        {...attributes}
        {...listeners}
      >
        ⠿
      </button>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm truncate">{section.type}</p>
        <p className="text-xs text-spotify-light truncate">
          {section.enabled ? 'Habilitada' : 'Desabilitada'}
        </p>
      </div>
      <label className="flex items-center gap-1 text-xs">
        <input
          type="checkbox"
          checked={section.enabled}
          onChange={(e) => onToggle(section.id, e.target.checked)}
        />
        On
      </label>
      <Link
        to={`/admin/screens/${screenId}/sections/${section.id}`}
        className="text-spotify-green text-sm hover:underline"
      >
        Editar
      </Link>
      <button
        type="button"
        onClick={() => onDelete(section.id)}
        className="text-red-400 text-sm hover:underline"
      >
        ✕
      </button>
    </div>
  );
}

export function ScreenEditor() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [addType, setAddType] = useState('hero_banner');
  const [justPublished, setJustPublished] = useState(false);
  const [publishedVersion, setPublishedVersion] = useState<number | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const { data: screen, isLoading } = useQuery({
    queryKey: ['admin', 'screen', id],
    queryFn: () => api.getScreenDetail(id!),
    enabled: !!id,
  });

  const { data: preview, refetch: refetchPreview } = useQuery({
    queryKey: ['admin', 'preview', id],
    queryFn: () => api.previewScreen(id!),
    enabled: !!id,
    refetchInterval: 3000,
  });

  const { data: componentTypes } = useQuery({
    queryKey: ['admin', 'component-types'],
    queryFn: api.getComponentTypes,
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'screen', id] });
    queryClient.invalidateQueries({ queryKey: ['admin', 'preview', id] });
    refetchPreview();
  };

  const addSectionMutation = useMutation({
    mutationFn: () => api.addSection(id!, { type: addType }),
    onSuccess: invalidate,
  });

  const toggleMutation = useMutation({
    mutationFn: ({ sectionId, enabled }: { sectionId: string; enabled: boolean }) =>
      api.updateSection(sectionId, { enabled }),
    onSuccess: invalidate,
  });

  const deleteMutation = useMutation({
    mutationFn: (sectionId: string) => api.deleteSection(sectionId),
    onSuccess: invalidate,
  });

  const reorderMutation = useMutation({
    mutationFn: (orderedIds: string[]) => api.reorderSections(id!, orderedIds),
    onSuccess: invalidate,
  });

  const themeMutation = useMutation({
    mutationFn: (themePreset: ThemePreset) =>
      api.updateScreen(id!, { themePreset }),
    onSuccess: () => {
      invalidate();
      queryClient.invalidateQueries({ queryKey: ['screen', 'home'] });
      toast({
        type: 'success',
        message: 'Tema atualizado',
        description: 'A home já reflete o novo tema.',
      });
    },
    onError: (err) => {
      toast({
        type: 'error',
        message: 'Falha ao atualizar tema',
        description: (err as Error).message,
      });
    },
  });

  useEffect(() => {
    if (preview?.version) {
      setPublishedVersion(preview.version);
    }
  }, [preview?.version]);

  const publishMutation = useMutation({
    mutationFn: () => api.publishScreen(id!),
    onSuccess: (config) => {
      setPublishedVersion(config.version);
      setJustPublished(true);
      queryClient.invalidateQueries({ queryKey: ['screen', 'home'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'screens'] });
      invalidate();
      toast({
        type: 'success',
        message: 'Tela publicada com sucesso!',
        description: `Versão ${config.version} está no ar em /${config.slug}`,
      });
    },
    onError: (err) => {
      toast({
        type: 'error',
        message: 'Falha ao publicar',
        description: (err as Error).message,
      });
    },
  });

  useEffect(() => {
    if (!justPublished) return;
    const timer = setTimeout(() => setJustPublished(false), 2800);
    return () => clearTimeout(timer);
  }, [justPublished]);

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || !screen) return;
    if (active.id === over.id) return;

    const oldIndex = screen.sections.findIndex((s) => s.id === active.id);
    const newIndex = screen.sections.findIndex((s) => s.id === over.id);
    const reordered = arrayMove(screen.sections, oldIndex, newIndex);
    reorderMutation.mutate(reordered.map((s) => s.id));
  }

  if (isLoading || !screen) {
    return <p className="text-spotify-light">Carregando...</p>;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <Link to="/admin" className="text-spotify-light text-sm hover:text-white">
            ← Telas
          </Link>
          <h1 className="text-2xl font-bold mt-1">{screen.title}</h1>
          <p className="text-spotify-light text-sm">/{screen.slug}</p>
        </div>
        <div className="flex items-center gap-3">
          <span
            className={`text-xs font-medium px-3 py-1.5 rounded-full border transition-all duration-500 ${
              justPublished
                ? 'border-spotify-green/50 bg-spotify-green/20 text-spotify-green scale-105'
                : screen.status === 'published'
                  ? 'border-spotify-green/30 bg-spotify-green/10 text-spotify-green'
                  : 'border-yellow-500/30 bg-yellow-500/10 text-yellow-400'
            }`}
          >
            {justPublished
              ? `Publicado · v${publishedVersion ?? '…'}`
              : screen.status === 'published'
                ? `Publicado${publishedVersion ? ` · v${publishedVersion}` : ''}`
                : 'Rascunho'}
          </span>
          <button
            type="button"
            onClick={() => publishMutation.mutate()}
            disabled={publishMutation.isPending || justPublished}
            className={`relative flex items-center justify-center gap-2 min-w-[140px] font-semibold px-6 py-2.5 rounded-full text-sm transition-all duration-300 ease-out disabled:cursor-not-allowed ${
              justPublished
                ? 'bg-white text-spotify-green shadow-lg shadow-spotify-green/20 scale-105'
                : publishMutation.isPending
                  ? 'bg-spotify-green/80 text-black scale-95 animate-publish-pulse'
                  : 'bg-spotify-green text-black hover:scale-105 hover:shadow-lg hover:shadow-spotify-green/25 active:scale-95'
            }`}
          >
            {publishMutation.isPending ? (
              <>
                <PublishSpinner />
                <span>Publicando...</span>
              </>
            ) : justPublished ? (
              <>
                <span className="animate-check-pop text-base leading-none">✓</span>
                <span>Publicado!</span>
              </>
            ) : (
              <span>Publicar</span>
            )}
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <h2 className="font-semibold mb-3">Tema</h2>
            <div className="grid grid-cols-3 gap-2">
              {THEME_PRESET_IDS.map((presetId) => {
                const preset = THEME_PRESETS[presetId];
                const isActive = screen.themePreset === presetId;

                return (
                  <button
                    key={presetId}
                    type="button"
                    disabled={themeMutation.isPending}
                    onClick={() => themeMutation.mutate(presetId)}
                    className={`rounded-lg border p-3 text-left transition ${
                      isActive
                        ? 'border-spotify-green bg-spotify-green/10 ring-1 ring-spotify-green/40'
                        : 'border-white/10 bg-spotify-gray hover:border-white/20'
                    }`}
                  >
                    <span
                      className="block h-6 w-6 rounded-full mb-2"
                      style={{ backgroundColor: preset.primaryColor }}
                    />
                    <span className="block text-sm font-semibold">{preset.label}</span>
                    <span className="block text-xs text-spotify-light mt-0.5 truncate">
                      {preset.primaryColor}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="text-spotify-light text-xs mt-2">
              O preview abaixo reflete o tema selecionado. Publique para atualizar a home.
            </p>
          </div>

          <h2 className="font-semibold">Seções (draft)</h2>

          <div className="flex gap-2">
            <select
              value={addType}
              onChange={(e) => setAddType(e.target.value)}
              className="flex-1 bg-spotify-gray border border-white/10 rounded px-3 py-2 text-sm"
            >
              {componentTypes?.map((t) => (
                <option key={t.type} value={t.type}>
                  {t.label}
                </option>
              ))}
            </select>
            <button
              onClick={() => addSectionMutation.mutate()}
              disabled={addSectionMutation.isPending}
              className="bg-white text-black font-semibold px-4 py-2 rounded-full text-sm"
            >
              + Adicionar
            </button>
          </div>

          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={screen.sections.map((s) => s.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-2">
                {screen.sections.map((section) => (
                  <SortableSection
                    key={section.id}
                    section={section}
                    screenId={screen.id}
                    onToggle={(sectionId, enabled) =>
                      toggleMutation.mutate({ sectionId, enabled })
                    }
                    onDelete={(sectionId) => deleteMutation.mutate(sectionId)}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>

          {screen.sections.length === 0 && (
            <p className="text-spotify-light text-sm">
              Nenhuma seção. Adicione uma acima.
            </p>
          )}
        </div>

        <div>
          <h2 className="font-semibold mb-3">Preview (draft)</h2>
          <div
            className="rounded-lg p-4 border border-white/10 min-h-[400px] max-h-[70vh] overflow-y-auto"
            style={{
              backgroundColor: preview?.theme?.backgroundColor ?? '#121212',
            }}
          >
            {preview ? (
              <ScreenRenderer config={preview} />
            ) : (
              <p className="text-spotify-light text-sm">Sem preview</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
