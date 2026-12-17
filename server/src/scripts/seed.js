/**
 * Loads the original website's products, portfolio projects and blog posts, so the new site starts
 * with the same content. Safe to run again: a section that already has records is left alone.
 *
 *   npm run seed                 Content, plus (development only) an admin with a random password
 *                                that is printed once, when no admin exists yet.
 *   npm run seed -- --no-admin   Content only. Create the admin with "npm run admin:create".
 */
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { env } from '../config/env.js';
import { CATEGORY_SEED } from '../constants/index.js';
import { AdminUser, BlogPost, BusinessSetting, PortfolioProject, Product, ProductCategory } from '../models/index.js';
import { listNumbering } from '../services/numbering.service.js';
import { storeFile } from '../services/storage.service.js';
import { uniqueSlug } from '../utils/slug.js';
import { zonedMidnight } from '../utils/timezone.js';

const dir = new URL('../seed/', import.meta.url);
const readJson = async (name) => JSON.parse(await fs.readFile(new URL(`${name}.json`, dir), 'utf8'));
const MIMES = { png: 'image/png', jpg: 'image/jpeg' };

async function storeImage(name, folder) {
  const buffer = await fs.readFile(new URL(`images/${name}`, dir));
  return storeFile({ buffer, size: buffer.length, originalname: name, mimetype: MIMES[name.split('.').pop()] }, { folder });
}

async function seedCategories() {
  for (const { slug, ...rest } of CATEGORY_SEED) {
    await ProductCategory.updateOne({ slug }, { $setOnInsert: { slug, ...rest } }, { upsert: true });
  }
  return new Map((await ProductCategory.find({ parent: null }).lean()).map((c) => [c.slug, c._id]));
}

async function seedProducts(categories) {
  const items = await readJson('products');
  for (const [slug, category] of categories) {
    const own = items.filter((p) => p.category === slug);
    if (!own.length || (await Product.exists({ category }))) continue;
    for (const { image, ...item } of own) {
      await Product.create({ ...item, category, images: image ? [await storeImage(image, 'products')] : [] });
    }
    console.log(`✔ ${own.length} products: ${slug}`);
  }
}

async function seedPortfolio() {
  if (await PortfolioProject.exists({})) return;
  const items = await readJson('portfolio');
  for (const { image, ...item } of items) {
    await PortfolioProject.create({ ...item, image: await storeImage(image, 'portfolio'), isPublished: true });
  }
  console.log(`✔ ${items.length} portfolio projects`);
}

async function seedBlog() {
  if (await BlogPost.exists({})) return;
  const items = await readJson('blog');
  for (const { image, publishedAt, ...item } of items) {
    await BlogPost.create({
      ...item,
      slug: await uniqueSlug(BlogPost, item.title),
      image: await storeImage(image, 'blog'),
      isPublished: true,
      publishedAt: zonedMidnight(...publishedAt.split('-').map(Number)),
    });
  }
  console.log(`✔ ${items.length} blog posts`);
}

async function seedAdmin() {
  if (await AdminUser.exists({})) return;
  if (env.isProduction || process.argv.includes('--no-admin')) {
    console.log('No admin account yet. Run "npm run admin:create" to make one.');
    return;
  }
  const password = `${crypto.randomBytes(12).toString('base64url')}a1`;
  await AdminUser.create({ username: 'admin', password });
  console.log(`✔ Admin for local use. Username: admin   Password (shown only once): ${password}`);
}

async function main() {
  await connectDatabase();
  await BusinessSetting.getSingleton();
  await listNumbering();
  const categories = await seedCategories();
  await seedProducts(categories);
  await seedPortfolio();
  await seedBlog();
  await seedAdmin();
  console.log('Done.');
}

main()
  .catch((err) => {
    console.error('Seeding failed:', err);
    process.exitCode = 1;
  })
  .finally(disconnectDatabase);
