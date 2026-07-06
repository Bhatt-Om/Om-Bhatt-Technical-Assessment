import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class PresetService {

  async getPresets() {

    const presetRoot = path.join(__dirname, "../presets");

    const folders = {
      startingBrochure: "starting-brochure",
      endingBrochure: "ending-brochure",
      indexPage: "index-page",
      collectionSeparator: "collection-separator",
      productPage: "product-page"
    };

    const response = {};

    for (const [key, folderName] of Object.entries(folders)) {

      const folderPath = path.join(presetRoot, folderName);

      try {

        const files = await fs.readdir(folderPath);

        response[key] = files
          .filter(file => /\.(pdf|png|jpg|jpeg)$/i.test(file))
          .map(file => ({
            name: file,
            url: `/presets/${folderName}/${file}`,
            extension: path.extname(file).replace(".", ""),
          }));

      } catch {

        response[key] = [];

      }

    }

    return response;

  }

}

export default new PresetService();