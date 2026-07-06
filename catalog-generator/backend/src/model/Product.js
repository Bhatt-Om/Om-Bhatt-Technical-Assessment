import mongoose from "mongoose";

const CategorySchema = new mongoose.Schema(
  {
    categoryId: Number,
    name: String,
    width: Number,
    height: Number,
  },
  { _id: false }
);

const ProductSchema = new mongoose.Schema(
  {
    productId: Number,

    name: {
      type: String,
      required: true,
    },

    sku: String,

    thumbnail: String,

    fullImage: String,

    surfaceTypes: [String],

    categories: [CategorySchema],

    images: [String],
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Product", ProductSchema);