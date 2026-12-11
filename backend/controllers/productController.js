import Product from "../models/Product.js";
import { demoStore, newId } from "../store/demoStore.js";
import ApiError from "../utils/ApiError.js";
import slugify from "slugify";
import crypto from "node:crypto";

const sortMap = {
  price_asc: { price: 1 },
  price_desc: { price: -1 },
  newest: { createdAt: -1 },
  popular: { soldCount: -1 },
  rating: { rating: -1 },
  discount: { discountPercentage: -1 },
};
const parseBool = (value) => value === true || value === "true";

function matchDemo(p, q) {
  if (!p.active && !parseBool(q.includeInactive)) return false;
  if (q.ids && !String(q.ids).split(",").includes(String(p._id))) return false;
  const text = (q.search || "").toLowerCase();
  if (
    text &&
    ![
      p.name,
      p.category,
      p.brand,
      p.sku,
      ...(p.tags || []),
      ...(p.variants || []).map((v) => v.sku),
    ]
      .join(" ")
      .toLowerCase()
      .includes(text)
  )
    return false;
  if (q.category && p.category !== q.category) return false;
  if (q.brand && !String(q.brand).split(",").includes(p.brand)) return false;
  if (q.minPrice && p.price < Number(q.minPrice)) return false;
  if (q.maxPrice && p.price > Number(q.maxPrice)) return false;
  if (q.rating && p.rating < Number(q.rating)) return false;
  if (q.inStock === "true" && p.stockQuantity < 1) return false;
  if (q.discount === "true" && p.discountPercentage < 1) return false;
  if (q.featured && p.featured !== parseBool(q.featured)) return false;
  if (q.bestSeller && p.bestSeller !== parseBool(q.bestSeller)) return false;
  if (q.newArrival && p.newArrival !== parseBool(q.newArrival)) return false;
  return true;
}
function demoSort(items, sort) {
  const [key, dir] = Object.entries(sortMap[sort] || sortMap.popular)[0];
  return items.sort(
    (a, b) => (a[key] > b[key] ? 1 : a[key] < b[key] ? -1 : 0) * dir,
  );
}

