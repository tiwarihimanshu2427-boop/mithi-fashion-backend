
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Plus, Search, Pencil, Trash2, X, RefreshCw,
  Download, Upload, Image as ImageIcon, Package,
  CheckCircle2, AlertCircle, Percent, Boxes,
  Link as LinkIcon, Images, FolderOpen, LoaderCircle
} from "lucide-react";

import "./AdminProducts.css";

const API = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const MAX_IMAGES = 3;
const MAX_BULK_UPLOAD = 30;
const MAX_FILE_SIZE = 8 * 1024 * 1024;

const CATEGORIES = [
  "Sarees",
  "Suits",
  "Lehengas",
  "Kurtis",
  "Anarkali",
  "Accessories",
];

const emptyProduct = {
  name: "",
  description: "",
  category: "Sarees",
  price: "",
  discount_percentage: "0",
  stock: "0",
  status: "active",
};

function getToken() {
  return (
    sessionStorage.getItem("jc_admin_token") ||
    localStorage.getItem("jc_admin_token") ||
    localStorage.getItem("adminToken") ||
    localStorage.getItem("token") ||
    ""
  );
}

// Convert database image paths into complete URLs
function resolveImageUrl(url) {
  if (!url || typeof url !== "string") return "";

  if (/^https?:\/\//i.test(url)) {
    return url;
  }

  if (url.startsWith("/")) {
    return `${API}${url}`;
  }

  return "";
}

function getImages(product) {
  let images = [];

  try {
    images = Array.isArray(product.images)
      ? product.images
      : JSON.parse(product.images || "[]");
  } catch {
    images = [];
  }

  if (!Array.isArray(images)) {
    images = [];
  }

  if (!images.length && product.image) {
    images = [product.image];
  }

  return images
    .filter(url => typeof url === "string")
    .map(resolveImageUrl)
    .filter(Boolean)
    .slice(0, MAX_IMAGES);
}

function sellingPrice(product) {
  const price = Number(product.price || 0);
  const discount = Number(product.discount_percentage || 0);

  return price - (price * discount) / 100;
}

function money(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

async function apiRequest(path, options = {}) {
  const token = getToken();

  if (!token) {
    throw new Error("Admin token missing. Please login again.");
  }

  const headers = {
    ...options.headers,
    Authorization: `Bearer ${token}`,
  };

  if (
    options.body &&
    !(options.body instanceof FormData) &&
    !headers["Content-Type"]
  ) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(`${API}${path}`, {
    ...options,
    headers,
  });

  const responseText = await response.text();

  let data;

  try {
    data = responseText ? JSON.parse(responseText) : {};
  } catch {
    throw new Error("Server returned an invalid response.");
  }

  if (response.status === 401) {
    sessionStorage.removeItem("jc_admin_token");
    localStorage.removeItem("jc_admin_token");

    throw new Error(
      data.message || "Admin session expired. Please login again."
    );
  }

  if (!response.ok || data.success === false) {
    throw new Error(
      data.message || `Request failed (${response.status})`
    );
  }

  return data;
}

function parseCSVLine(line) {
  const values = [];
  let current = "";
  let insideQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (char === '"' && line[i + 1] === '"') {
      current += '"';
      i++;
    } else if (char === '"') {
      insideQuotes = !insideQuotes;
    } else if (char === "," && !insideQuotes) {
      values.push(current);
      current = "";
    } else {
      current += char;
    }
  }

  values.push(current);

  return values;
}

