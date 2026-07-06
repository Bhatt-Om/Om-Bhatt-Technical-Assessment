import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useCatalog } from "../context/CatalogContext";
import { getProducts } from "../api/productApi";
import ProductGrid from "../components/products/ProductGrid";

function ProductSkeletonGrid() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {[...Array(8)].map((_, i) => (
        <div key={i} className="border-2 border-gray-100 rounded-2xl p-3 animate-pulse bg-white">
          <div className="aspect-[4/3] w-full bg-gray-200 rounded-xl mb-4" />
          <div className="h-4 bg-gray-200 rounded w-2/3 mb-2" />
          <div className="h-3 bg-gray-200 rounded w-1/3" />
        </div>
      ))}
    </div>
  );
}

export default function ProductsPage() {
  const navigate = useNavigate();
  
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const editId = searchParams.get("editId");

  const { selectedProducts, setSelectedProducts } = useCatalog();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  async function loadProducts() {
    try {
      setLoading(true);
      const response = await getProducts();
      setProducts(response.data);
    } catch (error) {
      console.error("Failed to fetch products:", error);
    } finally {
      setLoading(false);
    }
  }

  function handleSelect(product) {
    const exists = selectedProducts.find((item) => item._id === product._id);
    if (exists) {
      setSelectedProducts((prev) => prev.filter((item) => item._id !== product._id));
      return;
    }
    setSelectedProducts((prev) => [...prev, product]);
  }

  const filteredProducts = products.filter((product) => 
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (product.sku && product.sku.toLowerCase().includes(searchTerm.toLowerCase()))
  );
  
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="min-h-screen bg-gray-50/50 pb-16">
      
      <div className="bg-white/90 backdrop-blur-md border-b border-gray-100 sticky top-0 z-30 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-4 sm:h-20 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          
          <div className="flex items-center gap-4 w-full sm:w-auto">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-3">
              Products
            </h1>
            {!loading && (
              <span className="text-xs bg-gray-100 text-gray-600 font-semibold px-2.5 py-1 rounded-full border border-gray-200/60 hidden sm:inline-block">
                {filteredProducts.length} Found
              </span>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
            
            <div className="relative w-full sm:w-72 md:w-80">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <i className="fa-solid fa-magnifying-glass text-gray-400"></i>
              </div>
              <input
                type="text"
                placeholder="Search by name or SKU..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
              />
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
              {selectedProducts.length > 0 && (
                <span className="text-sm font-semibold text-blue-600 bg-blue-50 px-3 py-1.5 rounded-xl whitespace-nowrap">
                  {selectedProducts.length} selected
                </span>
              )}
              
              <button
                disabled={!selectedProducts.length}
                onClick={() => navigate(editId ? `/generator/${editId}` : "/generator")}
                className="bg-blue-600 text-white font-semibold px-6 py-2.5 rounded-xl shadow-sm hover:bg-blue-700 hover:shadow-md focus:outline-none focus:ring-4 focus:ring-blue-500/20 disabled:bg-gray-200 disabled:text-gray-400 disabled:shadow-none disabled:cursor-not-allowed transition-all duration-200 flex items-center gap-2 whitespace-nowrap"
              >
                {editId ? "Continue Editing" : "Generate Catalog"}
              </button>
            </div>

          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4 sm:p-8">
        {loading ? (
          <ProductSkeletonGrid />
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-gray-400 text-5xl mb-4">
               <i className="fa-solid fa-magnifying-glass"></i>
            </div>
            <h3 className="text-lg font-bold text-gray-900">No products found</h3>
            <p className="text-gray-500 mt-1">Try adjusting your search term.</p>
          </div>
        ) : (
          <>
            <ProductGrid
              products={paginatedProducts} 
              selectedProducts={selectedProducts}
              onSelect={handleSelect}
            />

            {totalPages > 1 && (
              <div className="mt-12 flex justify-center items-center gap-2 border-t border-gray-100 pt-8">
                
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="flex items-center gap-1 px-4 py-2 text-sm font-semibold text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <i className="fa-solid fa-chevron-left mr-1"></i> Prev
                </button>

                <div className="flex gap-1 hidden sm:flex">
                  {[...Array(totalPages)].map((_, idx) => {
                    const page = idx + 1;
                    const isActive = page === currentPage;
                    return (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`w-10 h-10 flex items-center justify-center rounded-lg text-sm font-semibold transition-colors
                          ${isActive 
                            ? "bg-blue-600 text-white shadow-md" 
                            : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
                          }`}
                      >
                        {page}
                      </button>
                    );
                  })}
                </div>
                
                <div className="sm:hidden text-sm font-semibold text-gray-600 px-4">
                  Page {currentPage} of {totalPages}
                </div>

                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="flex items-center gap-1 px-4 py-2 text-sm font-semibold text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Next <i className="fa-solid fa-chevron-right ml-1"></i>
                </button>

              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}