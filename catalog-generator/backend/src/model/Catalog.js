import mongoose from "mongoose";

const CatalogSchema = new mongoose.Schema(
  {
    catalogName: {
      type: String,
      required: true,
      trim: true,
    },

    products: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
      },
    ],

    totalProducts: {
      type: Number,
      default: 0,
    },

    selectedPresets: {
      startingBrochure: {
        type: String,
        default: null,
      },

      endingBrochure: {
        type: String,
        default: null,
      },

      indexPage: {
        type: String,
        default: null,
      },

      collectionSeparator: {
        type: String,
        default: null,
      },

      productPage:{
        type: String,
        default: null,
      }
    },

    generatedPdf: {
      type: String,
      default: null,
    },

    thumbnail: {
      type: String,
      default: null,
    },

    fileSize: {
      type: Number,
      default: 0,
    },

    status: {
      type: String,
      enum: ["processing", "completed", "failed"],
      default: "processing",
    },

    generatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Catalog", CatalogSchema);