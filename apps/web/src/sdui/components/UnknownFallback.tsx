interface UnknownFallbackProps {
  type: string;
  sectionId: string;
}

export function UnknownFallback({ type, sectionId }: UnknownFallbackProps) {
  console.warn(`Unknown SDUI section type: ${type} (id: ${sectionId})`);
  return (
    <section className="rounded-lg border border-dashed border-yellow-600/50 bg-yellow-900/20 p-4">
      <p className="text-yellow-400 text-sm font-medium">
        Componente desconhecido: <code className="font-mono">{type}</code>
      </p>
      <p className="text-theme-muted text-xs mt-1">Section ID: {sectionId}</p>
    </section>
  );
}
