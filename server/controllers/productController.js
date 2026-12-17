
import pool from "../config/db.js";

const MAX_IMAGES = 3;
const MAX_FILE_SIZE = 8 * 1024 * 1024;

// Create image storage table in Neon
let imageTableReady;

async function ensureImageTable() {
  if (!imageTableReady) {
    imageTableReady = pool.query(`
      CREATE TABLE IF NOT EXISTS uploaded_images (
        id BIGSERIAL PRIMARY KEY,
        original_name TEXT,
        mime_type VARCHAR(100) NOT NULL,
        image_data BYTEA NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
      )
    `).catch((error) => {
      imageTableReady = null;
      throw error;
    });
  }

  await imageTableReady;
}

function parseImageList(value) {
  if (!value) return [];

  try {
    const parsed =
      typeof value === "string" ? JSON.parse(value) : value;

    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter((url) => typeof url === "string")
      .map((url) => url.trim())
      .filter((url) => /^https?:\/\/.+/i.test(url))
      .slice(0, MAX_IMAGES);
  } catch {
    return [];
  }
}

function validNumber(value, fallback = 0) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function validateProduct(body) {
  const name = String(body.name || "").trim();
  const price = validNumber(body.price, -1);
  const stock = validNumber(body.stock, -1);
  const discount = validNumber(body.discount_percentage, 0);

  if (!name) return "Product name is required.";
  if (price < 0) return "Valid product price is required.";

  if (stock < 0 || !Number.isInteger(stock)) {
    return "Stock must be a valid non-negative whole number.";
  }

  if (discount < 0 || discount > 100) {
    return "Discount must be between 0 and 100.";
  }

  return null;
}

function getImagesFromBody(body) {
  let images = parseImageList(body.images);

  if (!images.length && body.image) {
    images = parseImageList([body.image]);
  }

  return images;
}

function getImageUrl(req, id) {
  const base = (
    process.env.API_BASE_URL ||
    `${req.protocol}://${req.get("host")}`
  ).replace(/\/+$/, "");

  return `${base}/api/admin/products/images/${id}`;
}

// ADMIN: Upload images directly to Neon
export async function uploadProductImages(req, res) {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please select at least one image.",
      });
    }

    await ensureImageTable();

    const results = [];

    for (const file of req.files) {
      if (!file.mimetype?.startsWith("image/")) {
        return res.status(400).json({
          success: false,
          message: "Only image files are allowed.",
        });
      }

      if (file.size > MAX_FILE_SIZE) {
        return res.status(400).json({
          success: false,
          message: "Each image must be below 8 MB.",
        });
      }

      const saved = await pool.query(
        `INSERT INTO uploaded_images
         (original_name, mime_type, image_data)
         VALUES ($1, $2, $3)
         RETURNING id`,
        [
          file.originalname,
          file.mimetype,
          file.buffer,
        ]
      );

      const id = saved.rows[0].id;
      const url = getImageUrl(req, id);

      results.push({
        id,
        url,
        original_name: file.originalname,
      });
    }

    return res.status(200).json({
      success: true,
      message: `${results.length} image(s) uploaded successfully.`,
      images: results,
      urls: results.map((item) => item.url),
    });
  } catch (error) {
    console.error("Neon image upload error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to save images in database.",
      error:
        process.env.NODE_ENV === "development"
          ? error.message
          : undefined,
    });
  }
}

// PUBLIC: Serve image from Neon
export async function getProductImage(req, res) {
  try {
    await ensureImageTable();

    const { imageId } = req.params;

    if (!/^\d+$/.test(imageId)) {
      return res.status(400).send("Invalid image ID.");
    }

    const result = await pool.query(
      `SELECT mime_type, image_data
       FROM uploaded_images
       WHERE id = $1`,
      [imageId]
    );

    if (!result.rows.length) {
      return res.status(404).send("Image not found.");
    }

    const image = result.rows[0];

    res.setHeader("Content-Type", image.mime_type);
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    res.setHeader("X-Content-Type-Options", "nosniff");

    return res.send(image.image_data);
  } catch (error) {
    console.error("Get database image error:", error);
    return res.status(500).send("Unable to load image.");
  }
}

