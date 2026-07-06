import ProductCard from "./ProductCard";

export default function ProductGrid({ products, selectedProducts, onSelect }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {products.map((product) => (
        <ProductCard
          key={product._id}
          product={product}
          selected={selectedProducts.some((item) => item._id === product._id)}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}