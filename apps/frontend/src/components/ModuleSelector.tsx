import { useConfigStore, useSelectedModule, useBomLines } from "@/stores/useConfigStore";
import type { BaseModule } from "@/stores/useConfigStore";

/** Module selection cards */
export function ModuleSelector() {
  const catalog = useConfigStore((s) => s.catalog);
  const selectedModuleId = useConfigStore((s) => s.selectedModuleId);
  const selectModule = useConfigStore((s) => s.selectModule);

  if (!catalog) return null;

  return (
    <div className="space-y-3">
      <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
        Grundmodul wählen
      </h2>
      <div className="space-y-2">
        {catalog.baseModules.map((mod) => (
          <ModuleCard
            key={mod.id}
            module={mod}
            selected={mod.id === selectedModuleId}
            onSelect={() => selectModule(mod.id)}
          />
        ))}
      </div>
    </div>
  );
}

/** Single module card */
function ModuleCard({
  module,
  selected,
  onSelect,
}: {
  module: BaseModule;
  selected: boolean;
  onSelect: () => void;
}) {
  const { x, y, z } = module.dimensions_mm;
  return (
    <button
      onClick={onSelect}
      className={`module-card w-full text-left rounded-lg p-3 bg-white shadow-sm ${
        selected ? "selected" : ""
      }`}
    >
      <div className="flex items-start justify-between">
        <div>
          <div className="font-semibold text-sm text-gray-900">{module.name}</div>
          <div className="text-xs text-gray-500 mt-0.5">{module.description}</div>
        </div>
        {selected && (
          <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-orange-500 text-white text-xs">
            ✓
          </span>
        )}
      </div>
      <div className="mt-2 flex gap-3 text-xs font-mono text-gray-500">
        <span title="Breite (X)">{x}</span>
        <span>×</span>
        <span title="Tiefe (Y)">{y}</span>
        <span>×</span>
        <span title="Höhe (Z)">{z}</span>
        <span>mm</span>
      </div>
      <div className="mt-1 text-xs text-gray-400">
        Art. {module.artikelnr} · Variante {module.variant}
      </div>
    </button>
  );
}

/** Live BOM table */
export function BomTable() {
  const lines = useBomLines();
  const selectedModule = useSelectedModule();

  if (!selectedModule || lines.length === 0) return null;

  const totalWeight = lines.reduce((sum, l) => sum + (l.gewicht_g ?? 0), 0);

  return (
    <div className="space-y-2">
      <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
        Stückliste
      </h2>
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <table className="bom-table">
          <thead>
            <tr>
              <th>Pos</th>
              <th>Artikelnr</th>
              <th>Benennung</th>
              <th className="text-right">Menge</th>
              <th className="text-right">Länge</th>
              <th className="text-right">Gewicht</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((line, i) => (
              <tr key={`${line.artikelnr}-${line.laenge_mm}-${i}`}>
                <td className="text-gray-400">{i + 1}</td>
                <td className="font-mono text-xs">{line.artikelnr}</td>
                <td>{line.benennung}</td>
                <td className="text-right">{line.menge}</td>
                <td className="text-right font-mono text-xs">
                  {line.laenge_mm ? `${line.laenge_mm}` : "—"}
                </td>
                <td className="text-right font-mono text-xs">
                  {line.gewicht_g ? `${line.gewicht_g}g` : "—"}
                </td>
              </tr>
            ))}
          </tbody>
          {totalWeight > 0 && (
            <tfoot>
              <tr className="font-semibold border-t-2 border-gray-300">
                <td colSpan={5}>Gesamtgewicht</td>
                <td className="text-right font-mono">{totalWeight}g</td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}