// ADMIN: Get all products
export async function getProducts(req, res) {
  try {
    const result = await pool.query(
      `SELECT * FROM products ORDER BY created_at DESC`
    );

    return res.json({
      success: true,
      products: result.rows,
    });
  } catch (error) {
    console.error("Get products error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch products.",
    });
  }
}

// PUBLIC: Get active products
export async function getPublicProducts(req, res) {
  try {
    const result = await pool.query(
      `SELECT *
       FROM products
       WHERE LOWER(COALESCE(status, 'active')) = 'active'
       ORDER BY created_at DESC`
    );

    return res.json({
      success: true,
      products: result.rows,
    });
  } catch (error) {
    console.error("Get public products error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch products.",
    });
  }
}

// ADMIN: Add product
export async function addProduct(req, res) {
  try {
    const validationError = validateProduct(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const {
      name,
      description = "",
      category = "Sarees",
      price,
      discount_percentage = 0,
      stock = 0,
      status = "active",
    } = req.body;

    const images = getImagesFromBody(req.body);
    const image = images[0] || "";

    const result = await pool.query(
      `INSERT INTO products
       (name, description, category, price,
        discount_percentage, stock, image, images,
        status, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9,NOW())
       RETURNING *`,
      [
        String(name).trim(),
        description,
        category,
        validNumber(price),
        validNumber(discount_percentage),
        validNumber(stock),
        image,
        JSON.stringify(images),
        status,
      ]
    );

    return res.status(201).json({
      success: true,
      message: "Product added successfully.",
      product: result.rows[0],
    });
  } catch (error) {
    console.error("Add product error:", error);

    return res.status(500).json({
      success: false,
      message: "Product could not be added.",
      error:
        process.env.NODE_ENV === "development"
          ? error.message
          : undefined,
    });
  }
}

// ADMIN: Update product
export async function updateProduct(req, res) {
  try {
    const { id } = req.params;

    const existing = await pool.query(
      "SELECT * FROM products WHERE id = $1",
      [id]
    );

    if (!existing.rows.length) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    const validationError = validateProduct(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const oldProduct = existing.rows[0];

    const {
      name,
      description = "",
      category = "Sarees",
      price,
      discount_percentage = 0,
      stock = 0,
      status = "active",
    } = req.body;

    const imagesProvided =
      Object.prototype.hasOwnProperty.call(req.body, "images") ||
      Object.prototype.hasOwnProperty.call(req.body, "image");

    const oldImages = parseImageList(oldProduct.images);

    const images = imagesProvided
      ? getImagesFromBody(req.body)
      : oldImages.length
        ? oldImages
        : parseImageList([oldProduct.image]);

    const image = images[0] || "";

    const result = await pool.query(
      `UPDATE products
       SET name=$1, description=$2, category=$3,
           price=$4, discount_percentage=$5,
           stock=$6, image=$7, images=$8::jsonb,
           status=$9
       WHERE id=$10
       RETURNING *`,
      [
        String(name).trim(),
        description,
        category,
        validNumber(price),
        validNumber(discount_percentage),
        validNumber(stock),
        image,
        JSON.stringify(images),
        status,
        id,
      ]
    );

    return res.json({
      success: true,
      message: "Product updated successfully.",
      product: result.rows[0],
    });
  } catch (error) {
    console.error("Update product error:", error);

    return res.status(500).json({
      success: false,
      message: "Product update failed.",
      error:
        process.env.NODE_ENV === "development"
          ? error.message
          : undefined,
    });
  }
}

// ADMIN: Delete product
export async function deleteProduct(req, res) {
  try {
    const { id } = req.params;

    const result = await pool.query(
      "DELETE FROM products WHERE id = $1 RETURNING id",
      [id]
    );

    if (!result.rows.length) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    return res.json({
      success: true,
      message: "Product deleted successfully.",
    });
  } catch (error) {
    console.error("Delete product error:", error);

    return res.status(500).json({
      success: false,
      message: "Product could not be deleted.",
    });
  }
}
