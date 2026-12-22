import type {
  AtmospherePhoto,
  CoffeeBeanItem,
  CoffeeMenuItem,
  Order,
  SatisfactionRating,
  ShopInfo,
  ShopReview,
  UserAccount,
} from '../types/coffee';

export const GENERATED_IMAGES = {
  heroCafe: '/src/assets/images/hero_cafe_interior_1797908912598.jpg',
  roasteryBar: '/src/assets/images/atmosphere_roastery_bar_1797908913853.jpg',
  gardenCorner: '/src/assets/images/atmosphere_garden_corner_1797908914876.jpg',
  dirtyCoffee: '/src/assets/images/coffee_signature_dirty_1797908914297.jpg',
  yuzuEspresso: '/src/assets/images/coffee_yuzu_espresso_1797908915568.jpg',
  beansBag: '/src/assets/images/beans_single_origin_bag_1797908916217.jpg',
};

export const INITIAL_SHOP_INFO: ShopInfo = {
  id: 'zuzacoffee-flagship',
  name: 'ZUZACOFFEE',
  subtitle: 'โรงคั่วกาแฟพิเศษ และสโลว์บาร์ยามเช้า',
  storyTitle: 'คั่วสดใหม่ทุกเช้า คัดสรรเมล็ดจากดอยสูงและแหล่งปลูกชั้นนำทั่วโลก',
  storyBody:
    'ZUZACOFFEE เกิดจากความตั้งใจที่จะชะลอจังหวะชีวิตในเมืองให้ช้าลงด้วยกาแฟคุณภาพ เราคัดเลือกเมล็ดอาราบิก้าจากเกษตรกรภาคเหนือของไทยควบคู่กับไมโครล็อตจากเอธิโอเปียและโคลอมเบีย คั่วแบบ Small-Batch ทุกสัปดาห์เพื่อให้ได้กลิ่นหอมซับซ้อนและรสชาติที่ใสสะอาดในทุกแก้ว',
  heroImage: GENERATED_IMAGES.heroCafe,
  address: '48 ซอยอารีย์ 4 (ฝั่งเหนือ) แขวงสามเสนใน เขตพญาไท กรุงเทพมหานคร 10400',
  hours: 'เปิดบริการทุกวัน 07:30 – 18:30 น.',
  phone: '02-094-8219',
  email: 'hello.zuzacoffee@gmail.com',
  instagram: '@zuzacoffee',
  promptPayId: '089-456-7890',
  promptPayAccountName: 'บจก. ซูซ่าคอฟฟี่ โรสเตอรี่',
};

export const INITIAL_ATMOSPHERE_PHOTOS: AtmospherePhoto[] = [
  {
    id: 'atm-1',
    title: 'โถงบาร์ไม้โอ๊คและแสงธรรมชาติยามเช้า',
    caption: 'พื้นที่บาร์เปิดโล่งที่ออกแบบให้แสงแดดยามเช้าลอดผ่านกระจกสูง ชมบาริสต้าสกัดเอสเปรสโซ่และดริปอย่างใกล้ชิด',
    area: 'Main Espresso Bar',
    imageUrl: GENERATED_IMAGES.heroCafe,
    orderIndex: 1,
  },
  {
    id: 'atm-2',
    title: 'สโลว์บาร์และกาต้มทองแดงดริปมือ',
    caption: 'มุมชงกาแฟฟิลเตอร์สำหรับคนรักรสชาติซับซ้อน พร้อมบาริสต้าแนะนำโปรไฟล์เมล็ดตามความชอบเฉพาะตัว',
    area: 'Slow Bar Counter',
    imageUrl: GENERATED_IMAGES.roasteryBar,
    orderIndex: 2,
  },
  {
    id: 'atm-3',
    title: 'มุมสงบข้างหน้าต่างและต้นมะกอก',
    caption: 'โต๊ะไม้โอ๊คสีอ่อนริมม่านลินิน เหมาะสำหรับการอ่านหนังสือ ทำงานเบาๆ หรือจิบกาแฟคู่กับความเงียบสงบ',
    area: 'Window Nook',
    imageUrl: GENERATED_IMAGES.gardenCorner,
    orderIndex: 3,
  },
];

