import "dotenv/config";
import mongoose from "mongoose";

import { connectDB } from "../config/db.js";
import Category from "../models/Category.js";
import { buildRasoiyaCategories } from "../data/rasoiyaCatalog.js";

if (!process.env.MONGO_URI) {
  console.error("MONGO_URI is required.");
  process.exit(1);
}

try {
  await connectDB();

  const categories = buildRasoiyaCategories();

  for (const category of categories) {
    const { _id, ...data } = category;

    await Category.findOneAndUpdate(
      { name: data.name },
      { $set: data },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
        runValidators: true
      }
    );
  }

  console.log(
    `${categories.length} categories imported into ${mongoose.connection.name}. No products or users were changed.`
  );
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}