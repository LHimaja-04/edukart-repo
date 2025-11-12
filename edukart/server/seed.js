import './config/db.js';
import Product from './models/Product.js';

async function seed() {
  const data = [
    { title:'Algorithms 101 (E-Book)', desc:'Intro with quizzes', price:199, category:'Books', img:'https://picsum.photos/seed/algos101/640/400', rating:4.6 },
    { title:'System Design Primer (PDF)', desc:'Scalable systems', price:299, category:'Books', img:'https://picsum.photos/seed/sysdesign/640/400', rating:4.5 },
    { title:'Drawing Kit – Starter', desc:'Pencils + Sketchbook', price:149, category:'Drawing', img:'https://picsum.photos/seed/drawkit/640/400', rating:4.2 },
    { title:'CS Instruments Box', desc:'Breadboard + sensors', price:499, category:'Instruments', img:'https://picsum.photos/seed/instruments/640/400', rating:4.1 }
  ];
  
  await Product.deleteMany({});
  await Product.insertMany(data);
  console.log('Seeded products:', data.length);
  process.exit(0);
}

seed().catch(err => {
  console.error('Seeding error:', err);
  process.exit(1);
});