export const INITIAL_REVIEWS: ShopReview[] = [
  {
    id: 'rev-1',
    authorName: 'ณัฐณิชา วรโชติ',
    authorRole: 'สถาปนิก · กรุงเทพฯ',
    rating: 5,
    comment:
      'แสงในร้านสวยเหมือนอยู่เกียวโตจริงๆ ค่ะ สั่ง ZUZA Dirty แล้วประทับใจมาก นมเย็นจัดตัดกับช็อตเอสเปรสโซ่หอมถั่วคาราเมล กดสั่งล่วงหน้าแล้วมารับที่ร้านสะดวกมาก',
    visitDate: '12 ธ.ค. 2569',
    featured: true,
  },
  {
    id: 'rev-2',
    authorName: 'ปพนธ์ สุขสวัสดิ์',
    authorRole: 'นักออกแบบผลิตภัณฑ์',
    rating: 5,
    comment:
      'บาริสต้าอธิบายคาแรกเตอร์เมล็ดละเอียดมาก ผมซื้อเมล็ด Ethiopia Yirgacheffe กลับไปดริปที่บ้าน กลิ่นดอกมะลิกับพีชชัดมาก คั่วใหม่ไม่เกิน 3 วันจริงๆ',
    visitDate: '8 ธ.ค. 2569',
    featured: true,
  },
  {
    id: 'rev-3',
    authorName: 'กัญญารัตน์ ธีระพงศ์',
    authorRole: 'เจ้าของสตูดิโอเซรามิก',
    rating: 5,
    comment:
      'Yuzu Espresso Tonic สดชื่นแบบไม่หวานแหลม ชอบระบบแจ้งเตือนเสียงตอนกาแฟเสร็จ ไม่ต้องคอยชะเง้อดูหน้าเคาน์เตอร์ บรรยากาศร้านสงบและสะอาดมาก',
    visitDate: '3 ธ.ค. 2569',
    featured: true,
  },
];

