import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config();

import { PrismaClient, Role, Gender, SportCategory, ProductStatus, CouponType } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting APEXCORE Database Seeding...');

  // 1. Clear existing data in reverse relation order
  console.log('🧹 Cleaning existing tables...');
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.inventoryTransaction.deleteMany();
  await prisma.returnItem.deleteMany();
  await prisma.returnRequest.deleteMany();
  await prisma.reviewImage.deleteMany();
  await prisma.review.deleteMany();
  await prisma.shipment.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.couponUsage.deleteMany();
  await prisma.coupon.deleteMany();
  await prisma.wishlistItem.deleteMany();
  await prisma.wishlist.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.productVariant.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.product.deleteMany();
  await prisma.size.deleteMany();
  await prisma.color.deleteMany();
  await prisma.category.deleteMany();
  await prisma.brand.deleteMany();
  await prisma.address.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.user.deleteMany();

  // 2. Seed Users
  console.log('👤 Seeding Users & Admins...');
  const saltRounds = 10;
  const adminPasswordHash = await bcrypt.hash('Admin@123456', saltRounds);
  const customerPasswordHash = await bcrypt.hash('Customer@123456', saltRounds);

  const admin = await prisma.user.create({
    data: {
      email: 'admin@apexcore.com',
      passwordHash: adminPasswordHash,
      fullName: 'Alex Vance (System Admin)',
      phone: '+84 901 234 567',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&q=80',
      role: Role.ADMIN,
      isActive: true,
      emailVerifiedAt: new Date(),
    },
  });

  const staff = await prisma.user.create({
    data: {
      email: 'staff@apexcore.com',
      passwordHash: adminPasswordHash,
      fullName: 'Marcus Cole (Store Staff)',
      phone: '+84 902 345 678',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80',
      role: Role.STAFF,
      isActive: true,
      emailVerifiedAt: new Date(),
    },
  });

  const customer = await prisma.user.create({
    data: {
      email: 'customer@apexcore.com',
      passwordHash: customerPasswordHash,
      fullName: 'David Nguyen',
      phone: '+84 987 654 321',
      avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&q=80',
      role: Role.CUSTOMER,
      isActive: true,
      emailVerifiedAt: new Date(),
      addresses: {
        create: [
          {
            fullName: 'David Nguyen',
            phone: '0987654321',
            province: 'Thành phố Hồ Chí Minh',
            district: 'Quận 1',
            ward: 'Phường Bến Nghé',
            addressLine: '123 Đường Lê Lợi, Tòa nhà Apex Tower, Tầng 8',
            postalCode: '700000',
            isDefault: true,
          },
          {
            fullName: 'David Nguyen (Office)',
            phone: '0987654321',
            province: 'Thành phố Hồ Chí Minh',
            district: 'Quận 7',
            ward: 'Phường Tân Phong',
            addressLine: '456 Đường Nguyễn Thị Thập',
            postalCode: '700000',
            isDefault: false,
          },
        ],
      },
    },
  });

  // 3. Seed Brands
  console.log('🏷️ Seeding Brands...');
  const brandData = [
    {
      name: 'Nike',
      slug: 'nike',
      logo: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&q=80',
      description: 'Engineered for world-class athletes and everyday runners.',
    },
    {
      name: 'Adidas',
      slug: 'adidas',
      logo: 'https://images.unsplash.com/photo-1518002171953-a080ee817e1f?w=400&q=80',
      description: 'Through sport, we have the power to change lives.',
    },
    {
      name: 'Puma',
      slug: 'puma',
      logo: 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=400&q=80',
      description: 'Forever Faster with precision athletic innovation.',
    },
    {
      name: 'New Balance',
      slug: 'new-balance',
      logo: 'https://images.unsplash.com/photo-1539185441755-769473a23570?w=400&q=80',
      description: 'Fearlessly independent craftsmanship and lifestyle fusion.',
    },
    {
      name: 'Under Armour',
      slug: 'under-armour',
      logo: 'https://images.unsplash.com/photo-1574634534894-89d7576c8259?w=400&q=80',
      description: 'Empowering athletes with high-performance compression & gear.',
    },
    {
      name: 'ASICS',
      slug: 'asics',
      logo: 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=400&q=80',
      description: 'Anima Sana In Corpore Sano - Sound Mind in a Sound Body.',
    },
  ];

  const brands = await Promise.all(
    brandData.map((b) =>
      prisma.brand.create({
        data: b,
      }),
    ),
  );
  const brandMap = new Map(brands.map((b) => [b.slug, b.id]));

  // 4. Seed Categories
  console.log('📂 Seeding Categories...');
  const categoryData = [
    {
      name: 'Running',
      slug: 'running',
      image: 'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?w=800&q=80',
      displayOrder: 1,
    },
    {
      name: 'Football',
      slug: 'football',
      image: 'https://images.unsplash.com/photo-1511886929837-354d827aae26?w=800&q=80',
      displayOrder: 2,
    },
    {
      name: 'Basketball',
      slug: 'basketball',
      image: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=800&q=80',
      displayOrder: 3,
    },
    {
      name: 'Training & Gym',
      slug: 'training',
      image: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=800&q=80',
      displayOrder: 4,
    },
    {
      name: 'Lifestyle & Streetwear',
      slug: 'lifestyle',
      image: 'https://images.unsplash.com/photo-1556906781-9a412961c28c?w=800&q=80',
      displayOrder: 5,
    },
    {
      name: 'Accessories & Equipment',
      slug: 'accessories',
      image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80',
      displayOrder: 6,
    },
  ];

  const categories = await Promise.all(
    categoryData.map((c) =>
      prisma.category.create({
        data: c,
      }),
    ),
  );
  const categoryMap = new Map(categories.map((c) => [c.slug, c.id]));

  // 5. Seed Colors
  console.log('🎨 Seeding Colors...');
  const colorData = [
    { name: 'Core Black', hexCode: '#111111', code: 'BLK' },
    { name: 'Cloud White', hexCode: '#FFFFFF', code: 'WHT' },
    { name: 'Wolf Grey', hexCode: '#71717A', code: 'GRY' },
    { name: 'Crimson Red', hexCode: '#DC2626', code: 'RED' },
    { name: 'Midnight Navy', hexCode: '#1E3A8A', code: 'NVY' },
    { name: 'Volt Lime', hexCode: '#84CC16', code: 'VLT' },
    { name: 'Phantom Sand', hexCode: '#D4D4D8', code: 'SND' },
  ];

  const colors = await Promise.all(
    colorData.map((col) =>
      prisma.color.create({
        data: col,
      }),
    ),
  );
  const colorMap = new Map(colors.map((c) => [c.code, c.id]));

  // 6. Seed Sizes
  console.log('📏 Seeding Sizes...');
  const sizeData = [
    // Shoe sizes
    { name: '39 EU', code: 'EU-39', displayOrder: 1 },
    { name: '40 EU', code: 'EU-40', displayOrder: 2 },
    { name: '41 EU', code: 'EU-41', displayOrder: 3 },
    { name: '42 EU', code: 'EU-42', displayOrder: 4 },
    { name: '43 EU', code: 'EU-43', displayOrder: 5 },
    { name: '44 EU', code: 'EU-44', displayOrder: 6 },
    { name: '45 EU', code: 'EU-45', displayOrder: 7 },
    // Apparel sizes
    { name: 'S', code: 'APP-S', displayOrder: 10 },
    { name: 'M', code: 'APP-M', displayOrder: 11 },
    { name: 'L', code: 'APP-L', displayOrder: 12 },
    { name: 'XL', code: 'APP-XL', displayOrder: 13 },
    { name: 'XXL', code: 'APP-XXL', displayOrder: 14 },
    // Gear sizes
    { name: 'One Size', code: 'ONE-SIZE', displayOrder: 20 },
  ];

  const sizes = await Promise.all(
    sizeData.map((s) =>
      prisma.size.create({
        data: s,
      }),
    ),
  );
  const sizeMap = new Map(sizes.map((s) => [s.code, s.id]));

  // 7. Seed Products & Variants
  console.log('👟 Seeding 32+ Realistic Sports Products & Variants...');

  const rawProducts = [
    // -------------------------------------------------------------
    // RUNNING SHOES & APPAREL
    // -------------------------------------------------------------
    {
      name: 'Apex Carbon Velocity Pro',
      slug: 'apex-carbon-velocity-pro',
      brandSlug: 'nike',
      categorySlug: 'running',
      sport: SportCategory.RUNNING,
      gender: Gender.UNISEX,
      description: 'Engineered for marathon dominance. Features dual-density ZoomX foam infused with a full-length carbon fiber plate for explosive energy return and lightweight propulsion.',
      details: 'Weight: 198g (Size 42) • Offset: 8mm • Full-length carbon plate • AtomKnit 3.0 breathable upper • High-abrasion rubber outsole pods.',
      materials: 'Upper: 100% Recycled AtomKnit Mesh • Midsole: Bio-based Pebax Foam • Outsole: Continental Grip Rubber.',
      basePrice: 5490000,
      salePrice: 4890000,
      isFeatured: true,
      isNew: true,
      type: 'shoe',
      images: [
        'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1000&q=85',
        'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=1000&q=85',
        'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=1000&q=85',
      ],
    },
    {
      name: 'Adidas Adizero Prime X Strung',
      slug: 'adidas-adizero-prime-x-strung',
      brandSlug: 'adidas',
      categorySlug: 'running',
      sport: SportCategory.RUNNING,
      gender: Gender.MEN,
      description: 'Pushing boundaries without limitations. Strung textile upper tuned thread by thread paired with triple layers of Lightstrike Pro cushioning.',
      details: 'Stack height: 50mm • EnergyRods 2.0 carbon infusion • Strung dynamic upper • Continental outsole.',
      materials: 'Upper: Strung Engineered Textile • Midsole: Lightstrike Pro EVA • Outsole: Continental Compound.',
      basePrice: 6200000,
      salePrice: 5500000,
      isFeatured: true,
      isNew: true,
      type: 'shoe',
      images: [
        'https://images.unsplash.com/photo-1587563871167-1ee9c731aefb?w=1000&q=85',
        'https://images.unsplash.com/photo-1518002171953-a080ee817e1f?w=1000&q=85',
      ],
    },
    {
      name: 'ASICS Gel-Kayano 31 Platinum',
      slug: 'asics-gel-kayano-31-platinum',
      brandSlug: 'asics',
      categorySlug: 'running',
      sport: SportCategory.RUNNING,
      gender: Gender.MEN,
      description: 'The pinnacle of adaptive stability. 4D GUIDANCE SYSTEM provides tailored cushioning during long-distance road training sessions.',
      details: 'FF BLAST PLUS ECO cushioning • PureGEL technology in heel • Engineered mesh upper • AHARPLUS rubber outsole.',
      materials: 'Recycled polyester upper, Bio-based lightweight foam.',
      basePrice: 4290000,
      salePrice: null,
      isFeatured: false,
      isNew: true,
      type: 'shoe',
      images: [
        'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=1000&q=85',
        'https://images.unsplash.com/photo-1539185441755-769473a23570?w=1000&q=85',
      ],
    },
    {
      name: 'Apex Aerolight Distance Singlet',
      slug: 'apex-aerolight-distance-singlet',
      brandSlug: 'nike',
      categorySlug: 'running',
      sport: SportCategory.RUNNING,
      gender: Gender.MEN,
      description: 'Ultralight racing singlet with bonded laser-cut perforations for maximum airflow and zero chafing during summer intervals.',
      details: 'Weight: 62g • Laser-perforated back panel • Bonded taped seams • Reflective 360 branding.',
      materials: '84% Micro Polyester, 16% Spandex Dri-FIT AeroSwift.',
      basePrice: 1290000,
      salePrice: 990000,
      isFeatured: false,
      isNew: true,
      type: 'apparel',
      images: [
        'https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=1000&q=85',
        'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=1000&q=85',
      ],
    },
    {
      name: 'Apex SwiftSplit 2-in-1 Running Shorts',
      slug: 'apex-swiftsplit-2-in-1-running-shorts',
      brandSlug: 'under-armour',
      categorySlug: 'running',
      sport: SportCategory.RUNNING,
      gender: Gender.MEN,
      description: 'Featherweight split shorts with built-in compression liner, sweat-wicking phone holster, and zippered key storage.',
      details: '5-inch inseam • Built-in 4-way stretch compression liner • Anti-odor technology • Deep gel pocket.',
      materials: 'Shell: 88% Ripstop Polyester, 12% Elastane. Liner: HeatGear compression.',
      basePrice: 1150000,
      salePrice: null,
      isFeatured: false,
      isNew: false,
      type: 'apparel',
      images: [
        'https://images.unsplash.com/photo-1591195853828-11db59a44f6b?w=1000&q=85',
        'https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=1000&q=85',
      ],
    },

    // -------------------------------------------------------------
    // FOOTBALL BOOTS & GEAR
    // -------------------------------------------------------------
    {
      name: 'Apex Phantom Elite FG Cleats',
      slug: 'apex-phantom-elite-fg-cleats',
      brandSlug: 'nike',
      categorySlug: 'football',
      sport: SportCategory.FOOTBALL,
      gender: Gender.UNISEX,
      description: 'Unleash surgical precision on firm ground. Gripknit micro-textured upper provides unmatched ball touch in wet and dry conditions.',
      details: 'Tri-star stud pattern • Cyclone 360 agility plate • Asymmetrical lacing zone • Gripknit yarn coating.',
      materials: 'Upper: Nike Gripknit • Soleplate: Pebax Carbon Infused Frame.',
      basePrice: 6890000,
      salePrice: 6190000,
      isFeatured: true,
      isNew: true,
      type: 'shoe',
      images: [
        'https://images.unsplash.com/photo-1511886929837-354d827aae26?w=1000&q=85',
        'https://images.unsplash.com/photo-1575361204480-aadea25e6e68?w=1000&q=85',
      ],
    },
    {
      name: 'Adidas Predator Elite FT Firm Ground',
      slug: 'adidas-predator-elite-ft-firm-ground',
      brandSlug: 'adidas',
      categorySlug: 'football',
      sport: SportCategory.FOOTBALL,
      gender: Gender.MEN,
      description: 'The return of the iconic fold-over tongue. Strikeskin rubber fins strategically placed across the strike zone for swerve and power.',
      details: 'HybridTouch 2.0 upper • ControlFrame 2.0 outsole • Fold-over tongue with strap • FG studs.',
      materials: 'Synthetic HybridTouch upper, Dual-density tooling.',
      basePrice: 6490000,
      salePrice: null,
      isFeatured: true,
      isNew: true,
      type: 'shoe',
      images: [
        'https://images.unsplash.com/photo-1543326727-cf6c39e8f84c?w=1000&q=85',
        'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=1000&q=85',
      ],
    },
    {
      name: 'Apex StrikePro Match Football',
      slug: 'apex-strikepro-match-football',
      brandSlug: 'puma',
      categorySlug: 'football',
      sport: SportCategory.FOOTBALL,
      gender: Gender.UNISEX,
      description: 'FIFA Quality Pro certified official match ball with thermal-bonded 12-panel aerodynamic textured shell.',
      details: 'Size 5 official • Thermal bonded seamless surface • High-rebound latex bladder • Aerowsculpt grooves.',
      materials: 'Outer: 1.2mm Textured Microfiber PU • Foam: 4mm POE Cushioning.',
      basePrice: 2890000,
      salePrice: 2290000,
      isFeatured: false,
      isNew: false,
      type: 'gear',
      images: [
        'https://images.unsplash.com/photo-1614632537423-1e6c2e7e0aab?w=1000&q=85',
        'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=1000&q=85',
      ],
    },
    {
      name: 'Apex GripControl Shin Guards',
      slug: 'apex-gripcontrol-shin-guards',
      brandSlug: 'nike',
      categorySlug: 'football',
      sport: SportCategory.FOOTBALL,
      gender: Gender.UNISEX,
      description: 'Low-profile ergonomic carbon composite shin guards with breathable compression sleeve locking system.',
      details: 'Impact absorbing EVA foam backing • Anatomical left/right fit • Breathable compression sleeve included.',
      materials: 'K-Resin Composite & Shock Absorbing Foam.',
      basePrice: 590000,
      salePrice: null,
      isFeatured: false,
      isNew: false,
      type: 'gear',
      images: [
        'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=1000&q=85',
      ],
    },

    // -------------------------------------------------------------
    // BASKETBALL SHOES & HOODIES
    // -------------------------------------------------------------
    {
      name: 'Apex Court Vision Flight Pro',
      slug: 'apex-court-vision-flight-pro',
      brandSlug: 'nike',
      categorySlug: 'basketball',
      sport: SportCategory.BASKETBALL,
      gender: Gender.MEN,
      description: 'Built for high-flyers and rim protectors. Dual Air Zoom units in the forefoot combined with an external TPU torsional shank for explosive lift-off.',
      details: 'Herringbone multi-directional traction • Reinforced ripstop ankle collar • Padded Achilles pillow • Midfoot strap lockdown.',
      materials: 'Upper: Engineered Jacquard Mesh • Midsole: Phylon with Zoom Strobel • Outsole: XDR Rubber.',
      basePrice: 4790000,
      salePrice: 4190000,
      isFeatured: true,
      isNew: true,
      type: 'shoe',
      images: [
        'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=1000&q=85',
        'https://images.unsplash.com/photo-1579338559194-a162d19bf842?w=1000&q=85',
      ],
    },
    {
      name: 'Puma MB.03 Toxic Basketball Shoes',
      slug: 'puma-mb03-toxic-basketball-shoes',
      brandSlug: 'puma',
      categorySlug: 'basketball',
      sport: SportCategory.BASKETBALL,
      gender: Gender.UNISEX,
      description: 'Not From Here aesthetic with NITRO foam infused cushioning that delivers explosive energy return and ultra-responsive court feel.',
      details: 'NITRO foam midsole • High-abrasion non-slip rubber • Slime traction outsole • Disruptive colorway styling.',
      materials: 'Upper: Double-layer mesh • Midsole: Nitrogen-injected Foam.',
      basePrice: 3890000,
      salePrice: 3290000,
      isFeatured: false,
      isNew: true,
      type: 'shoe',
      images: [
        'https://images.unsplash.com/photo-1552346154-21d32810aba3?w=1000&q=85',
        'https://images.unsplash.com/photo-1607522370275-f14206abe5d3?w=1000&q=85',
      ],
    },
    {
      name: 'Apex Heavyweight Court Hoodie',
      slug: 'apex-heavyweight-court-hoodie',
      brandSlug: 'nike',
      categorySlug: 'basketball',
      sport: SportCategory.BASKETBALL,
      gender: Gender.UNISEX,
      description: '450 GSM premium French terry basketball hoodie with relaxed boxy drop-shoulder silhouette and zippered kangaroo pouch.',
      details: '450 GSM brushed back terry • Double-lined heavy hood • Hidden zippered phone pocket inside kangaroo pouch.',
      materials: '100% Organic Heavyweight Cotton.',
      basePrice: 1890000,
      salePrice: null,
      isFeatured: true,
      isNew: false,
      type: 'apparel',
      images: [
        'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=1000&q=85',
        'https://images.unsplash.com/photo-1578587018452-892bacefd3f2?w=1000&q=85',
      ],
    },

    // -------------------------------------------------------------
    // TRAINING & GYM
    // -------------------------------------------------------------
    {
      name: 'Apex Metcon X Strength Trainer',
      slug: 'apex-metcon-x-strength-trainer',
      brandSlug: 'nike',
      categorySlug: 'training',
      sport: SportCategory.TRAINING,
      gender: Gender.MEN,
      description: 'The gold standard for CrossFit and heavy lifting. Hyperlift plate in the heel provides unmatched stability during squats and cleans.',
      details: 'Hyperlift plate heel • Extended rope wrap rubber sides • Lace lock system • Firm dual-density foam.',
      materials: 'Reinforced 3D haptic print mesh, High-durability gum rubber.',
      basePrice: 3890000,
      salePrice: 3390000,
      isFeatured: true,
      isNew: true,
      type: 'shoe',
      images: [
        'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=1000&q=85',
        'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=1000&q=85',
      ],
    },
    {
      name: 'Under Armour HeatGear Compression Top',
      slug: 'under-armour-heatgear-compression-top',
      brandSlug: 'under-armour',
      categorySlug: 'training',
      sport: SportCategory.TRAINING,
      gender: Gender.MEN,
      description: 'Original performance baselayer. Super-light HeatGear fabric delivers superior coverage without weighing you down.',
      details: 'Strategic mesh underarm panels • 4-way stretch construction • Ergonomic flatlock seams prevent chafing.',
      materials: '84% Polyester, 16% Elastane.',
      basePrice: 890000,
      salePrice: null,
      isFeatured: false,
      isNew: false,
      type: 'apparel',
      images: [
        'https://images.unsplash.com/photo-1506152983158-b4a74a01c721?w=1000&q=85',
        'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=1000&q=85',
      ],
    },
    {
      name: 'Apex CoreSeamless Sports Bra',
      slug: 'apex-coreseamless-sports-bra',
      brandSlug: 'under-armour',
      categorySlug: 'training',
      sport: SportCategory.TRAINING,
      gender: Gender.WOMEN,
      description: 'Medium-support seamless sports bra engineered with compressive knit zones and removable breathable cups for gym sessions.',
      details: 'Seamless ribbed underband • Criss-cross strappy back • Removable quick-dry padding.',
      materials: '90% Nylon, 10% Spandex.',
      basePrice: 790000,
      salePrice: 650000,
      isFeatured: false,
      isNew: true,
      type: 'apparel',
      images: [
        'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=1000&q=85',
        'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=1000&q=85',
      ],
    },
    {
      name: 'Apex SculptHigh Compression Leggings',
      slug: 'apex-sculpthigh-compression-leggings',
      brandSlug: 'under-armour',
      categorySlug: 'training',
      sport: SportCategory.TRAINING,
      gender: Gender.WOMEN,
      description: 'High-waisted squat-proof gym tights with flattering glute contouring and two deep drop-in phone pockets.',
      details: '7/8 length 25" inseam • Zero front seam • Squat-proof opaque fabric • High crossover waistband.',
      materials: '75% Polyamide, 25% Lycra SoftFeel.',
      basePrice: 1390000,
      salePrice: 1190000,
      isFeatured: true,
      isNew: true,
      type: 'apparel',
      images: [
        'https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=1000&q=85',
        'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=1000&q=85',
      ],
    },

    // -------------------------------------------------------------
    // LIFESTYLE & SNEAKERS
    // -------------------------------------------------------------
    {
      name: 'New Balance 990v6 Made in USA',
      slug: 'new-balance-990v6-made-in-usa',
      brandSlug: 'new-balance',
      categorySlug: 'lifestyle',
      sport: SportCategory.LIFESTYLE,
      gender: Gender.UNISEX,
      description: 'The pinnacle of heritage craftsmanship. FuelCell foam midsole cushioning propels you forward with classic pigskin suede overlays.',
      details: 'FuelCell foam cushioning • ENCAP midsole support • Premium pigskin suede and mesh • Reflective accents.',
      materials: 'Upper: Genuine Pigskin Suede & Synthetic Mesh • Midsole: FuelCell + ENCAP.',
      basePrice: 6190000,
      salePrice: null,
      isFeatured: true,
      isNew: true,
      type: 'shoe',
      images: [
        'https://images.unsplash.com/photo-1539185441755-769473a23570?w=1000&q=85',
        'https://images.unsplash.com/photo-1556906781-9a412961c28c?w=1000&q=85',
      ],
    },
    {
      name: 'Adidas Samba OG Core Leather',
      slug: 'adidas-samba-og-core-leather',
      brandSlug: 'adidas',
      categorySlug: 'lifestyle',
      sport: SportCategory.LIFESTYLE,
      gender: Gender.UNISEX,
      description: 'The undisputed icon of timeless street culture. Smooth full-grain leather upper with suede T-toe overlay and iconic gum rubber sole.',
      details: 'Full-grain leather upper • Suede T-toe bumper • Foil metallic logo detailing • Low-profile gum sole.',
      materials: 'Upper: Premium Cowhide Leather • Outsole: Natural Gum Rubber.',
      basePrice: 2890000,
      salePrice: null,
      isFeatured: true,
      isNew: false,
      type: 'shoe',
      images: [
        'https://images.unsplash.com/photo-1587563871167-1ee9c731aefb?w=1000&q=85',
        'https://images.unsplash.com/photo-1518002171953-a080ee817e1f?w=1000&q=85',
      ],
    },
    {
      name: 'Nike Dunk Low Retro Panda',
      slug: 'nike-dunk-low-retro-panda',
      brandSlug: 'nike',
      categorySlug: 'lifestyle',
      sport: SportCategory.LIFESTYLE,
      gender: Gender.UNISEX,
      description: 'Crisp leather overlays with iconic monochrome color-blocking. Foam midsole delivers lightweight, responsive cushioning.',
      details: 'Padded low-cut collar • Classic court pivot-circle outsole • Perforations on toe box.',
      materials: 'Upper: 100% Genuine Leather • Sole: Durable Rubber.',
      basePrice: 3290000,
      salePrice: 2990000,
      isFeatured: true,
      isNew: false,
      type: 'shoe',
      images: [
        'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=1000&q=85',
        'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1000&q=85',
      ],
    },
    {
      name: 'Apex Minimalist Oversized Tee',
      slug: 'apex-minimalist-oversized-tee',
      brandSlug: 'nike',
      categorySlug: 'lifestyle',
      sport: SportCategory.LIFESTYLE,
      gender: Gender.UNISEX,
      description: '280 GSM heavyweight combed cotton tee with relaxed boxy drape, thick ribbed collar, and minimal embroidered chest crest.',
      details: '280 GSM 100% organic cotton • Reinforced twin-needle hem • Pre-shrunk finish.',
      materials: '100% Premium Organic Combed Cotton.',
      basePrice: 690000,
      salePrice: 590000,
      isFeatured: false,
      isNew: true,
      type: 'apparel',
      images: [
        'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=1000&q=85',
        'https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=1000&q=85',
      ],
    },

    // -------------------------------------------------------------
    // ACCESSORIES & GEAR
    // -------------------------------------------------------------
    {
      name: 'Apex HydroGuard 32oz Insulated Flask',
      slug: 'apex-hydroguard-32oz-insulated-flask',
      brandSlug: 'under-armour',
      categorySlug: 'accessories',
      sport: SportCategory.ACCESSORIES,
      gender: Gender.UNISEX,
      description: 'Pro-grade 18/8 stainless steel double-wall vacuum insulated sports bottle. Keeps drinks icy cold for 24 hours or piping hot for 12.',
      details: 'TempShield double-wall vacuum • Leakproof chug cap with silicone lanyard • Sweat-free powder coat finish • BPA-Free.',
      materials: '18/8 Food Grade Stainless Steel & BPA-Free Polypropylene.',
      basePrice: 750000,
      salePrice: null,
      isFeatured: false,
      isNew: true,
      type: 'gear',
      images: [
        'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=1000&q=85',
      ],
    },
    {
      name: 'Apex Tactical Utility Gym Duffle 45L',
      slug: 'apex-tactical-utility-gym-duffle-45l',
      brandSlug: 'nike',
      categorySlug: 'accessories',
      sport: SportCategory.ACCESSORIES,
      gender: Gender.UNISEX,
      description: 'Heavy-duty water-resistant Cordura duffle with ventilated shoe compartment, padded 16" laptop sleeve, and MOLLE modular loops.',
      details: '45L capacity • Separate ventilated cleat/shoe tunnel • Waterproof coated base panel • Ergonomic air-mesh shoulder strap.',
      materials: '900D Ballistic Cordura Nylon & TPU coating.',
      basePrice: 1690000,
      salePrice: 1390000,
      isFeatured: true,
      isNew: false,
      type: 'gear',
      images: [
        'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=1000&q=85',
      ],
    },
    {
      name: 'Apex Pro Grip Weightlifting Wrist Wraps',
      slug: 'apex-pro-grip-weightlifting-wrist-wraps',
      brandSlug: 'under-armour',
      categorySlug: 'accessories',
      sport: SportCategory.ACCESSORIES,
      gender: Gender.UNISEX,
      description: '18-inch heavy-duty elasticized wrist wraps with reinforced thumb loops and industrial velcro for heavy bench press and overhead lifts.',
      details: '18" length x 3" width • Reinforced double stitching • Heavy-duty thumb loop.',
      materials: 'Cotton, Elastic & Natural Rubber Blend.',
      basePrice: 350000,
      salePrice: 280000,
      isFeatured: false,
      isNew: false,
      type: 'gear',
      images: [
        'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=1000&q=85',
      ],
    },
    {
      name: 'Apex Aerocool Performance Running Cap',
      slug: 'apex-aerocool-performance-running-cap',
      brandSlug: 'asics',
      categorySlug: 'accessories',
      sport: SportCategory.ACCESSORIES,
      gender: Gender.UNISEX,
      description: 'Featherlight moisture-wicking unstructured running cap with laser-vented side panels and dark glare-reducing underbill.',
      details: 'Weight: 44g • UPF 50+ sun protection • Adjustable elastic cordlock strap • 3M reflective accents.',
      materials: '100% Recycled Poly Dri-Flex.',
      basePrice: 490000,
      salePrice: 390000,
      isFeatured: false,
      isNew: true,
      type: 'gear',
      images: [
        'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=1000&q=85',
      ],
    },
  ];

  // Map sizes according to type
  const shoeSizeCodes = ['EU-39', 'EU-40', 'EU-41', 'EU-42', 'EU-43', 'EU-44', 'EU-45'];
  const apparelSizeCodes = ['APP-S', 'APP-M', 'APP-L', 'APP-XL', 'APP-XXL'];
  const gearSizeCodes = ['ONE-SIZE'];

  const colorCodes = ['BLK', 'WHT', 'GRY', 'RED', 'NVY', 'VLT'];

  for (let i = 0; i < rawProducts.length; i++) {
    const p = rawProducts[i];
    const brandId = brandMap.get(p.brandSlug);
    const categoryId = categoryMap.get(p.categorySlug);

    if (!brandId || !categoryId) continue;

    const product = await prisma.product.create({
      data: {
        name: p.name,
        slug: p.slug,
        brandId,
        categoryId,
        sport: p.sport,
        gender: p.gender,
        description: p.description,
        details: p.details,
        materials: p.materials,
        basePrice: p.basePrice,
        salePrice: p.salePrice,
        status: ProductStatus.ACTIVE,
        isFeatured: p.isFeatured,
        isNew: p.isNew,
        metaTitle: `${p.name} | APEXCORE Official Store`,
        metaDescription: p.description.slice(0, 150),
      },
    });

    // Create images
    for (let imgIdx = 0; imgIdx < p.images.length; imgIdx++) {
      await prisma.productImage.create({
        data: {
          productId: product.id,
          url: p.images[imgIdx],
          altText: `${p.name} - View ${imgIdx + 1}`,
          isPrimary: imgIdx === 0,
          displayOrder: imgIdx,
        },
      });
    }

    // Determine sizes & colors for variants
    let targetSizeCodes = shoeSizeCodes;
    if (p.type === 'apparel') targetSizeCodes = apparelSizeCodes;
    if (p.type === 'gear') targetSizeCodes = gearSizeCodes;

    // Pick 2-3 colors for variety
    const selectedColors = [colorCodes[i % colorCodes.length], colorCodes[(i + 1) % colorCodes.length]];

    for (const cCode of selectedColors) {
      const colorId = colorMap.get(cCode);
      if (!colorId) continue;

      for (let sIdx = 0; sIdx < targetSizeCodes.length; sIdx++) {
        const sCode = targetSizeCodes[sIdx];
        const sizeId = sizeMap.get(sCode);
        if (!sizeId) continue;

        // Realistic stock distribution (some in stock, rare out of stock for demonstration)
        const stockQty = (i + sIdx) % 7 === 0 ? 0 : Math.floor(Math.random() * 25) + 5;
        const sku = `APX-${p.slug.toUpperCase().slice(0, 10)}-${cCode}-${sCode.replace('EU-', '').replace('APP-', '')}`;

        await prisma.productVariant.create({
          data: {
            productId: product.id,
            colorId,
            sizeId,
            sku,
            priceOverride: null,
            stock: stockQty,
            reservedStock: 0,
            status: stockQty === 0 ? ProductStatus.OUT_OF_STOCK : ProductStatus.ACTIVE,
          },
        });
      }
    }

    // Add 2-4 Verified Reviews for each product
    const reviewTitles = [
      'Unbelievable comfort and build quality',
      'Exceeded expectations on the field',
      'True to size, super fast delivery',
      'Best sports purchase I made this year',
      'Top-tier aesthetics and lightweight feel',
    ];
    const reviewComments = [
      'The materials feel super premium right out of the box. Ran 15km on my first session with zero hot spots.',
      'Sleek design, flawless stitching. APEXCORE packaging was luxury grade. Definitely ordering again.',
      'Locks the foot down perfectly during sprint workouts. Great arch support and breathable.',
      'Looks even better in person than in pictures. The minimalist black aesthetic is unmatched.',
    ];

    const numReviews = 2 + (i % 3);
    for (let r = 0; r < numReviews; r++) {
      await prisma.review.create({
        data: {
          productId: product.id,
          userId: customer.id,
          rating: r === 0 ? 5 : 4 + (r % 2),
          title: reviewTitles[(i + r) % reviewTitles.length],
          comment: reviewComments[(i + r) % reviewComments.length],
          isVerifiedPurchase: true,
          status: 'APPROVED',
        },
      });
    }
  }

  // 8. Seed Coupons
  console.log('🎟️ Seeding Active Discount Coupons...');
  const now = new Date();
  const nextYear = new Date();
  nextYear.setFullYear(now.getFullYear() + 1);

  await prisma.coupon.createMany({
    data: [
      {
        code: 'WELCOME10',
        type: CouponType.PERCENTAGE,
        value: 10,
        minimumOrder: 500000,
        maximumDiscount: 200000,
        usageLimit: 1000,
        usedCount: 14,
        usagePerUser: 1,
        startAt: now,
        expiredAt: nextYear,
        active: true,
      },
      {
        code: 'APEX20',
        type: CouponType.PERCENTAGE,
        value: 20,
        minimumOrder: 1500000,
        maximumDiscount: 500000,
        usageLimit: 500,
        usedCount: 8,
        usagePerUser: 1,
        startAt: now,
        expiredAt: nextYear,
        active: true,
      },
      {
        code: 'FREESHIP',
        type: CouponType.FREE_SHIPPING,
        value: 30000,
        minimumOrder: 300000,
        maximumDiscount: 30000,
        usageLimit: 2000,
        usedCount: 42,
        usagePerUser: 3,
        startAt: now,
        expiredAt: nextYear,
        active: true,
      },
      {
        code: 'SUMMER50K',
        type: CouponType.FIXED_AMOUNT,
        value: 50000,
        minimumOrder: 400000,
        maximumDiscount: 50000,
        usageLimit: 500,
        usedCount: 22,
        usagePerUser: 1,
        startAt: now,
        expiredAt: nextYear,
        active: true,
      },
    ],
  });

  console.log('✅ APEXCORE Database Seeding Completed Successfully!');
  console.log('====================================================');
  console.log('🔐 Demo Accounts:');
  console.log('   Admin:    admin@apexcore.com    / Admin@123456');
  console.log('   Staff:    staff@apexcore.com    / Admin@123456');
  console.log('   Customer: customer@apexcore.com / Customer@123456');
  console.log('====================================================');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
