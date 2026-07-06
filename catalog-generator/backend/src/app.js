import express from "express";
import cors from "cors";
import morgan from "morgan";
import path from "path"
import { fileURLToPath } from "url";

import productRoutes from "./routes/product.routes.js"
import presetRoutes from "./routes/preset.routes.js";
import catalogRoutes from "./routes/catalog.routes.js";
import errorHandler from "./middleware/errorHandler.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.use(cors());

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

app.use(morgan("dev"));

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Catalog Generator API Running"
  });
});
app.use(
  "/presets",
  express.static(path.join(__dirname, "presets"))
);
app.use(
  "/generated-pdfs",
  express.static(
    path.join(__dirname, "generated-pdfs")
  )
);
app.use("/api/products", productRoutes);
app.use("/api/presets", presetRoutes);
app.use("/api/catalogs", catalogRoutes);
app.use(errorHandler)

export default app;