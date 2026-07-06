import path from "path";
import fs from "fs";
import catalogService from "../services/catalog.service.js";
import ApiResponse from "../utils/ApiResponse.js";

class CatalogController {

  async createCatalog(req, res, next) {
    try {
      const catalog =
        await catalogService.createCatalog(
          req.body
        );
      return ApiResponse.success(
        res,
        catalog,
        "Catalog created successfully",
        201
      );
    } catch (error) {
      next(error);
    }
  }

  async getCatalogs(req, res, next) {
    try {
      const { search, page, limit } = req.query;
      const catalogs = await catalogService.getCatalogs({ search, page, limit });
      return ApiResponse.success(
        res,
        catalogs,
        "Catalogs fetched successfully"
      );
    } catch (error) {
      next(error);
    }

  }

  async getCatalog(req, res, next) {
    try {
      const catalog =
        await catalogService.getCatalog(
          req.params.id
        );

      return ApiResponse.success(
        res,
        catalog,
        "Catalog fetched successfully"
      );

    } catch (error) {
      next(error);
    }

  }

  async deleteCatalog(req, res, next) {
    try {
      await catalogService.deleteCatalog(
        req.params.id
      );

      return ApiResponse.success(
        res,
        null,
        "Catalog deleted successfully"
      );

    } catch (error) {
      next(error);
    }

  }

  async updateCatalog(req, res, next) {
    try {
      const catalog =
        await catalogService.updateCatalog(
          req.params.id,
          req.body
        );

      return ApiResponse.success(
        res,
        catalog,
        "Catalog updated successfully"
      );
    } catch (error) {
      next(error);
    }

  }

  
  async downloadCatalog(req, res, next) {
    try {
      // 1. Get the path from the database: "/generated-pdfs/catalog-fe690..."
      const catalog = await catalogService.getCatalog(req.params.id);
      const pdfName = catalog.catalogName || "Catalog"

      const relativePdfPath = catalog.generatedPdf;

      const cleanPath = relativePdfPath.replace(/^\/+/, '');

      const absolutePath = path.join(process.cwd(), "src", cleanPath);

      if (!fs.existsSync(absolutePath)) {
        console.error("CRITICAL: File not found at:", absolutePath);
        return res.status(404).json({
          success: false,
          message: "The PDF was generated in the database, but the physical file is missing from the server.",
          lookedFor: absolutePath
        });
      }

      return res.download(absolutePath, `${pdfName}.pdf`);

    } catch (error) {
      if (typeof next === "function") {
        next(error);
      } else {
        res.status(500).json({ success: false, message: error.message });
      }
    }
  }

}

export default new CatalogController();