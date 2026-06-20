import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { ComponentFieldDefinition, SectionRow } from '@server-drive-ui/shared';
import { api } from '../../../lib/api';

function FieldInput({
  field,
  value,
  onChange,
}: {
  field: ComponentFieldDefinition;
  value: unknown;
  onChange: (val: unknown) => void;
}) {
  if (field.type === 'boolean') {
    return (
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={Boolean(value)}
          onChange={(e) => onChange(e.target.checked)}
        />
        {field.label}
      </label>
    );
  }

  if (field.type === 'select' && field.options) {
    return (
      <select
        value={String(value ?? '')}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-sm"
      >
        {field.options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    );
  }

  if (field.type === 'cta') {
    const cta = (value as { label?: string; href?: string }) ?? {};
    return (
      <div className="grid grid-cols-2 gap-2">
        <input
          placeholder="Label"
          value={cta.label ?? ''}
          onChange={(e) => onChange({ ...cta, label: e.target.value })}
          className="bg-black/40 border border-white/10 rounded px-3 py-2 text-sm"
        />
        <input
          placeholder="Href"
          value={cta.href ?? ''}
          onChange={(e) => onChange({ ...cta, href: e.target.value })}
          className="bg-black/40 border border-white/10 rounded px-3 py-2 text-sm"
        />
      </div>
    );
  }

  if (field.type === 'array' && field.arrayItemFields) {
    const items = (value as Record<string, unknown>[]) ?? [];
    return (
      <div className="space-y-3">
        {items.map((item, idx) => (
          <div key={idx} className="bg-black/30 rounded p-3 space-y-2">
            {field.arrayItemFields!.map((sub) => (
              <div key={sub.key}>
                <label className="text-xs text-spotify-light">{sub.label}</label>
                <input
                  value={String(item[sub.key] ?? '')}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...next[idx], [sub.key]: e.target.value };
                    onChange(next);
                  }}
                  className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-sm mt-1"
                />
                {sub.type === 'url' && item[sub.key] && (
                  <img
                    src={String(item[sub.key])}
                    alt=""
                    className="w-12 h-12 rounded mt-1 object-cover"
                  />
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={() => onChange(items.filter((_, i) => i !== idx))}
              className="text-red-400 text-xs"
            >
              Remover
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => {
            const empty: Record<string, string> = { id: crypto.randomUUID() };
            field.arrayItemFields!.forEach((f) => {
              if (f.key !== 'id') empty[f.key] = '';
            });
            onChange([...items, empty]);
          }}
          className="text-spotify-green text-sm"
        >
          + Adicionar item
        </button>
      </div>
    );
  }

  return (
    <div>
      <input
        type={field.type === 'number' ? 'number' : 'text'}
        value={String(value ?? '')}
        onChange={(e) =>
          onChange(field.type === 'number' ? Number(e.target.value) : e.target.value)
        }
        className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-sm"
      />
      {field.type === 'url' && value && (
        <img
          src={String(value)}
          alt=""
          className="w-16 h-16 rounded mt-2 object-cover"
        />
      )}
    </div>
  );
}

export function SectionEditor() {
  const { id: screenId, sectionId } = useParams<{ id: string; sectionId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [props, setProps] = useState<Record<string, unknown>>({});
  const [enabled, setEnabled] = useState(true);

  const { data: screen } = useQuery({
    queryKey: ['admin', 'screen', screenId],
    queryFn: () => api.getScreenDetail(screenId!),
    enabled: !!screenId,
  });

  const { data: componentTypes } = useQuery({
    queryKey: ['admin', 'component-types'],
    queryFn: api.getComponentTypes,
  });

  const section = screen?.sections.find((s) => s.id === sectionId) as
    | SectionRow
    | undefined;

  const typeDef = componentTypes?.find((t) => t.type === section?.type);

  useEffect(() => {
    if (section) {
      setProps(section.props as Record<string, unknown>);
      setEnabled(section.enabled);
    }
  }, [section]);

  const saveMutation = useMutation({
    mutationFn: () =>
      api.updateSection(sectionId!, { props, enabled }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'screen', screenId] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'preview', screenId] });
      navigate(`/admin/screens/${screenId}`);
    },
  });

  if (!section || !typeDef) {
    return <p className="text-spotify-light">Carregando...</p>;
  }

  return (
    <div className="max-w-2xl">
      <Link
        to={`/admin/screens/${screenId}`}
        className="text-spotify-light text-sm hover:text-white mb-4 inline-block"
      >
        ← Voltar ao editor
      </Link>
      <h1 className="text-2xl font-bold mb-1">{typeDef.label}</h1>
      <p className="text-spotify-light text-sm mb-6">{typeDef.description}</p>

      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          saveMutation.mutate();
        }}
      >
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={enabled}
            onChange={(e) => setEnabled(e.target.checked)}
          />
          Seção habilitada
        </label>

        {typeDef.fields.map((field) => (
          <div key={field.key}>
            <label className="block text-sm font-medium mb-1">{field.label}</label>
            <FieldInput
              field={field}
              value={props[field.key]}
              onChange={(val) => setProps((p) => ({ ...p, [field.key]: val }))}
            />
          </div>
        ))}

        <button
          type="submit"
          disabled={saveMutation.isPending}
          className="bg-spotify-green text-black font-semibold px-6 py-2 rounded-full text-sm"
        >
          Salvar
        </button>
      </form>
    </div>
  );
}
