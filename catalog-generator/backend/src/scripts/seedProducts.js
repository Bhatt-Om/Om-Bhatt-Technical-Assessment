import dotenv from "dotenv";
dotenv.config();

import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

import connectDB from "../config/db.js";
import Product from "../model/Product.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const seed = async () => {
  try {
    await connectDB();

    const filePath = path.join(
      __dirname,
      "../../data/productData.json"
    );

    const raw = await fs.readFile(filePath, "utf8");

    const products = JSON.parse(raw);

    await Product.deleteMany({});

    const formatted = products.map((product) => ({
      productId: product.id,
      name: product.name,
      sku: product.sku,
      thumbnail: product.full_path,
      fullImage: product.full_path,
      surfaceTypes: product.surface_type,

      categories: product.category.map((category) => ({
        categoryId: category.id,
        name: category.name,
        width: Number(category.size_width),
        height: Number(category.size_height),
      })),

      images: product.images,
    }));

    await Product.insertMany(formatted);

    console.log(`Inserted ${formatted.length} products`);

    process.exit();
  } catch (error) {
    console.error(error);

    process.exit(1);
  }
};

seed();