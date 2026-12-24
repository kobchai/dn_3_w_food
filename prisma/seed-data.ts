import { prisma } from "@/lib/prisma";

const TABLE_NUMBERS = [1, 2, 3, 4, 5];

/** In the order they appear on the menu. Prices are in baht. */
const MENU = [
  {
    name: "อาหารจานหลัก",
    menuItems: [
      {
        name: "ผัดไทยกุ้งสด",
        description: "เส้นจันท์ผัดซอสมะขาม กุ้งสด ไข่ และถั่วลิสง",
        price: "120.00",
      },
      {
        name: "ข้าวกะเพราหมูสับไข่ดาว",
        description: "หมูสับผัดใบกะเพราและพริกสด เสิร์ฟพร้อมไข่ดาว",
        price: "75.00",
      },
      {
        name: "แกงเขียวหวานไก่",
        description: "แกงกะทิไก่ มะเขือเปราะ และใบโหระพา",
        price: "95.00",
      },
      { name: "ข้าวผัดปู", price: "139.00" },
    ],
  },
  {
    name: "ของหวาน",
    menuItems: [
      {
        name: "ข้าวเหนียวมะม่วง",
        description: "มะม่วงน้ำดอกไม้กับข้าวเหนียวมูนและน้ำกะทิ",
        price: "89.00",
      },
      { name: "บัวลอยไข่หวาน", price: "59.50" },
    ],
  },
  {
    name: "เครื่องดื่ม",
    menuItems: [
      { name: "ชาไทยเย็น", price: "45.00" },
      { name: "น้ำมะนาวโซดา", price: "49.50" },
      { name: "น้ำเปล่า", price: "15.00" },
    ],
  },
];

/** Adds the sample data. Safe to rerun: existing rows are left alone. */
export async function seed() {
  for (const number of TABLE_NUMBERS) {
    await prisma.table.upsert({
      where: { number },
      update: {},
      create: { number },
    });
  }

  for (const [index, { name, menuItems }] of MENU.entries()) {
    const category = await prisma.category.upsert({
      where: { name },
      update: {},
      create: { name, sortOrder: index + 1 },
    });

    for (const item of menuItems) {
      // Names are not unique in the database, so upsert cannot be used. Any
      // Category counts, in case the item has been moved since.
      const existing = await prisma.menuItem.findFirst({
        where: { name: item.name },
      });
      if (!existing) {
        await prisma.menuItem.create({
          data: { ...item, categoryId: category.id },
        });
      }
    }
  }
}
