import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { Link } from "react-router-dom";
import { getCatalogs, deleteCatalog } from "../api/catalogApi";
import CatalogCard from "../components/history/CatalogCard";

function HistorySkeleton() {
  return (
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <div key={i} className="bg-white rounded-2xl border border-gray-100 p-6 flex justify-between items-center animate-pulse">
          <div className="space-y-3 w-1/3">
            <div className="h-5 bg-gray-200 rounded-md w-3/4"></div>
            <div className="h-4 bg-gray-100 rounded-md w-1/2"></div>
          </div>
          <div className="flex gap-2">
            <div className="h-10 w-24 bg-gray-100 rounded-xl"></div>
            <div className="h-10 w-28 bg-gray-200 rounded-xl"></div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function HistoryPage() {
  const [catalogs, setCatalogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      loadCatalogs(true);
      setCurrentPage(1); // Reset to page 1 on new searches
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]); 

  useEffect(() => {
    const isProcessing = catalogs.some(
      (c) => c.status === "processing" || c.status === "Processing"
    );

    let pollInterval;
    if (isProcessing) {
      pollInterval = setInterval(() => {
        loadCatalogs(false); 
      }, 3000); 
    }

    return () => {
      if (pollInterval) clearInterval(pollInterval);
    };
  }, [catalogs]);

  async function loadCatalogs(showSpinner = true) {
    try {
      if (showSpinner) setLoading(true);
      
      const response = await getCatalogs(searchTerm); 
      
      const sortedCatalogs = response.data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setCatalogs(sortedCatalogs);
    } catch (error) {
      console.error(error);
    } finally {
      if (showSpinner) setLoading(false);
    }
  }

 async function handleDelete(id) {
    // 1. Show the SweetAlert confirmation popup
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444", // Red color for dangerous action
      cancelButtonColor: "#6b7280",  // Gray for cancel
      confirmButtonText: "Yes, delete it!"
    });

    // 2. Only proceed if the user clicked "Yes"
    if (result.isConfirmed) {
      const previousCatalogs = [...catalogs];
      
      // Optimistically remove it from the UI instantly
      setCatalogs(catalogs.filter(c => c._id !== id));

      try {
        await deleteCatalog(id);
        
        // Show a quick success popup
        Swal.fire({
          icon: "success",
          title: "Deleted!",
          text: "Your catalog has been removed.",
          timer: 1500,
          showConfirmButton: false,
        });
        
      } catch (error) {
        console.error("Failed to delete", error);
        
        // Put the catalog back in the UI if the backend failed
        setCatalogs(previousCatalogs); 
        
        // Show an error popup
        Swal.fire({
          icon: "error",
          title: "Deletion Failed",
          text: "Something went wrong. Please try again.",
          confirmButtonColor: "#3b82f6",
        });
      }
    }
  }

  const totalPages = Math.ceil(catalogs.length / itemsPerPage);
  
  const paginatedCatalogs = catalogs.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="min-h-screen bg-gray-50/50 pb-16">
      
      <div className="bg-white border-b border-gray-100 mb-8">
        <div className="max-w-[1000px] mx-auto px-6 py-6 sm:py-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
              Catalog History
            </h1>
            <p className="text-gray-500 mt-2 text-sm">
              Manage, download, and edit your previously generated catalogs.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
            
            <div className="relative w-full sm:w-72">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <i className="fa-solid fa-magnifying-glass text-gray-400"></i>
              </div>
              <input
                type="text"
                placeholder="Search catalogs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
              />
            </div>

            <Link 
              to="/products" 
              className="w-full sm:w-auto flex justify-center bg-blue-600 text-white hover:bg-blue-700 px-5 py-2.5 rounded-xl text-sm font-semibold shadow-sm transition-colors focus:ring-4 focus:ring-blue-500/30 items-center gap-2 whitespace-nowrap"
            >
              <i className="fa-solid fa-plus"></i>
              New Catalog
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-[1000px] mx-auto px-6">
        {loading ? (
          <HistorySkeleton />
        ) : catalogs.length === 0 && !searchTerm ? (
          
          <div className="bg-white border border-gray-100 rounded-3xl p-12 text-center shadow-sm flex flex-col items-center">
            <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center text-blue-500 text-4xl mb-6">
              <i className="fa-regular fa-folder-open"></i>
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">No catalogs generated yet</h3>
            <p className="text-gray-500 max-w-sm mx-auto mb-8">
              You haven't created any catalogs. Head over to the products page to select items and generate your first one.
            </p>
            <Link 
              to="/products" 
              className="bg-blue-600 text-white hover:bg-blue-700 px-6 py-3 rounded-xl font-semibold shadow-sm transition-colors"
            >
              Create Your First Catalog
            </Link>
          </div>

        ) : catalogs.length === 0 && searchTerm ? (
          
          <div className="text-center py-20">
            <div className="text-gray-400 text-5xl mb-4">
               <i className="fa-solid fa-magnifying-glass"></i>
            </div>
            <h3 className="text-lg font-bold text-gray-900">No catalogs found</h3>
            <p className="text-gray-500 mt-1">Try adjusting your search term.</p>
          </div>

        ) : (
          <>
            <div className="space-y-3">
              {paginatedCatalogs.map((catalog) => (
                <CatalogCard
                  key={catalog._id}
                  catalog={catalog}
                  onDelete={handleDelete}
                />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="mt-8 flex justify-center items-center gap-2 border-t border-gray-100 pt-8">
                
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