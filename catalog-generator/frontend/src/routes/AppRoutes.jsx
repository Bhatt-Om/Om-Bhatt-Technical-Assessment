import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Navbar from "../components/layout/Navbar";

import ProductsPage from "../pages/ProductsPage";
import GeneratorPage from "../pages/GeneratorPage";
import HistoryPage from "../pages/HistoryPage";

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50 flex flex-col">
        
        <Navbar />
        
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Navigate to="/products" replace />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/generator" element={<GeneratorPage />} />
            <Route path="/generator/:id" element={<GeneratorPage />} />
            <Route path="/history" element={<HistoryPage />} />
          </Routes>
        </main>
        
      </div>
    </BrowserRouter>
  );
}