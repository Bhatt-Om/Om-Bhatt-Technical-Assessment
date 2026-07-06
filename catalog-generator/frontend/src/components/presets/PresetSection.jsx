import PresetCard from "./PresetCard";

export default function PresetSection({ title, presets, selectedPreset, onSelect }) {
  if (!presets || presets.length === 0) return null;

  return (
    <div className="mb-8 bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-lg font-bold text-gray-800">
          {title}
        </h2>
        {selectedPreset && (
          <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full">
            1 Selected
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {presets.map((preset) => (
          <PresetCard
            key={preset.name}
            preset={preset}
            selected={selectedPreset?.name === preset.name}
            onSelect={onSelect}
          />
        ))}
      </div>
    </div>
  );
}