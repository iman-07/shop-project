require("dotenv").config();
const bcrypt = require("bcryptjs");
const { nanoid } = require("nanoid");
const db = require("./index");

function run() {
  const adminEmail = process.env.ADMIN_EMAIL || "admin@shop.local";
  const adminPassword = process.env.ADMIN_PASSWORD || "admin12345";

  const existingAdmin = db.prepare("SELECT id FROM users WHERE role = 'admin' LIMIT 1").get();
  if (!existingAdmin) {
    const hash = bcrypt.hashSync(adminPassword, 10);
    db.prepare(
      "INSERT INTO users (id, email, passwordHash, name, role) VALUES (?, ?, ?, ?, 'admin')"
    ).run(nanoid(), adminEmail, hash, "Администратор");
    console.log(`Создан админ: ${adminEmail} / ${adminPassword}`);
  } else {
    console.log("Админ уже существует, пропускаю.");
  }

  const categoryCount = db.prepare("SELECT COUNT(*) as c FROM categories").get().c;
  if (categoryCount === 0) {
    const categories = ["Электроника", "Одежда", "Дом и сад", "Красота", "Спорт"];
    const insertCat = db.prepare("INSERT INTO categories (id, name) VALUES (?, ?)");
    const catIds = {};
    for (const name of categories) {
      const id = nanoid();
      insertCat.run(id, name);
      catIds[name] = id;
    }

    const insertProduct = db.prepare(`
      INSERT INTO products (id, title, description, price, oldPrice, categoryId, stock, images)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const demoProducts = [
      {
        title: "Беспроводные наушники Aero X1",
        description: "Активное шумоподавление, 30 часов автономной работы, быстрая зарядка.",
        price: 7990,
        oldPrice: 9990,
        category: "Электроника",
        stock: 24,
        images: ["https://picsum.photos/seed/aero-x1/800/800", "https://picsum.photos/seed/aero-x1-2/800/800"],
      },
      {
        title: "Умные часы Pulse 2",
        description: "Пульсометр, GPS, влагозащита, до 10 дней автономности.",
        price: 12490,
        oldPrice: null,
        category: "Электроника",
        stock: 12,
        images: ["https://picsum.photos/seed/pulse-2/800/800"],
      },
      {
        title: "Куртка ветрозащитная Nord",
        description: "Лёгкая мембранная куртка для города и походов.",
        price: 5490,
        oldPrice: 6990,
        category: "Одежда",
        stock: 30,
        images: ["https://picsum.photos/seed/nord-jacket/800/800"],
      },
      {
        title: "Кроссовки Trail Runner",
        description: "Амортизирующая подошва, дышащая сетка, для бега и города.",
        price: 6290,
        oldPrice: null,
        category: "Спорт",
        stock: 18,
        images: ["https://picsum.photos/seed/trail-runner/800/800"],
      },
      {
        title: "Настольная лампа Lumo",
        description: "Регулируемая цветовая температура, USB-C зарядка, минималистичный дизайн.",
        price: 2890,
        oldPrice: 3490,
        category: "Дом и сад",
        stock: 40,
        images: ["https://picsum.photos/seed/lumo-lamp/800/800"],
      },
      {
        title: "Набор кистей для макияжа Silk 10",
        description: "10 кистей из синтетического волокна, кейс в комплекте.",
        price: 1690,
        oldPrice: null,
        category: "Красота",
        stock: 55,
        images: ["https://picsum.photos/seed/silk-brushes/800/800"],
      },
      {
        title: "Термокружка Vacu 450",
        description: "Держит тепло 12 часов, нержавеющая сталь, объём 450 мл.",
        price: 1290,
        oldPrice: 1590,
        category: "Дом и сад",
        stock: 60,
        images: ["https://picsum.photos/seed/vacu-cup/800/800"],
      },
      {
        title: "Рюкзак городской Carry 20L",
        description: "Отделение для ноутбука 15\", водоотталкивающая ткань.",
        price: 3990,
        oldPrice: null,
        category: "Одежда",
        stock: 22,
        images: ["https://picsum.photos/seed/carry-backpack/800/800"],
      },
    ];

    for (const p of demoProducts) {
      insertProduct.run(
        nanoid(),
        p.title,
        p.description,
        p.price,
        p.oldPrice,
        catIds[p.category],
        p.stock,
        JSON.stringify(p.images)
      );
    }
    console.log(`Добавлено категорий: ${categories.length}, товаров: ${demoProducts.length}`);
  } else {
    console.log("Категории уже есть, пропускаю сидирование товаров.");
  }

  const bannerCount = db.prepare("SELECT COUNT(*) as c FROM banners").get().c;
  if (bannerCount === 0) {
    const insertBanner = db.prepare(`
      INSERT INTO banners (id, title, subtitle, imageUrl, linkUrl, placement, isActive, sortOrder)
      VALUES (?, ?, ?, ?, ?, ?, 1, ?)
    `);
    insertBanner.run(
      nanoid(),
      "Лето -20% на электронику",
      "Только до конца месяца",
      "https://picsum.photos/seed/banner-summer/1600/500",
      "/catalog?category=Электроника",
      "home_top",
      0
    );
    insertBanner.run(
      nanoid(),
      "Новая коллекция обуви",
      "Уже в каталоге",
      "https://picsum.photos/seed/banner-shoes/1600/500",
      "/catalog?category=Спорт",
      "home_top",
      1
    );
    console.log("Добавлены демо-баннеры.");
  }
}

run();
