import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import axios from "axios";
import sharp from "sharp";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { v4 as uuid } from "uuid";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PAGE_WIDTH = 595;
const PAGE_HEIGHT = 842;

class PDFService {

  async generateCatalog(data) {

    const {
      catalogName,
      products,
      selectedPresets,
      status
    } = data;

    const { pdf, font } =
      await this.createPDF();

    await this.addCoverPage(
      pdf,
      font,
      catalogName,
      selectedPresets.startingBrochure
    );

    await this.addIndexPage(
      pdf,
      font,
      products,
      selectedPresets.indexPage
    );

    const grouped =
      this.groupProductsByCategory(products);

    for (const category in grouped) {

      await this.addCollectionSeparator(
        pdf,
        font,
        category,
        selectedPresets.collectionSeparator
      );

      for (const product of grouped[category]) {

        await this.addProductPage(
            pdf,
            font,
            product,
            selectedPresets.productPage
        );

      }
    }

    await this.addEndingPage(
      pdf,
      font,
      selectedPresets.endingBrochure
    );

    return await this.savePDF(pdf);
  }

  async createPDF() {

    const pdf = await PDFDocument.create();

    const font = await pdf.embedFont(
      StandardFonts.Helvetica
    );

    return {
      pdf,
      font,
    };
  }

  async addCoverPage(
    pdf,
    font,
    catalogName,
    presetUrl
  ) {

    const page = pdf.addPage([
      PAGE_WIDTH,
      PAGE_HEIGHT,
    ]);

    const template = await this.loadTemplate(
      pdf,
      presetUrl
    );

    page.drawImage(template, {
      x: 0,
      y: 0,
      width: PAGE_WIDTH,
      height: PAGE_HEIGHT,
    });

    page.drawText(catalogName, {
      x: 100,
      y: 720,
      size: 28,
      font,
      color: rgb(0.7, 0.7, 0.7),
    });

    page.drawText(
      `Generated : ${new Date().toLocaleDateString()}`,
      {
        x: 100,
        y: 680,
        size: 16,
        font,
        color: rgb(0.7, 0.7, 0.7),
      }
    );

  }

  async addIndexPage(
    pdf,
    font,
    products,
    presetUrl
  ) {

    const page = pdf.addPage([
      PAGE_WIDTH,
      PAGE_HEIGHT,
    ]);

    const template = await this.loadTemplate(
      pdf,
      presetUrl
    );

    page.drawImage(template, {
      x: 0,
      y: 0,
      width: PAGE_WIDTH,
      height: PAGE_HEIGHT,
    });

    page.drawText(
      "PRODUCT INDEX",
      {
        x: 180,
        y: 740,
        size: 24,
        font,
        color: rgb(0.7, 0.7, 0.7),
      }
    );

    let y = 680;

    products.forEach((product, index) => {

      page.drawText(
        `${index + 1}. ${product.name}`,
        {
          x: 80,
          y,
          size: 16,
          font,
        }
      );

      y -= 30;

    });

  }

  async addCollectionSeparator(
  pdf,
  font,
  categoryName,
  presetUrl
) {

  const page = pdf.addPage([
    PAGE_WIDTH,
    PAGE_HEIGHT,
  ]);

  const template =
    await this.loadTemplate(
      pdf,
      presetUrl
    );

  page.drawImage(template, {
    x: 0,
    y: 0,
    width: PAGE_WIDTH,
    height: PAGE_HEIGHT,
  });

  page.drawText(
    categoryName,
    {
      x: 120,
      y: 390,
      size: 34,
      font,
      color: rgb(0.7, 0.7, 0.7),
    }
  );

}

