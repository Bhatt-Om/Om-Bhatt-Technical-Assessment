import Catalog from "../model/Catalog.js";

class CatalogRepository {

  async create(data) {
    return await Catalog.create(data);
  }

  async findAll(queryParams = {}) {
    const { search } = queryParams;
    let dbQuery = {};

    if (search) {
      dbQuery = {
        $or: [
          { catalogName: { $regex: search, $options: "i" } },
          { status: { $regex: search, $options: "i" } }
        ]
      };
    }

    return await Catalog.find(dbQuery)
      .populate("products")
      .sort({ createdAt: -1 });
  }

  async findById(id) {
    return await Catalog.findById(id)
      .populate("products");
  }

  async update(id, data) {
    return await Catalog.findByIdAndUpdate(
      id,
      data,
      {
        new: true,
        runValidators: true,
      }
    );
  }

  async delete(id) {
    return await Catalog.findByIdAndDelete(id);
  }
}

export default new CatalogRepository();