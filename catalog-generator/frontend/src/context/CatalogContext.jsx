import { createContext, useContext, useState } from "react";

const CatalogContext = createContext();

export function CatalogProvider({ children }) {
  const [selectedProducts, setSelectedProducts] = useState([]);

  const [selectedPresets, setSelectedPresets] = useState({
    startingBrochure: null,
    endingBrochure: null,
    indexPage: null,
    collectionSeparator: null,
  });

  const [editingCatalog, setEditingCatalog] = useState(null);

  const resetCatalog = () => {
    setSelectedProducts([]);
    setSelectedPresets({
      startingBrochure: null,
      endingBrochure: null,
      indexPage: null,
      collectionSeparator: null,
    });
    setEditingCatalog(null);
  };

  return (
    <CatalogContext.Provider
      value={{
        selectedProducts,
        setSelectedProducts,
        selectedPresets,
        setSelectedPresets,
        editingCatalog,
        setEditingCatalog,
        resetCatalog
      }}
    >
      {children}
    </CatalogContext.Provider>
  );
}

export function useCatalog() {
  return useContext(CatalogContext);
}