export default function AdminProducts() {
  const [products, setProducts] = useState([]);

  const [form, setForm] = useState(emptyProduct);
  const [images, setImages] = useState([]);
  const [imageInput, setImageInput] = useState("");

  const [uploadedLibrary, setUploadedLibrary] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const singleFileRef = useRef(null);
  const bulkFileRef = useRef(null);

  async function loadProducts() {
    try {
      setLoading(true);
      setError("");

      const data = await apiRequest("/api/admin/products");

      setProducts(
        Array.isArray(data.products) ? data.products : []
      );
    } catch (err) {
      setError(err.message || "Products load nahi ho paye.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  function openAdd() {
    setEditingId(null);
    setForm({ ...emptyProduct });
    setImages([]);
    setImageInput("");
    setUploadedLibrary([]);
    setError("");
    setNotice("");
    setShowForm(true);
  }

  function openEdit(product) {
    setEditingId(product.id);

    setForm({
      name: product.name || "",
      description: product.description || "",
      category: product.category || "Sarees",
      price: product.price ?? "",
      discount_percentage: product.discount_percentage ?? "0",
      stock: product.stock ?? "0",
      status: product.status || "active",
    });

    setImages(getImages(product));
    setImageInput("");
    setUploadedLibrary([]);
    setError("");
    setNotice("");
    setShowForm(true);
  }

  function closeForm() {
    if (saving || uploading) return;

    setShowForm(false);
    setEditingId(null);
    setForm({ ...emptyProduct });
    setImages([]);
    setImageInput("");
    setUploadedLibrary([]);
    setError("");
  }

  function updateField(event) {
    const { name, value } = event.target;

    setForm(previous => ({
      ...previous,
      [name]: value,
    }));
  }

  function addImageUrl() {
    const url = imageInput.trim();

    if (!url) {
      setError("Image URL enter karo.");
      return;
    }

    if (!/^https?:\/\/.+/i.test(url)) {
      setError("Valid image URL https:// se start hona chahiye.");
      return;
    }

    if (images.includes(url)) {
      setError("Ye image already added hai.");
      return;
    }

    if (images.length >= MAX_IMAGES) {
      setError("Maximum 3 images allowed hain.");
      return;
    }

    setImages(previous => [...previous, url]);
    setImageInput("");
    setError("");
  }

  function removeImage(index) {
    setImages(previous =>
      previous.filter((_, i) => i !== index)
    );
  }

  function addLibraryImage(url) {
    if (images.includes(url)) {
      setError("Ye image gallery mein already hai.");
      return;
    }

    if (images.length >= MAX_IMAGES) {
      setError("Gallery mein maximum 3 images allowed hain.");
      return;
    }

    setImages(previous => [...previous, url]);
    setError("");
  }

  // Upload images directly into Neon database
  async function uploadImages(fileList, mode = "gallery") {
    const files = Array.from(fileList || []);

    if (!files.length) return;

    if (files.length > MAX_BULK_UPLOAD) {
      setError(
        `Ek baar mein maximum ${MAX_BULK_UPLOAD} images upload kar sakte hain.`
      );
      return;
    }

    const invalid = files.find(
      file => !file.type.startsWith("image/")
    );

    if (invalid) {
      setError("Only image files allowed hain.");
      return;
    }

    const tooLarge = files.find(
      file => file.size > MAX_FILE_SIZE
    );

    if (tooLarge) {
      setError("Har image ka size maximum 8 MB hona chahiye.");
      return;
    }

    try {
      setUploading(true);
      setError("");
      setNotice("");

      const formData = new FormData();

      files.forEach(file => {
        formData.append("images", file);
      });

      const data = await apiRequest(
        "/api/admin/products/upload-images",
        {
          method: "POST",
          body: formData,
        }
      );

      const urls = Array.isArray(data.urls)
        ? data.urls.map(resolveImageUrl).filter(Boolean)
        : (data.images || [])
            .map(item => resolveImageUrl(item.url))
            .filter(Boolean);

      if (!urls.length) {
        throw new Error(
          "Upload successful hua, lekin image URLs nahi mile."
        );
      }

      setUploadedLibrary(previous => [
        ...new Set([...previous, ...urls]),
      ]);

      if (mode === "gallery") {
        setImages(previous => {
          const combined = [...previous, ...urls];

          return [
            ...new Set(combined),
          ].slice(0, MAX_IMAGES);
        });

        setNotice(
          `${urls.length} image(s) Neon database mein upload ho gayi.`
        );
      } else {
        setNotice(
          `${urls.length} images database mein upload ho gayi. Library se product gallery mein select karein.`
        );
      }
    } catch (err) {
      setError(err.message || "Image upload failed.");
    } finally {
      setUploading(false);

      if (singleFileRef.current) {
        singleFileRef.current.value = "";
      }

      if (bulkFileRef.current) {
        bulkFileRef.current.value = "";
      }
    }
  }

  async function downloadImage(url, index) {
    try {
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error("Image download blocked.");
      }

      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);

      const link = document.createElement("a");

      link.href = objectUrl;
      link.download = `mithi-fashion-image-${index + 1}.jpg`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(objectUrl);
    } catch {
      window.open(url, "_blank", "noopener,noreferrer");

      setError(
        "Direct download blocked. Image new tab mein open ki gayi hai."
      );
    }
  }

  async function saveProduct(event) {
    event.preventDefault();

    if (!form.name.trim()) {
      setError("Product name required hai.");
      return;
    }

    if (
      form.price === "" ||
      !Number.isFinite(Number(form.price)) ||
      Number(form.price) < 0
    ) {
      setError("Valid product price enter karo.");
      return;
    }

    if (
      !Number.isFinite(Number(form.discount_percentage)) ||
      Number(form.discount_percentage) < 0 ||
      Number(form.discount_percentage) > 100
    ) {
      setError("Discount 0 se 100 ke beech hona chahiye.");
      return;
    }

    if (
      !Number.isInteger(Number(form.stock)) ||
      Number(form.stock) < 0
    ) {
      setError("Stock valid whole number hona chahiye.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const payload = {
        name: form.name.trim(),
        description: form.description,
        category: form.category,
        price: Number(form.price),
        discount_percentage: Number(
          form.discount_percentage || 0
        ),
        stock: Number(form.stock || 0),
        status: form.status,
        image: images[0] || "",
        images: images.slice(0, MAX_IMAGES),
      };

      const path = editingId
        ? `/api/admin/products/${editingId}`
        : "/api/admin/products";

      await apiRequest(path, {
        method: editingId ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });

      setNotice(
        editingId
          ? "Product successfully updated."
          : "Product successfully added."
      );

      setShowForm(false);
      setEditingId(null);
      setForm({ ...emptyProduct });
      setImages([]);
      setImageInput("");
      setUploadedLibrary([]);

      await loadProducts();
    } catch (err) {
      setError(err.message || "Product save nahi ho paya.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteProduct(id) {
    if (
      !window.confirm(
        "Are you sure you want to delete this product?"
      )
    ) {
      return;
    }

    try {
      setError("");

      await apiRequest(`/api/admin/products/${id}`, {
        method: "DELETE",
      });

      setNotice("Product deleted successfully.");

      await loadProducts();
    } catch (err) {
      setError(err.message || "Product delete nahi ho paya.");
    }
  }

  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const term = search.toLowerCase();

      const matchesSearch =
        String(product.name || "").toLowerCase().includes(term) ||
        String(product.category || "").toLowerCase().includes(term);

      const matchesCategory =
        categoryFilter === "All" ||
        product.category === categoryFilter;

      const matchesStatus =
        statusFilter === "All" ||
        String(product.status || "").toLowerCase() ===
          statusFilter.toLowerCase();

      return (
        matchesSearch &&
        matchesCategory &&
        matchesStatus
      );
    });
  }, [products, search, categoryFilter, statusFilter]);

  const stats = useMemo(() => ({
    total: products.length,

    active: products.filter(
      p => String(p.status).toLowerCase() === "active"
    ).length,

    lowStock: products.filter(
      p => Number(p.stock) <= 5
    ).length,

    discounted: products.filter(
      p => Number(p.discount_percentage) > 0
    ).length,
  }), [products]);

  function exportCSV() {
    const headers = [
      "id",
      "name",
      "description",
      "category",
      "price",
      "discount_percentage",
      "stock",
      "status",
      "image",
      "images",
    ];

    const rows = products.map(p => [
      p.id,
      p.name,
      p.description,
      p.category,
      p.price,
      p.discount_percentage,
      p.stock,
      p.status,
      p.image || "",
      JSON.stringify(getImages(p)),
    ]);

    const csv = [headers, ...rows]
      .map(row =>
        row.map(value =>
          `"${String(value ?? "").replace(/"/g, '""')}"`
        ).join(",")
      )
      .join("\n");

    const blob = new Blob(
      [csv],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "mithi-fashion-products.csv";
    link.click();

    URL.revokeObjectURL(url);
  }

  async function importCSV(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    try {
      const text = await file.text();
      const lines = text.split(/\r?\n/).filter(Boolean);

      if (lines.length < 2) {
        throw new Error("CSV file empty hai.");
      }

      const headers = parseCSVLine(lines[0]).map(h =>
        h.trim().replace(/^"|"$/g, "")
      );

      const getValue = (row, key) => {
        const index = headers.indexOf(key);

        return index >= 0
          ? (row[index] || "")
          : "";
      };

      let imported = 0;

      for (const line of lines.slice(1)) {
        const row = parseCSVLine(line);

        let imageList = [];

        try {
          imageList = JSON.parse(
            getValue(row, "images") || "[]"
          );
        } catch {
          imageList = [];
        }

        const image = getValue(row, "image");

        if (!imageList.length && image) {
          imageList = [image];
        }

        const payload = {
          name: getValue(row, "name"),
          description: getValue(row, "description"),
          category: getValue(row, "category") || "Sarees",
          price: Number(getValue(row, "price") || 0),
          discount_percentage: Number(
            getValue(row, "discount_percentage") || 0
          ),
          stock: Number(getValue(row, "stock") || 0),
          status: getValue(row, "status") || "active",
          image: imageList[0] || image || "",
          images: imageList.slice(0, MAX_IMAGES),
        };

        if (!payload.name.trim()) continue;

        await apiRequest("/api/admin/products", {
          method: "POST",
          body: JSON.stringify(payload),
        });

        imported++;
      }

      setNotice(
        `${imported} products imported successfully.`
      );

      await loadProducts();
    } catch (err) {
      setError(err.message || "CSV import failed.");
    } finally {
      event.target.value = "";
    }
  }

  return (
    <div className="admin-products">

      {/* HEADER */}

      <div className="ap-topbar">
        <div>
          <span className="ap-eyebrow">
            MITHI FASHION / INVENTORY
          </span>

          <h1>Products</h1>

          <p>
            Manage your collection, pricing and product visibility.
          </p>
        </div>

        <div className="ap-heading-actions">
          <button
            className="ap-btn ap-btn-light"
            onClick={loadProducts}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            className="ap-btn ap-btn-light"
            onClick={exportCSV}
          >
            <Download size={16} />
            Export CSV
          </button>

          <label className="ap-btn ap-btn-light ap-file-label">
            <Upload size={16} />
            Import CSV

            <input
              type="file"
              accept=".csv"
              onChange={importCSV}
              hidden
            />
          </label>

          <button
            className="ap-btn ap-btn-primary"
            onClick={openAdd}
          >
            <Plus size={17} />
            Add Product
          </button>
        </div>
      </div>

      {/* ALERTS */}

      {notice && (
        <div className="ap-alert ap-success">
          <CheckCircle2 size={17} />

          <span>{notice}</span>

          <button onClick={() => setNotice("")}>
            <X size={15} />
          </button>
        </div>
      )}

      {error && !showForm && (
        <div className="ap-alert ap-error">
          <AlertCircle size={17} />

          <span>{error}</span>

          <button onClick={() => setError("")}>
            <X size={15} />
          </button>
        </div>
      )}

      {/* STATISTICS */}

      <div className="ap-stats">

        <div className="ap-stat-card">
          <span className="ap-stat-icon wine">
            <Package size={19} />
          </span>

          <small>Total Products</small>
          <strong>{stats.total}</strong>
        </div>

        <div className="ap-stat-card">
          <span className="ap-stat-icon success">
            <CheckCircle2 size={19} />
          </span>

          <small>Active Products</small>
          <strong>{stats.active}</strong>
        </div>

        <div className="ap-stat-card">
          <span className="ap-stat-icon warning">
            <Boxes size={19} />
          </span>

          <small>Low Stock</small>
          <strong>{stats.lowStock}</strong>
        </div>

        <div className="ap-stat-card">
          <span className="ap-stat-icon gold">
            <Percent size={19} />
          </span>

          <small>On Discount</small>
          <strong>{stats.discounted}</strong>
        </div>

      </div>

      {/* FILTERS */}

      <div className="ap-toolbar">

        <div className="ap-search">
          <Search size={17} />

          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search products or categories..."
          />
        </div>

        <select
          value={categoryFilter}
          onChange={e => setCategoryFilter(e.target.value)}
        >
          <option value="All">All Categories</option>

          {CATEGORIES.map(category => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
        >
          <option value="All">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>

      </div>

      {/* PRODUCTS TABLE */}

      <div className="ap-table-wrap">
        <table className="ap-table">

          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Price</th>
              <th>Discount</th>
              <th>Stock</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>

            {loading ? (
              <tr>
                <td colSpan="7" className="ap-table-empty">
                  Loading products...
                </td>
              </tr>
            ) : filteredProducts.length === 0 ? (
              <tr>
                <td colSpan="7" className="ap-table-empty">
                  No products found.
                </td>
              </tr>
            ) : (
              filteredProducts.map(product => {
                const gallery = getImages(product);

                return (
                  <tr key={product.id}>

                    <td>
                      <div className="ap-product-cell">

                        {gallery[0] ? (
                          <img
                            src={gallery[0]}
                            alt={product.name}
                          />
                        ) : (
                          <div className="ap-no-image">
                            <ImageIcon size={20} />
                          </div>
                        )}

                        <div>
                          <strong>{product.name}</strong>
                          <small>#{product.id}</small>
                        </div>

                      </div>
                    </td>

                    <td>{product.category}</td>

                    <td>
                      <strong>
                        {money(sellingPrice(product))}
                      </strong>

                      {Number(product.discount_percentage) > 0 && (
                        <small className="ap-old-price">
                          {money(product.price)}
                        </small>
                      )}
                    </td>

                    <td>
                      {Number(product.discount_percentage) > 0
                        ? `${product.discount_percentage}%`
                        : "—"}
                    </td>

                    <td>
                      <span
                        className={
                          Number(product.stock) <= 5
                            ? "ap-stock-low"
                            : "ap-stock"
                        }
                      >
                        {product.stock}
                      </span>
                    </td>

                    <td>
                      <span
                        className={
                          String(product.status).toLowerCase() === "active"
                            ? "ap-status-active"
                            : "ap-status-inactive"
                        }
                      >
                        {product.status || "Active"}
                      </span>
                    </td>

                    <td>
                      <div className="ap-row-actions">

                        <button
                          title="Edit product"
                          onClick={() => openEdit(product)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          title="Delete product"
                          className="ap-delete"
                          onClick={() => deleteProduct(product.id)}
                        >
                          <Trash2 size={16} />
                        </button>

                      </div>
                    </td>

                  </tr>
                );
              })
            )}

          </tbody>
        </table>
      </div>

      {/* PRODUCT MODAL */}

      {showForm && (
        <div
          className="ap-modal-backdrop"
          onMouseDown={closeForm}
        >

          <div
            className="ap-modal"
            onMouseDown={e => e.stopPropagation()}
          >

            <div className="ap-modal-head">

              <div>
                <span className="ap-eyebrow">
                  PRODUCT MANAGEMENT
                </span>

                <h2>
                  {editingId ? "Edit Product" : "Add New Product"}
                </h2>

                <p>
                  Enter product details and manage product images.
                </p>
              </div>

              <button
                className="ap-close"
                onClick={closeForm}
              >
                <X size={20} />
              </button>

            </div>

            {error && (
              <div className="ap-alert ap-error">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={saveProduct}>

              {/* PRODUCT DETAILS */}

              <div className="ap-form-grid">

                <label>
                  Product Name *

                  <input
                    name="name"
                    value={form.name}
                    onChange={updateField}
                    placeholder="Enter product name"
                    required
                  />
                </label>

                <label>
                  Category *

                  <select
                    name="category"
                    value={form.category}
                    onChange={updateField}
                  >
                    {CATEGORIES.map(category => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Price (₹) *

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    name="price"
                    value={form.price}
                    onChange={updateField}
                    required
                  />
                </label>

                <label>
                  Discount (%)

                  <input
                    type="number"
                    min="0"
                    max="100"
                    name="discount_percentage"
                    value={form.discount_percentage}
                    onChange={updateField}
                  />
                </label>

                <label>
                  Stock Quantity

                  <input
                    type="number"
                    min="0"
                    step="1"
                    name="stock"
                    value={form.stock}
                    onChange={updateField}
                  />
                </label>

                <label>
                  Product Status

                  <select
                    name="status"
                    value={form.status}
                    onChange={updateField}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </label>

              </div>

              <label className="ap-full-field">
                Description

                <textarea
                  name="description"
                  rows="4"
                  value={form.description}
                  onChange={updateField}
                  placeholder="Write product description..."
                />
              </label>

              {/* IMAGE GALLERY */}

              <div className="ap-gallery-section">

                <div className="ap-gallery-heading">

                  <div>
                    <strong>Product Image Gallery</strong>

                    <small>
                      Upload images or paste URLs.
                      Maximum 3 images per product.
                    </small>
                  </div>

                  <span>
                    {images.length}/{MAX_IMAGES}
                  </span>

                </div>

                {/* UPLOAD BUTTONS */}

                <div className="ap-upload-actions">

                  <button
                    type="button"
                    className="ap-upload-card"
                    onClick={() => singleFileRef.current?.click()}
                    disabled={uploading}
                  >
                    <Upload size={21} />

                    <strong>Upload Images</strong>

                    <small>Choose from your computer</small>
                  </button>

                  <button
                    type="button"
                    className="ap-upload-card"
                    onClick={() => bulkFileRef.current?.click()}
                    disabled={uploading}
                  >
                    <Images size={21} />

                    <strong>Bulk Upload</strong>

                    <small>Upload up to 30 images</small>
                  </button>

                  <input
                    ref={singleFileRef}
                    type="file"
                    accept="image/*"
                    multiple
                    hidden
                    onChange={e =>
                      uploadImages(e.target.files, "gallery")
                    }
                  />

                  <input
                    ref={bulkFileRef}
                    type="file"
                    accept="image/*"
                    multiple
                    hidden
                    onChange={e =>
                      uploadImages(e.target.files, "library")
                    }
                  />

                </div>

                {uploading && (
                  <div className="ap-upload-progress">
                    <LoaderCircle
                      size={17}
                      className="ap-spin"
                    />

                    Uploading images to Neon Database...
                  </div>
                )}

                {/* IMAGE URL */}

                <div className="ap-url-title">
                  <LinkIcon size={16} />
                  <strong>Add Image Using URL</strong>
                </div>

                <div className="ap-image-url-row">

                  <input
                    value={imageInput}
                    onChange={e => setImageInput(e.target.value)}
                    placeholder="https://example.com/product-image.jpg"
                    onKeyDown={e => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addImageUrl();
                      }
                    }}
                  />

                  <button
                    type="button"
                    className="ap-btn ap-btn-primary"
                    onClick={addImageUrl}
                    disabled={images.length >= MAX_IMAGES}
                  >
                    <Plus size={16} />
                    Add URL
                  </button>

                </div>

                {/* SELECTED IMAGES */}

                <div className="ap-gallery-subheading">
                  <strong>Selected Product Images</strong>

                  <small>
                    First image will be the main image.
                  </small>
                </div>

                <div className="ap-gallery-grid">

                  {images.map((url, index) => (
                    <div
                      className="ap-gallery-image"
                      key={`${url}-${index}`}
                    >

                      <img
                        src={url}
                        alt={`Product ${index + 1}`}
                      />

                      <span>
                        {index === 0
                          ? "Main Image"
                          : `Image ${index + 1}`}
                      </span>

                      <div className="ap-image-controls">

                        <button
                          type="button"
                          title="Download image"
                          onClick={() => downloadImage(url, index)}
                        >
                          <Download size={14} />
                        </button>

                        <button
                          type="button"
                          title="Remove image"
                          onClick={() => removeImage(index)}
                        >
                          <X size={15} />
                        </button>

                      </div>

                    </div>
                  ))}

                  {images.length === 0 && (
                    <div className="ap-gallery-empty">
                      <ImageIcon size={25} />

                      <span>
                        No product images selected yet.
                      </span>
                    </div>
                  )}

                </div>

                {/* UPLOADED IMAGE LIBRARY */}

                {uploadedLibrary.length > 0 && (
                  <div className="ap-library">

                    <div className="ap-gallery-subheading">

                      <strong>
                        <FolderOpen size={15} />
                        Uploaded Image Library
                      </strong>

                      <small>
                        {uploadedLibrary.length} uploaded image(s)
                      </small>

                    </div>

                    <div className="ap-library-grid">

                      {uploadedLibrary.map((url, index) => {
                        const selected = images.includes(url);
                        const full = images.length >= MAX_IMAGES;

                        return (
                          <div
                            className="ap-library-item"
                            key={`${url}-${index}`}
                          >

                            <img
                              src={url}
                              alt={`Uploaded ${index + 1}`}
                            />

                            <button
                              type="button"
                              disabled={selected || full}
                              onClick={() => addLibraryImage(url)}
                            >
                              {selected ? (
                                <>
                                  <CheckCircle2 size={13} />
                                  Added
                                </>
                              ) : (
                                <>
                                  <Plus size={13} />
                                  Add to gallery
                                </>
                              )}
                            </button>

                            <button
                              type="button"
                              className="ap-library-download"
                              title="Download image"
                              onClick={() => downloadImage(url, index)}
                            >
                              <Download size={13} />
                            </button>

                          </div>
                        );
                      })}

                    </div>
                  </div>
                )}

                <p className="ap-image-note">
                  Images are stored in your Neon PostgreSQL database.
                  Only selected images are linked with this product.
                </p>

              </div>

              {/* PRICE PREVIEW */}

              {form.price !== "" && (
                <div className="ap-price-preview">

                  <span>Customer selling price</span>

                  <strong>
                    {money(
                      Number(form.price) -
                      (
                        Number(form.price) *
                        Number(form.discount_percentage || 0)
                      ) / 100
                    )}
                  </strong>

                </div>
              )}

              {/* FOOTER */}

              <div className="ap-modal-footer">

                <button
                  type="button"
                  className="ap-btn ap-btn-light"
                  onClick={closeForm}
                  disabled={saving || uploading}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="ap-btn ap-btn-primary"
                  disabled={saving || uploading}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update Product"
                      : "Save Product"}
                </button>

              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
