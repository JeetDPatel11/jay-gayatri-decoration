export function slugify(value: string) {
  const slug = value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return slug || "folder";
}

export async function uniqueSlug(
  base: string,
  exists: (slug: string) => Promise<boolean>,
) {
  const root = slugify(base);
  if (!(await exists(root))) {
    return root;
  }

  let index = 2;
  while (await exists(`${root}-${index}`)) {
    index += 1;
  }
  return `${root}-${index}`;
}
