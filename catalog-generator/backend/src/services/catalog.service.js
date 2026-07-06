import catalogRepository from "../repositories/catalog.repository.js";
import productRepository from "../repositories/product.repository.js";
import fs from "fs/promises";
import path from "path";
import pdfService from "./pdf.service.js";
import ApiError from "../utils/ApiError.js";

class CatalogService {

  async createCatalog(data) {

    const {
      catalogName,
      productIds,
      selectedPresets,
      status
    } = data;

    if (!catalogName?.trim()) {
      throw new ApiError(400, "Catalog name is required.");
    }

    if (!productIds || productIds.length === 0) {
      throw new ApiError(
        400,
        "Select at least one product."
      );
    }

    const products = await Promise.all(
      productIds.map(id =>
        productRepository.findById(id)
      )
    );

    const validProducts =
      products.filter(Boolean);

    if (
      validProducts.length !==
      productIds.length
    ) {
      throw new ApiError(
        404,
        "One or more products were not found."
      );
    }

    const pdf = await pdfService.generateCatalog({ catalogName, products, selectedPresets, status });;

    const catalog =
      await catalogRepository.create({
        catalogName,
        products: productIds,
        totalProducts: productIds.length,
        selectedPresets,
        generatedPdf: pdf.url,
        status: status,
      });

    return catalog;

  }

  async getCatalogs(queryParams = {}) {
    return await catalogRepository.findAll(queryParams);
  }

  async getCatalog(id) {
    const catalog =
      await catalogRepository.findById(id);
    if (!catalog) {
      throw new ApiError(
        404,
        "Catalog not found."
      );
    }
    return catalog;
  }

  async deleteCatalog(id) {
    const catalog =
      await catalogRepository.findById(id);

    if (!catalog) {
      throw new ApiError(
        404,
        "Catalog not found."
      );
    }

    if (catalog.generatedPdf) {

      const filePath = path.join(
        process.cwd(),
        "src",
        catalog.generatedPdf.replace("/", "")
      );

      try {
        await fs.unlink(filePath);
      } catch (error) {
        console.warn(
          "PDF file not found:",
          error.message
        );

      }

    }
    await catalogRepository.delete(id);
    return true;

  }

  async updateCatalog(id, data) {

    const existingCatalog =
      await catalogRepository.findById(id);

    if (!existingCatalog) {
      throw new ApiError(
        404,
        "Catalog not found."
      );
    }

    const {
      catalogName,
      productIds,
      selectedPresets,
    } = data;

    const products = await Promise.all(
      productIds.map(id =>
        productRepository.findById(id)
      )
    );

    const validProducts =
      products.filter(Boolean);
    if (
      validProducts.length !==
      productIds.length
    ) {
      throw new ApiError(
        404,
        "One or more products not found."
      );
    }
    const pdf = await pdfService.generateCatalog({ catalogName, products, selectedPresets });
    return await catalogRepository.update(
      id,
      {
        catalogName,
        products: productIds,
        totalProducts: productIds.length,
        selectedPresets,
        generatedPdf: pdf.url,
        status: "completed",
      }
    );
  }

  async downloadCatalog(id) {
    const catalog =
      await catalogRepository.findById(id);
    if (!catalog) {
      throw new ApiError(
        404,
        "Catalog not found."
      );
    }
    return catalog.generatedPdf;
  }

}

export default new CatalogService();