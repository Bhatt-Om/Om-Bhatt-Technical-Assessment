import productRepository from "../repositories/product.repository.js";
import ApiError from "../utils/ApiError.js"

class ProductService {

  async getProducts(query) {

    const page = Math.max(parseInt(query.page) || 1, 1);

    const limit = Math.min(
      Math.max(parseInt(query.limit) || 20, 1),
      100
    );

    const search = query.search?.trim() || "";
    const category = query.category?.trim() || "";
    const surface = query.surface?.trim() || "";

    const allowedSortFields = [
      "name",
      "createdAt",
      "updatedAt",
      "sku",
    ];

    const sortBy = allowedSortFields.includes(query.sortBy)
      ? query.sortBy
      : "createdAt";

    const sortOrder =
      query.sortOrder === "asc" ? "asc" : "desc";

    return await productRepository.findAll({
      page,
      limit,
      search,
      category,
      surface,
      sortBy,
      sortOrder,
    });

  }

  async getProduct(id) {

    const product =
                  await productRepository.findById(id);

                  if (!product) {
                      throw new ApiError(
                          404,
                          "Product not found."
                      );
                  }

    return product;
  }

  async getProductsByIds(ids) {

    if (!Array.isArray(ids) || ids.length === 0) {
      return [];
    }

    return await productRepository.findByIds(ids);

  }

}

export default new ProductService();