 async addProductPage(
    pdf,
    font,
    product,
    presetUrl
  ) {

    const page = pdf.addPage([
        PAGE_WIDTH,
        PAGE_HEIGHT,
    ]);

    const template =
        await this.loadTemplate(
            pdf,
            presetUrl
        );

    page.drawImage(template,{
        x:0,
        y:0,
        width:PAGE_WIDTH,
        height:PAGE_HEIGHT
    });

    const imageUrl = product.fullImage;

    const imageBuffer =
      await this.downloadImage(imageUrl);

    const image =
      await pdf.embedPng(imageBuffer);

    page.drawImage(image, {
      x: 100,
      y: 340,
      width: 400,
      height: 300,
    });

    page.drawText(product.name, {
      x: 60,
      y: 300,
      size: 24,
      font,
    });

    page.drawText(
      `SKU : ${product.sku || "-"}`,
      {
        x: 60,
        y: 260,
        size: 16,
        font,
      }
    );

    page.drawText(
      `Surface : ${this.formatSurfaceTypes(product.surface_type)}`,
      {
        x: 60,
        y: 230,
        size: 16,
        font,
      }
    );

    page.drawText(
      `Category : ${product.category?.[0]?.name || "-"}`,
      {
        x: 60,
        y: 200,
        size: 16,
        font,
      }
    );

  }

  async addEndingPage(
    pdf,
    font,
    presetUrl
  ) {

    const page = pdf.addPage([
      PAGE_WIDTH,
      PAGE_HEIGHT,
    ]);

    const template = await this.loadTemplate(
      pdf,
      presetUrl
    );

    page.drawImage(template, {
      x: 0,
      y: 0,
      width: PAGE_WIDTH,
      height: PAGE_HEIGHT,
    });

    page.drawText("THANK YOU", {
      x: 200,
      y: 420,
      size: 30,
      font,
    });

  }

  async loadTemplate(
    pdf,
    templateUrl
  ) {

    const cleanPath = templateUrl.replace(
      "/presets/",
      "presets/"
    );

    const templatePath = path.join(
      __dirname,
      "..",
      cleanPath
    );

    const imageBytes =
      await fs.readFile(templatePath);

    if (
      templatePath.endsWith(".png")
    ) {

      return await pdf.embedPng(
        imageBytes
      );

    }

    return await pdf.embedJpg(
      imageBytes
    );

  }
  
  async downloadImage(imageUrl) {
    try {
      let fullUrl = String(imageUrl).replace(/['"]/g, '').trim();

      if (!fullUrl || (!fullUrl.startsWith('http://') && !fullUrl.startsWith('https://'))) {
        fullUrl = `https://placehold.co/600x600/eeeeee/999999.png?text=Image+Not+Found`;
      }

      const response = await axios.get(fullUrl, {
        responseType: 'arraybuffer',
        timeout: 8000,
        maxRedirects: 5,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'image/jpeg, image/png, image/webp, image/*;q=0.8'
        }
      });
      
      const pngBuffer = await sharp(response.data)
        .png() // Force conversion to PNG
        .toBuffer();

      return pngBuffer;

    } catch (error) {
      console.warn(`⚠️ Skipping broken image: ${imageUrl}. Reason: ${error.message}`);
      
      return Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
        'base64'
      );
    }
  }

  formatSurfaceTypes(surfaceTypes = []) {

    return surfaceTypes
      .map((type) => {

        if (type === "0") return "Glossy";
        if (type === "1") return "Matt";

        return type;

      })
      .join(", ");

  }

  groupProductsByCategory(products) {
    return products.reduce((acc, product) => {

      const category =
        product.category?.[0]?.name || "Uncategorized";

      if (!acc[category]) {
        acc[category] = [];
      }

      acc[category].push(product);

      return acc;

    }, {});
  }

  async savePDF(pdf) {

    const bytes = await pdf.save();

    const filename =
      `catalog-${uuid()}.pdf`;

    const outputPath = path.join(
      __dirname,
      "../generated-pdfs",
      filename
    );

    await fs.writeFile(
      outputPath,
      bytes
    );

    return {
      filename,
      path: outputPath,
      url: `/generated-pdfs/${filename}`,
    };

  }

}

export default new PDFService();