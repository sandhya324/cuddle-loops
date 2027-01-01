const mongoose = require("mongoose");
require("dotenv").config();

const Product = require("./models/Product");

// Existing Petal & Purl products

const products = [
  {
    id: 1,
    name: "Crochet Flower Bouquet",
    category: "Bouquets",
    price: 1299,
    material: "Cotton Yarn",
    stock: 12,
    size: "24cm X 20cm",
    image: "img_2",
    description:
      "A charming handmade crochet flower bouquet crafted with soft cotton yarn. These everlasting blooms add a cozy, thoughtful touch to your home or make a beautiful gift for someone special.",
  },
  {
    id: 2,
    name: "Pink Rose Bouquet",
    category: "Bouquets",
    price: 1599,
    material: "Cotton Yarn",
    stock: 8,
    size: "20cm X 18cm",
    image: "img_3",
    description:
      "A delicate bouquet of handmade crochet roses in soft pink tones. Carefully stitched with love, these forever flowers are perfect for gifting, decorating, or keeping a little floral sweetness around.",
  },
  {
    id: 3,
    name: "Crochet Heart Coasters",
    category: "Home Decor",
    price: 499,
    material: "Acrylic Yarn",
    stock: 20,
    size: "16cm",
    image: "img_5",
    description:
      "Cute heart-shaped crochet coasters designed to bring a little warmth to your table. Made with durable acrylic yarn, they are perfect for everyday use or as a sweet handmade gift.",
  },
  {
    id: 4,
    name: "Cute Crochet Fox Plushie",
    category: "Toys",
    price: 899,
    color: "Brown",
    material: "Soft Yarn",
    stock: 10,
    size: "20cm",
    image: "img_16",
    description:
      "A cuddly little crochet fox made with soft yarn and careful stitching. With its adorable details and cozy feel, this handmade plushie makes a lovely companion or thoughtful gift.",
  },
  {
    id: 5,
    name: "Pink Bow Keychain",
    category: "Keychains",
    price: 499,
    material: "Wool Blend",
    stock: 5,
    size: "6cm X 8cm",
    image: "img_4",
    description:
      "A sweet handmade keychain finished with a charming pink bow. Lightweight and cute, it adds a playful touch to your keys, bags, pouches, or backpacks.",
  },
  {
    id: 6,
    name: "Crochet Bow Strawberry Keychain",
    category: "Keychains",
    price: 399,
    material: "Cotton Yarn",
    stock: 30,
    size: "6cm X 8cm",
    image: "img_7",
    description:
      "A tiny crochet strawberry paired with a cute bow, handmade with soft cotton yarn. Perfect for adding a fun little pop of handmade charm to your everyday essentials.",
  },
  {
    id: 7,
    name: "Crochet Strawberry Plant Decor",
    category: "Home Decor",
    price: 549,
    material: "Cotton Yarn",
    stock: 18,
    size: "14cm X 10cm",
    image: "img_9",
    description:
      "A playful crochet strawberry plant decoration that brings a cheerful handmade touch to your space. A lovely little piece for desks, shelves, bedside tables, or gifting.",
  },
  {
    id: 8,
    name: "Crochet White Bunny",
    category: "Toys",
    price: 699,
    material: "Soft Yarn",
    stock: 14,
    size: "14cm X 12cm",
    image: "img_12",
    description:
      "A soft white crochet bunny with an adorable, cozy design. Handmade with gentle yarn and lots of care, this little bunny makes a sweet companion for children and bunny lovers alike.",
  },
  {
    id: 9,
    name: "Crochet Lavender Heart",
    category: "Home Decor",
    price: 299,
    material: "Cotton Yarn",
    stock: 9,
    size: "20cm",
    image: "img_10",
    description:
      "A beautiful crochet heart decoration inspired by soft lavender tones. Carefully handmade with cotton yarn, it makes a lovely decorative piece or a heartfelt gift for someone special.",
  },
  {
    id: 10,
    name: "Crochet Baby Blanket",
    category: "Home Decor",
    price: 1999,
    material: "Baby Soft Yarn",
    stock: 7,
    size: "30cm X 36cm",
    image: "img_6",
    description:
      "A cozy handmade crochet baby blanket made with soft, gentle yarn. Designed to keep little ones warm and comfortable while adding a lovely handcrafted touch to their nursery.",
  },
  {
    id: 11,
    name: "Sunflower Crochet Bouquet",
    category: "Bouquets",
    price: 1499,
    material: "Cotton Yarn",
    stock: 11,
    size: "22cm X 18cm",
    image: "img_1",
    description:
      "A cheerful crochet sunflower bouquet, handmade with soft cotton yarn. These everlasting blooms bring a sunny touch to your home or make a thoughtful gift for someone special.",
  },
  {
    id: 12,
    name: "Crochet Lily Bouquet",
    category: "Bouquets",
    price: 1399,
    material: "Cotton Yarn",
    stock: 13,
    size: "20cm X 18cm",
    image: "img_15",
    description: "A delicate crochet lily bouquet, carefully handmade with soft cotton yarn. These everlasting blooms add a touch of elegance to your home or make a beautiful gift for someone special.",
  },
  {
    id: 13,
    name: "Cute Paw Print Keychain",
    category: "Keychains",
    price: 399,
    material: "Cotton Yarn",
    stock: 25,
    size: "6cm X 8cm",
    image: "img_18",
    description:
      "A tiny crochet keychain featuring a cute paw print design. Handmade with soft cotton yarn, it's perfect for animal lovers and adds a playful touch to your keys or bags.",
  }
];

// Insert products into MongoDB
async function seedProducts() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected!");

    // Insert or update products without creating duplicates
    const result = await Product.bulkWrite(
      products.map((product) => ({
        updateOne: {
          filter: { name: product.name },
          update: { $set: product },
          upsert: true,
        },
      })),
    );

    console.log("Products inserted/updated successfully!");

    console.log("New products:", result.upsertedCount);
    console.log("Updated products:", result.modifiedCount);
  } catch (error) {
    console.log("Error inserting products:", error.message);
  } finally {
    // Close database connection
    await mongoose.disconnect();
  }
}

// Execute function
seedProducts();
