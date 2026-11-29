const fs = require('fs');

const categories = [
  { id: 1, name: 'Shoes' },
  { id: 2, name: 'Clothing' },
  { id: 3, name: 'Accessories' },
  { id: 4, name: 'Electronics' }
];

const items = {
  1: [['Running Shoes','running,shoes'], ['Canvas Sneakers','sneakers'], ['Leather Loafers','loafers'], ['Trekking Boots','hiking,boots'], ['Sports Sandals','sandals'], ['Formal Oxfords','oxford,shoes']],
  2: [['Cotton T-Shirt','tshirt'], ['Denim Jacket','denim,jacket'], ['Slim Fit Jeans','jeans'], ['Hooded Sweatshirt','hoodie'], ['Formal Shirt','shirt'], ['Track Pants','sweatpants']],
  3: [['Leather Belt','belt'], ['Sports Cap','cap'], ['Canvas Backpack','backpack'], ['Analog Watch','wristwatch'], ['Sunglasses','sunglasses'], ['Leather Wallet','wallet']],
  4: [['Wireless Earbuds','earbuds'], ['Bluetooth Speaker','speaker'], ['Power Bank','powerbank'], ['Smart Watch','smartwatch'], ['USB-C Charger','charger'], ['Phone Stand','phone']]
};

const products = [];
let id = 1;
for (const cat of categories) {
  items[cat.id].forEach(([name, keyword]) => {
    products.push({
      id,
      name,
      description: `${name} - good quality, comfortable and made to last.`,
      price: 299 + ((id * 137) % 4700),
      categoryId: cat.id,
      image: `https://loremflickr.com/400/300/${keyword}?lock=${id}`
    });
    id++;
  });
}

fs.writeFileSync('db.json', JSON.stringify({ users: [], categories, products, cart: [], orders: [] }, null, 2));
console.log(`db.json created with ${categories.length} categories and ${products.length} products`);