export const INITIAL_COFFEE_MENU: CoffeeMenuItem[] = [
  {
    id: 'cof-1',
    name: 'ซูซ่า เดอร์ตี้ (ZUZA Dirty)',
    englishName: 'Signature Chilled Milk & Ristretto',
    category: 'Signature',
    price: 145,
    description:
      'ช็อตริสเทรตโต้สกัดเข้มข้นจากเมล็ดเฮาส์เบลนด์ราดลงบนนมสดแช่เย็นจัดในแก้วฟลูต ให้สัมผัสนุ่มละมุนและกลิ่นคาราเมลคั่วหอมยาวนาน',
    tastingNotes: 'Toffee · Roasted Hazelnut · Velvety Cream',
    imageUrl: GENERATED_IMAGES.dirtyCoffee,
    available: true,
  },
  {
    id: 'cof-2',
    name: 'ยูซุ เอสเปรสโซ่ โทนิค',
    englishName: 'Yuzu Espresso Tonic',
    category: 'Signature',
    price: 155,
    description:
      'เอสเปรสโซ่คั่วกลาง-อ่อนผสานน้ำส้มยูซุแท้จากญี่ปุ่นและโทนิควอเตอร์ซ่าละเอียด เสิร์ฟพร้อมส้มอบแห้งและไทม์สด สดชื่นกระปรี้กระเปร่า',
    tastingNotes: 'Yuzu Peel · Sparkling Citrus · Honey Finish',
    imageUrl: GENERATED_IMAGES.yuzuEspresso,
    available: true,
  },
  {
    id: 'cof-3',
    name: 'สโลว์บาร์ ดริปดอยปางขอน',
    englishName: 'Hand-Poured V60 Single Origin',
    category: 'Slow Bar',
    price: 160,
    description:
      'กาแฟดริปมือจากเมล็ดอาราบิก้าดอยปางขอน เชียงราย สกัดด้วยอุณหภูมิ 92°C เผยความหวานฉ่ำของผลไม้เมืองร้อนและอาฟเตอร์เทสต์สะอาด',
    tastingNotes: 'White Peach · Jasmine · Cane Sugar',
    imageUrl: GENERATED_IMAGES.roasteryBar,
    available: true,
  },
  {
    id: 'cof-4',
    name: 'คาราเมล โอ๊ต ลาเต้เย็น',
    englishName: 'Salted Caramel Oat Latte',
    category: 'Espresso',
    price: 140,
    description:
      'เอสเปรสโซ่ดับเบิ้ลช็อตผสานนมข้าวโอ๊ตบาริสต้าและซอสคาราเมลเค็มโฮมเมด หวานพอดี หอมมันแบบ Plant-Based',
    tastingNotes: 'Sea Salt Caramel · Oat Malt · Smooth Cocoa',
    imageUrl: GENERATED_IMAGES.dirtyCoffee,
    available: true,
  },
  {
    id: 'cof-5',
    name: 'อเมริกาโน่คั่วกลาง เฮาส์เบลนด์',
    englishName: 'ZUZACOFFEE House Americano',
    category: 'Espresso',
    price: 110,
    description:
      'กาแฟดำบาลานซ์ดี ดื่มง่ายทุกวัน มีบอดี้กำลังดี ผสมผสานเมล็ดไทยและบราซิลให้กลิ่นช็อกโกแลตนมและอัลมอนด์อบ',
    tastingNotes: 'Milk Chocolate · Almond · Clean Body',
    imageUrl: GENERATED_IMAGES.gardenCorner,
    available: true,
  },
  {
    id: 'cof-6',
    name: 'โคลด์บริว ยูซุ ฮันนี่',
    englishName: '18-Hour Yuzu Honey Cold Brew',
    category: 'Slow Bar',
    price: 150,
    description:
      'กาแฟสกัดเย็นนาน 18 ชั่วโมงเพื่อความนุ่มลึกไร้ความขมฝาด เติมความหอมด้วยน้ำผึ้งดอกลำไยและเปลือกยูซุสด',
    tastingNotes: 'Wildflower Honey · Bergamot · Silky Smooth',
    imageUrl: GENERATED_IMAGES.yuzuEspresso,
    available: true,
  },
];

export const INITIAL_COFFEE_BEANS: CoffeeBeanItem[] = [
  {
    id: 'bean-1',
    name: 'Ethiopia Yirgacheffe Worka',
    variety: 'Arabica Heirloom (Washed)',
    origin: 'Gedeb, Yirgacheffe · Ethiopia',
    roastLevel: 'คั่วอ่อน (Light)',
    packSize: '200g',
    price: 420,
    tastingNotes: 'Jasmine Blossom · White Peach · Earl Grey Tea',
    imageUrl: GENERATED_IMAGES.beansBag,
    inStock: true,
  },
  {
    id: 'bean-2',
    name: 'Colombia Huila Pink Bourbon',
    variety: 'Pink Bourbon (Honey Process)',
    origin: 'Huila · Colombia',
    roastLevel: 'คั่วกลาง (Medium)',
    packSize: '250g',
    price: 460,
    tastingNotes: 'Ripe Berry · Caramelized Sugar · Crisp Blood Orange',
    imageUrl: GENERATED_IMAGES.beansBag,
    inStock: true,
  },
  {
    id: 'bean-3',
    name: 'Doi Pangkhon Micro-Lot',
    variety: 'Arabica Catimor & Typica (Washed)',
    origin: 'ดอยปางขอน จ.เชียงราย · ประเทศไทย',
    roastLevel: 'คั่วกลาง (Medium)',
    packSize: '250g',
    price: 340,
    tastingNotes: 'Honeycomb · Red Apple · Roasted Macadamia',
    imageUrl: GENERATED_IMAGES.roasteryBar,
    inStock: true,
  },
  {
    id: 'bean-4',
    name: 'ZUZACOFFEE Midnight Espresso Blend',
    variety: 'Thai Arabica + Brazil Cerrado',
    origin: 'เชียงใหม่ ไทย & Minas Gerais บราซิล',
    roastLevel: 'คั่วเข้ม (Dark)',
    packSize: '500g',
    price: 580,
    tastingNotes: 'Dark Chocolate 70% · Toasted Hazelnut · Thick Crema',
    imageUrl: GENERATED_IMAGES.beansBag,
    inStock: true,
  },
];

