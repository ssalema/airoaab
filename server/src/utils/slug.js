export const slugify = (text) =>
  text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/, '') || 'item';

/** A slug no other document of the model uses: "title", then "title-2", "title-3"… */
export async function uniqueSlug(Model, text, excludeId = null) {
  const base = slugify(text);
  const used = new Set(
    (await Model.find({ slug: { $regex: `^${base}(-\\d+)?$` }, _id: { $ne: excludeId } }).select('slug').lean()).map((d) => d.slug),
  );
  if (!used.has(base)) return base;
  let n = 2;
  while (used.has(`${base}-${n}`)) n += 1;
  return `${base}-${n}`;
}
