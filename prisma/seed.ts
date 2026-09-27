import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const folders = [
  {
    name: "Wedding",
    slug: "wedding",
    description: "Wedding decoration",
  },
  {
    name: "Reception",
    slug: "reception",
    description: "Reception decoration",
  },
  {
    name: "Engagement",
    slug: "engagement",
    description: "Engagement decoration",
  },
  {
    name: "Haldi",
    slug: "haldi",
    description: "Haldi decoration",
  },
];

async function main() {
  for (const folder of folders) {
    await prisma.folder.upsert({
      where: { slug: folder.slug },
      update: {},
      create: folder,
    });
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
