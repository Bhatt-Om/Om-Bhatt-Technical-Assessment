import productService from "../services/product.service.js";
import ApiResponse from "../utils/ApiResponse.js";

class ProductController {

  async getProducts(req, res, next) {
    try {
      const result =
        await productService.getProducts(req.query);
      return ApiResponse.success(
        res,
        result.products,
        "Products fetched successfully",
        200,
        {
          page: result.page,
          limit: result.limit,
          total: result.total,
          totalPages: result.totalPages,
        }
      );
    }
    catch (error) {
      next(error);
    }
  }

  async getProduct(req, res, next) {
    try {
      const product =
        await productService.getProduct(
          req.params.id
        );
      return ApiResponse.success(
        res,
        product,
        "Product fetched successfully"
      );
    }
    catch (error) {
      next(error);
    }
  }

}

export default new ProductController();