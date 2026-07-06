import { CatalogProvider } from "./context/CatalogContext";
import AppRoutes from "./routes/AppRoutes";

function App() {
  return (
    <CatalogProvider>
      <AppRoutes />
    </CatalogProvider>
  );
}

export default App;