export async function listProducts(req, res) {
  const page = Math.max(1, Number(req.query.page) || 1),
    limit = Math.min(100, Math.max(1, Number(req.query.limit) || 12));
  let items, total;
  if (req.app.locals.demoMode) {
    const all = demoSort(
      demoStore.products.filter((p) => matchDemo(p, req.query)),
      req.query.sort,
    );
    total = all.length;
    items = all.slice((page - 1) * limit, page * limit);
  } else {
    const q = {};
    if (!parseBool(req.query.includeInactive)) q.active = true;
    if (req.query.ids) q._id = { $in: req.query.ids.split(",") };
    if (req.query.search) q.$text = { $search: req.query.search };
    if (req.query.category) q.category = req.query.category;
    if (req.query.brand) q.brand = { $in: req.query.brand.split(",") };
    if (req.query.minPrice || req.query.maxPrice) {
      q.price = {};
      if (req.query.minPrice) q.price.$gte = Number(req.query.minPrice);
      if (req.query.maxPrice) q.price.$lte = Number(req.query.maxPrice);
    }
    if (req.query.rating) q.rating = { $gte: Number(req.query.rating) };
    if (req.query.inStock === "true") q.stockQuantity = { $gt: 0 };
    if (req.query.discount === "true") q.discountPercentage = { $gt: 0 };
    ["featured", "bestSeller", "newArrival"].forEach((k) => {
      if (req.query[k] !== undefined) q[k] = parseBool(req.query[k]);
    });
    [items, total] = await Promise.all([
      Product.find(q)
        .sort(sortMap[req.query.sort] || sortMap.popular)
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Product.countDocuments(q),
    ]);
  }
  res.json({
    success: true,
    products: items,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
}

export async function getProduct(req, res) {
  let product;
  if (req.app.locals.demoMode)
    product = demoStore.products.find(
      (p) => (p.slug === req.params.id || p._id === req.params.id) && p.active,
    );
  else
    product = await Product.findOne({
      $or: [
        { slug: req.params.id },
        ...(req.params.id.match(/^[0-9a-fA-F]{24}$/)
          ? [{ _id: req.params.id }]
          : []),
      ],
      active: true,
    }).lean();
  if (!product) throw new ApiError(404, "Product not found.");
  res.json({ success: true, product });
}
export async function getAdminProduct(req, res) {
  const product = req.app.locals.demoMode
    ? demoStore.products.find((p) => p._id === req.params.id)
    : await Product.findById(req.params.id).lean();
  if (!product) throw new ApiError(404, "Product not found.");
  res.json({ success: true, product });
}
export async function suggestions(req, res) {
  const term = (req.query.q || "").trim();
  if (term.length < 2) return res.json({ success: true, suggestions: [] });
  let rows;
  if (req.app.locals.demoMode)
    rows = demoStore.products
      .filter((p) => matchDemo(p, { search: term }))
      .slice(0, 6);
  else
    rows = await Product.find({ $text: { $search: term }, active: true })
      .select("name slug images price category")
      .limit(6)
      .lean();
  res.json({
    success: true,
    suggestions: rows.map(({ _id, name, slug, images, price, category }) => ({
      _id,
      name,
      slug,
      image: images?.[0],
      price,
      category,
    })),
  });
}
export async function relatedProducts(req, res) {
  const current = req.query.exclude;
  let all;
  if (req.app.locals.demoMode)
    all = demoStore.products
      .filter(
        (p) =>
          p.active && p.category === req.query.category && p._id !== current,
      )
      .slice(0, 4);
  else
    all = await Product.find({
      active: true,
      category: req.query.category,
      _id: { $ne: current },
    })
      .sort({ soldCount: -1 })
      .limit(4)
      .lean();
  res.json({ success: true, products: all });
}

function generateParentSku(category = "PRODUCT") {
  const code =
    String(category)
      .split(/\s+/)
      .map((word) => word[0])
      .join("")
      .replace(/[^A-Z0-9]/gi, "")
      .toUpperCase()
      .slice(0, 5) || "PRD";
  return `PE-${code}-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;
}
function normalizeProductData(body, { demoMode = false, fallbackSku } = {}) {
  const data = { ...body };
  data.slug = slugify(data.slug || data.name, { lower: true, strict: true });
  data.sku = String(data.sku || fallbackSku || generateParentSku(data.category))
    .trim()
    .toUpperCase();
  data.price = Number(data.price || 0);
  data.originalPrice = Number(data.originalPrice || data.price || 0);
  data.stockQuantity = Number(data.stockQuantity || 0);
  data.variants = Array.isArray(data.variants)
    ? data.variants.map((variant, index) => ({
        ...variant,
        _id: variant._id || (demoMode ? newId("variant") : undefined),
        label: String(variant.label || "").trim(),
        sku: String(
          variant.sku || `${data.sku}-V${String(index + 1).padStart(2, "0")}`,
        )
          .trim()
          .toUpperCase(),
        price: Number(variant.price || 0),
        originalPrice: Number(variant.originalPrice || variant.price || 0),
        stockQuantity: Number(variant.stockQuantity || 0),
        active: variant.active !== false,
      }))
    : [];
  if (data.variants.length) {
    const enabled = data.variants.filter((v) => v.active !== false);
    const sellable = enabled.filter((v) => v.price > 0);
    if (
      data.active !== false &&
      (!enabled.length || sellable.length !== enabled.length)
    )
      throw new ApiError(
        400,
        "Every active variant needs a selling price greater than ₹0 before publishing.",
      );
    const priced = sellable.length ? sellable : enabled;
    data.price = priced.length ? Math.min(...priced.map((v) => v.price)) : 0;
    data.originalPrice = priced.length
      ? Math.min(...priced.map((v) => v.originalPrice || v.price))
      : 0;
    data.stockQuantity = enabled.reduce((sum, v) => sum + v.stockQuantity, 0);
  } else if (data.active !== false && data.price <= 0)
    throw new ApiError(
      400,
      "Selling price must be greater than ₹0 before publishing.",
    );
  data.discountPercentage =
    data.originalPrice > data.price
      ? Math.round((1 - data.price / data.originalPrice) * 100)
      : 0;
  return data;
}

export async function createProduct(req, res) {
  const data = normalizeProductData(req.body, {
    demoMode: req.app.locals.demoMode,
  });
  if (req.app.locals.demoMode) {
    if (
      demoStore.products.some((p) => p.sku === data.sku || p.slug === data.slug)
    )
      throw new ApiError(409, "SKU or slug already exists.");
    const p = {
      ...data,
      _id: newId("product"),
      rating: Number(data.rating || 0),
      reviewCount: 0,
      reviews: [],
      soldCount: 0,
      active: data.active !== false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    demoStore.products.unshift(p);
    return res.status(201).json({ success: true, product: p });
  }
  const p = await Product.create(data);
  res.status(201).json({ success: true, product: p });
}
export async function updateProduct(req, res) {
  let p;
  if (req.app.locals.demoMode) {
    p = demoStore.products.find((x) => x._id === req.params.id);
    if (!p) throw new ApiError(404, "Product not found.");
    const data = normalizeProductData(req.body, {
      demoMode: true,
      fallbackSku: p.sku,
    });
    const conflict = demoStore.products.find(
      (x) => x._id !== p._id && (x.sku === data.sku || x.slug === data.slug),
    );
    if (conflict) throw new ApiError(409, "SKU or slug already exists.");
    Object.assign(p, data, { updatedAt: new Date().toISOString() });
  } else {
    const existing = await Product.findById(req.params.id).select("sku");
    if (!existing) throw new ApiError(404, "Product not found.");
    const data = normalizeProductData(req.body, { fallbackSku: existing.sku });
    p = await Product.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true,
    });
  }
  res.json({ success: true, product: p });
}
export async function deleteProduct(req, res) {
  if (req.app.locals.demoMode) {
    const p = demoStore.products.find((x) => x._id === req.params.id);
    if (!p) throw new ApiError(404, "Product not found.");
    p.active = false;
  } else {
    const p = await Product.findByIdAndUpdate(
      req.params.id,
      { active: false },
      { new: true },
    );
    if (!p) throw new ApiError(404, "Product not found.");
  }
  res.json({ success: true, message: "Product archived successfully." });
}
