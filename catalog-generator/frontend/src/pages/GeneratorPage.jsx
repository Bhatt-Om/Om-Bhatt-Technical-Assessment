import { useEffect, useState } from "react";
import { useCatalog } from "../context/CatalogContext";
import { useNavigate, useParams } from "react-router-dom";
import { createCatalog, updateCatalog, getCatalog } from "../api/catalogApi";
import PresetSection from "../components/presets/PresetSection";
import { getPresets } from "../api/presetApi";

// 1. Import SweetAlert2
import Swal from "sweetalert2";

export default function GeneratorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    selectedProducts,
    setSelectedProducts,
    selectedPresets,
    setSelectedPresets,
    resetCatalog,
  } = useCatalog();

  const [presets, setPresets] = useState({
    startingBrochure: [],
    endingBrochure: [],
    indexPage: [],
    collectionSeparator: [],
    productPage: [],
  });

  const [catalogName, setCatalogName] = useState("");
  const [generating, setGenerating] = useState(false);

  function handleRemoveProduct(productId) {
    setSelectedProducts((prev) => prev.filter((p) => p._id !== productId));
  }

  function selectPreset(category, preset) {
    setSelectedPresets((prev) => ({
      ...prev,
      [category]: preset,
    }));
  }

  async function handleGenerate() {
    // 2. Replace basic alerts with SweetAlert2 warnings
    if (!catalogName.trim()) {
      Swal.fire({
        icon: "warning",
        title: "Missing Name",
        text: "Please enter a name for your catalog.",
        confirmButtonColor: "#2563eb",
      });
      return;
    }
    if (!selectedProducts.length) {
      Swal.fire({
        icon: "warning",
        title: "No Products Selected",
        text: "Please add at least one product to generate a catalog.",
        confirmButtonColor: "#2563eb",
      });
      return;
    }
    if (
      !selectedPresets.startingBrochure ||
      !selectedPresets.endingBrochure ||
      !selectedPresets.indexPage ||
      !selectedPresets.collectionSeparator ||
      !selectedPresets.productPage
    ) {
      Swal.fire({
        icon: "warning",
        title: "Incomplete Presets",
        text: "Please select a layout preset for every section.",
        confirmButtonColor: "#2563eb",
      });
      return;
    }

    try {
      setGenerating(true);
      const payload = {
        catalogName,
        status: "completed",
        productIds: selectedProducts.map((p) => p._id),
        selectedPresets: {
          startingBrochure: selectedPresets.startingBrochure.url,
          endingBrochure: selectedPresets.endingBrochure.url,
          indexPage: selectedPresets.indexPage.url,
          collectionSeparator: selectedPresets.collectionSeparator.url,
          productPage: selectedPresets.productPage.url,
        },
      };

      if (id) {
        await updateCatalog(id, payload);

        Swal.fire({
          icon: "success",
          title: "Updated!",
          text: "Your catalog has been successfully updated.",
          timer: 2000,
          showConfirmButton: false,
        });
      } else {

        await createCatalog(payload);
        Swal.fire({
          icon: "success",
          title: "Generated!",
          text: "Your new catalog is ready.",
          timer: 2000,
          showConfirmButton: false,
        });
      }
      resetCatalog();
      navigate("/history");
    } catch (error) {
      console.error(error);

      Swal.fire({
        icon: "error",
        title: "Generation Failed",
        text: "Something went wrong while building your catalog. Please try again.",
        confirmButtonColor: "#2563eb",
      });
    } finally {
      setGenerating(false);
    }
  }

  useEffect(() => {
    initializePage();
  }, []);

  async function initializePage() {
    try {
      const presetResponse = await getPresets();
      setPresets(presetResponse.data);

      if (id) {
        const catalogResponse = await getCatalog(id);
        const catalog = catalogResponse.data;

        setCatalogName(catalog.catalogName);

        if (selectedProducts.length === 0) {
          setSelectedProducts(catalog.products);
        }
      
        setSelectedPresets({
          startingBrochure: presetResponse.data.startingBrochure.find(
            (p) => p.url === catalog.selectedPresets.startingBrochure
          ),
          endingBrochure: presetResponse.data.endingBrochure.find(
            (p) => p.url === catalog.selectedPresets.endingBrochure
          ),
          indexPage: presetResponse.data.indexPage.find(
            (p) => p.url === catalog.selectedPresets.indexPage
          ),
          collectionSeparator: presetResponse.data.collectionSeparator.find(
            (p) => p.url === catalog.selectedPresets.collectionSeparator
          ),
          productPage: presetResponse.data.productPage.find(
            (p) => p.url === catalog.selectedPresets.productPage
          ),
        });
      }
    } catch (error) {
      console.error("Failed to initialize page data:", error);
    }
  }

  return (
    <>

      {generating && (
        <div className="fixed inset-0 z-100 flex items-center justify-center bg-gray-900/30 backdrop-blur-sm transition-opacity duration-300">
          <div className="bg-white p-8 rounded-2xl shadow-xl flex flex-col items-center max-w-70 w-full mx-4 border border-gray-100">
            <svg 
              className="w-10 h-10 text-blue-600 animate-spin mb-5" 
              xmlns="http://www.w3.org/2000/svg" 
              fill="none" 
              viewBox="0 0 24 24"
            >
              <circle className="opacity-20" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3"></circle>
              <path className="opacity-100" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            
            <h3 className="text-lg font-bold text-gray-900 mb-1 text-center">
              {id ? "Updating Catalog" : "Generating PDF"}
            </h3>
          </div>
        </div>
      )}

      {/* Main Page Content */}
      <div className="min-h-screen bg-gray-50/50 pb-12">
        <div className="max-w-350 mx-auto p-4 sm:p-8 flex flex-col lg:flex-row gap-8">
          
          {/* Left Column: Form & Presets */}
          <div className="flex-1 min-w-0">
            <div className="mb-8">
              <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
                {id ? "Edit Catalog" : "Catalog Generator"}
              </h1>
              <p className="text-gray-500 mt-2 text-sm">
                Configure your layout presets and finalize your document.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm mb-8">
              <label className="block mb-2 text-sm font-semibold text-gray-700">
                Catalog Name
              </label>
              <input
                type="text"
                value={catalogName}
                onChange={(e) => setCatalogName(e.target.value)}
                placeholder="e.g., Summer Collection 2026"
                className="w-full border border-gray-300 rounded-xl p-4 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
              />
            </div>

            <div className="space-y-2">
              <PresetSection
                title="Starting Brochure"
                presets={presets.startingBrochure}
                selectedPreset={selectedPresets.startingBrochure}
                onSelect={(preset) => selectPreset("startingBrochure", preset)}
              />
              <PresetSection
                title="Index Page"
                presets={presets.indexPage}
                selectedPreset={selectedPresets.indexPage}
                onSelect={(preset) => selectPreset("indexPage", preset)}
              />
              <PresetSection
                title="Collection Separator"
                presets={presets.collectionSeparator}
                selectedPreset={selectedPresets.collectionSeparator}
                onSelect={(preset) => selectPreset("collectionSeparator", preset)}
              />
              <PresetSection
                title="Product Page"
                presets={presets.productPage}
                selectedPreset={selectedPresets.productPage}
                onSelect={(preset) => selectPreset("productPage", preset)}
              />
              <PresetSection
                title="Ending Brochure"
                presets={presets.endingBrochure}
                selectedPreset={selectedPresets.endingBrochure}
                onSelect={(preset) => selectPreset("endingBrochure", preset)}
              />
            </div>
          </div>

          <div className="w-full lg:w-[400px] shrink-0">
            <div className="sticky top-24 flex flex-col bg-white border border-gray-100 rounded-2xl shadow-xl overflow-hidden max-h-[calc(100vh-6rem)]">
              
              <div className="p-6 border-b border-gray-100 bg-gray-50/50 shrink-0 flex items-center justify-between">
                <h2 className="font-bold text-lg text-gray-900 flex items-center gap-2">
                  Selected Products
                  <span className="bg-gray-200 text-gray-700 py-1 px-2.5 rounded-full text-xs">
                    {selectedProducts.length}
                  </span>
                </h2>
                
                <button 
                  onClick={() => navigate(id ? `/products?editId=${id}` : '/products')}
                  className="text-sm font-semibold text-blue-600 hover:text-blue-700 hover:bg-blue-50 px-3 py-1.5 rounded-lg transition-colors"
                >
                  + Add More
                </button>
              </div>

              <div className="p-6 overflow-y-auto flex-1 space-y-3">
                {selectedProducts.length === 0 ? (
                  <div className="text-center py-8 text-gray-400 text-sm border-2 border-dashed border-gray-200 rounded-xl">
                    No products selected.
                  </div>
                ) : (
                  selectedProducts.map((product) => (
                    <div
                      key={product._id}
                      className="flex items-center justify-between gap-3 group bg-white border border-gray-100 rounded-xl p-2.5 shadow-sm hover:border-blue-200 hover:shadow-md transition-all duration-200"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="relative w-14 h-14 rounded-lg overflow-hidden shrink-0 border border-gray-100 bg-gray-50">
                          <img
                            src={product.thumbnail}
                            alt={product.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="font-semibold text-gray-800 text-sm truncate" title={product.name}>
                            {product.name}
                          </h3>
                          <p className="text-xs text-gray-400 mt-0.5 font-medium tracking-wide">
                            SKU: {product.sku || "-"}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => handleRemoveProduct(product._id)}
                        title="Remove product"
                        className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all duration-200 opacity-0 group-hover:opacity-100 focus:opacity-100 shrink-0"
                      >
                        <i className="fa-solid fa-trash-can"></i>
                      </button>
                    </div>
                  ))
                )}
              </div>

              <div className="p-6 border-t border-gray-100 bg-white shrink-0 mt-auto">
                <button
                  onClick={handleGenerate}
                  disabled={generating || selectedProducts.length === 0}
                  className="w-full bg-blue-600 text-white font-semibold py-4 rounded-xl hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-500/30 disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center gap-2 shadow-sm hover:shadow-md"
                >
                  {generating ? (
                    id ? "Updating Catalog..." : "Generating PDF..."
                  ) : (
                    id ? "Update Catalog" : "Generate Catalog"
                  )}
                </button>
              </div>

            </div>
          </div>
          
        </div>
      </div>
    </>
  );
}