export const INITIAL_USERS: UserAccount[] = [
  {
    id: 'usr-customer-1',
    email: 'zuzacoffee.customer@gmail.com',
    name: 'พิมชนก แสงอรุณ',
    role: 'customer',
    verified: true,
    createdAt: '2026-11-15T09:00:00.000Z',
  },
  {
    id: 'usr-staff-1',
    email: 'barista.staff@gmail.com',
    name: 'ธีรภัทร บาริสต้า',
    role: 'staff',
    verified: true,
    createdAt: '2026-10-01T08:00:00.000Z',
  },
  {
    id: 'usr-admin-1',
    email: 'admin.zuzacoffee@gmail.com',
    name: 'ผู้ดูแลระบบ ZUZACOFFEE',
    role: 'admin',
    verified: true,
    createdAt: '2026-09-01T08:00:00.000Z',
  },
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ord-seed-1',
    orderNumber: 'ZUZA-1001',
    userId: 'usr-customer-1',
    customerEmail: 'zuzacoffee.customer@gmail.com',
    customerName: 'พิมชนก แสงอรุณ',
    items: [
      {
        id: 'ci-seed-1',
        productId: 'cof-1',
        type: 'coffee',
        name: 'ซูซ่า เดอร์ตี้ (ZUZA Dirty)',
        price: 145,
        quantity: 1,
        imageUrl: GENERATED_IMAGES.dirtyCoffee,
        optionLabel: 'เย็น · สูตรต้นตำรับ',
      },
    ],
    fulfillmentType: 'pickup',
    subtotal: 145,
    deliveryFee: 0,
    total: 145,
    paymentPaidAt: '2026-12-20T09:15:00.000Z',
    status: 'completed',
    alertTriggeredAt: '2026-12-20T09:22:00.000Z',
    receivedAt: '2026-12-20T09:25:00.000Z',
    satisfactionScore: 10,
    satisfactionComment: 'กาแฟหอมมาก แจ้งเตือนเร็วและบาริสต้าบริการดีเยี่ยม',
    createdAt: '2026-12-20T09:15:00.000Z',
  },
];

export const INITIAL_SATISFACTION_RATINGS: SatisfactionRating[] = [
  {
    id: 'sat-seed-1',
    orderId: 'ord-seed-1',
    orderNumber: 'ZUZA-1001',
    customerEmail: 'zuzacoffee.customer@gmail.com',
    customerName: 'พิมชนก แสงอรุณ',
    score: 10,
    comment: 'กาแฟหอมมาก แจ้งเตือนเร็วและบาริสต้าบริการดีเยี่ยม',
    createdAt: '2026-12-20T09:26:00.000Z',
  },
  {
    id: 'sat-seed-2',
    orderId: 'ord-seed-0',
    orderNumber: 'ZUZA-1000',
    customerEmail: 'natt.coffee@gmail.com',
    customerName: 'ณัฐพล ใจดี',
    score: 9,
    comment: 'เมล็ดคั่วสดใหม่ แพ็กเกจจัดส่งปลอดภัยและส่งไวมากครับ',
    createdAt: '2026-12-19T14:10:00.000Z',
  },
];
