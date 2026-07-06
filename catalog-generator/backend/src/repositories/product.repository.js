import Product from "../model/Product.js";

class ProductRepository {

  async findAll({
    page = 1,
    limit = 20,
    search = "",
    category = "",
    surface = "",
    sortBy = "createdAt",
    sortOrder = "desc",
  }) {

    const query = {};

    if (search) {
      query.name = {
        $regex: search,
        $options: "i",
      };
    }

    if (category) {
      query["categories.name"] = category;
    }

    if (surface) {
      query.surfaceTypes = {
        $in: [surface],
      };
    }

    const skip = (page - 1) * limit;

    const sort = {
      [sortBy]: sortOrder === "asc" ? 1 : -1,
    };

    const [products, total] = await Promise.all([
      Product.find(query)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),

      Product.countDocuments(query),
    ]);

    return {
      products,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findById(id) {
    return await Product.findById(id).lean();
  }

  async findByIds(ids) {
    return await Product.find({
      _id: {
        $in: ids,
      },
    }).lean();
  }

  async createMany(products) {
    return await Product.insertMany(products);
  }

}

export default new ProductRepository();