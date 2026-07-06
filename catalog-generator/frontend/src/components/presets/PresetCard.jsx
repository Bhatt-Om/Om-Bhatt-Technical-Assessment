import { useState } from "react";

export default function PresetCard({ preset, selected, onSelect }) {
  const [imageError, setImageError] = useState(false);

  const BACKEND_URL = "http://localhost:5000"; 
  const imageUrl = preset.url ? `${BACKEND_URL}${preset.url}` : null;

  return (
    <div
      onClick={() => onSelect(preset)}
      className={`
        cursor-pointer relative overflow-hidden transition-all duration-200
        rounded-xl border-2 flex flex-col group
        ${
          selected
            ? "border-blue-600 bg-blue-50 ring-4 ring-blue-500/10 shadow-md"
            : "border-gray-200 bg-white hover:border-blue-400 hover:shadow-md hover:bg-gray-50"
        }
      `}
    >
      <div className="flex flex-col h-full w-full p-2.5">
        <div className="aspect-3/4 w-full relative rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center border border-gray-200/60">
          
          {imageUrl && !imageError ? (
            <img 
              src={imageUrl} 
              alt={preset.name} 
              onError={() => setImageError(true)}
              className={`w-full h-full object-cover transition-transform duration-500 ${
                selected ? 'scale-100' : 'group-hover:scale-105'
              }`}
            />
          ) : (
            <div className={`text-4xl text-gray-300 transition-transform duration-200 ${
              selected ? 'scale-110' : 'group-hover:scale-105'
            }`}>
              📄
            </div>
          )}

          {selected && (
            <div className="absolute top-2 right-2 bg-blue-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs shadow-md z-10">
              ✓
            </div>
          )}
        </div>
        
        <div className="mt-3 text-center w-full pb-1">
          <p className="font-semibold text-gray-800 text-xs truncate px-1" title={preset.name}>
            {preset.name}
          </p>
          <p className="text-gray-400 text-[10px] mt-0.5 font-bold tracking-wider">
            {preset.extension?.toUpperCase() || "PNG"}
          </p>
        </div>
      </div>
    </div>
  );
}