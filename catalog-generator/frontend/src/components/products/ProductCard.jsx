export default function ProductCard({ product, selected, onSelect }) {
  return (
    <div
      className={`relative group border-2 rounded-2xl p-3 bg-white cursor-pointer transition-all duration-300 flex flex-col justify-between
        ${
          selected
            ? "border-blue-600 shadow-md ring-4 ring-blue-500/10 scale-[1.01]"
            : "border-gray-100 shadow-sm hover:border-gray-300 hover:shadow-md"
        }`}
      onClick={() => onSelect(product)}
    >
      <div className="relative overflow-hidden rounded-xl bg-gray-50 aspect-4/3 w-full">
        <img
          src={product.thumbnail}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        
        <div
          className={`absolute inset-0 bg-blue-900/10 transition-opacity duration-200 flex items-start justify-end p-3
            ${selected ? "opacity-100" : "opacity-0 group-hover:opacity-40"}`}
        >
          <div
            className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-sm shadow-md transition-all duration-200 transform
              ${selected ? "bg-blue-600 text-white scale-100" : "bg-white text-gray-400 scale-75"}`}
          >
            ✓
          </div>
        </div>
      </div>

      <div className="mt-4 px-1 pb-1">
        <h2 className="font-bold text-gray-800 text-base line-clamp-1 group-hover:text-blue-600 transition-colors" title={product.name}>
          {product.name}
        </h2>
        <div className="flex items-center justify-between mt-1">
          <p className="text-xs font-medium tracking-wide text-gray-400 uppercase">
            SKU: {product.sku || "-"}
          </p>
        </div>
      </div>
    </div>
  );
}