import { PRODUCTS } from './products';
import type { Product } from './types';

export interface RunwayProductItem {
  id: string;
  name: string;
  vendor: string;
  price: number;
  image: string;
  optionsName: string;
  options: string[];
  fabric?: string;
}

export interface RunwayOutfitLook {
  index: number;
  name: string;
  subtitle: string;
  modelSrc640: string;
  modelSrc1080: string;
  bundlePrice: number;
  discountPrice: number;
  products: RunwayProductItem[];
  pins: { id: number; left: number; top: number; product: RunwayProductItem }[];
}

const CATALOG_BY_ID = new Map<string, Product>(PRODUCTS.map((p) => [p.id, p]));

function toRunwayItem(productId: string, optionsName: string): RunwayProductItem {
  const p = CATALOG_BY_ID.get(productId);
  if (!p) {
    throw new Error(`Missing runway catalog product: ${productId}`);
  }
  return {
    id: p.id,
    name: p.name,
    vendor: p.brand,
    price: p.priceNumber,
    image: p.image,
    optionsName,
    options: p.sizes && p.sizes.length > 0 ? p.sizes : ['S', 'M', 'L', 'XL'],
    fabric: p.material,
  };
}

function buildRunwayLook(
  index: number,
  name: string,
  subtitle: string,
  modelSrc640: string,
  modelSrc1080: string,
  pieces: { id: string; optionsName: string; left: number; top: number }[]
): RunwayOutfitLook {
  const products = pieces.map((piece) => toRunwayItem(piece.id, piece.optionsName));
  const bundlePrice = products.reduce((sum, item) => sum + item.price, 0);
  return {
    index,
    name,
    subtitle,
    modelSrc640,
    modelSrc1080,
    bundlePrice,
    discountPrice: Math.round(bundlePrice * 0.9),
    products,
    pins: pieces.map((piece, idx) => ({
      id: idx + 1,
      left: piece.left,
      top: piece.top,
      product: products[idx],
    })),
  };
}

export const DRIP_RUNWAY_LOOKS: RunwayOutfitLook[] = [
  buildRunwayLook(
    0,
    'The City Edit',
    'Streetwear tailored for nocturnal transit',
    'https://reel-ref-try-the-look.vercel.app/assets/model-1-640.webp',
    'https://reel-ref-try-the-look.vercel.app/assets/original-look-1.webp',
    [
      { id: 'bh-jerem-gr', optionsName: 'Size', left: 48, top: 26 },
      { id: 'bh-serene-mb', optionsName: 'Waist', left: 54, top: 58 },
      { id: 'scraped-34022624', optionsName: 'Shoe Size', left: 44, top: 86 },
    ]
  ),
  buildRunwayLook(
    1,
    'Gallery Opening',
    'Architectural minimalism with structured volume',
    'https://reel-ref-try-the-look.vercel.app/assets/model-5-640.webp',
    'https://reel-ref-try-the-look.vercel.app/assets/original-look-5.webp',
    [
      { id: 'bh-sapol-cr', optionsName: 'Size', left: 50, top: 28 },
      { id: 'bh-crean-db', optionsName: 'Waist', left: 48, top: 60 },
      { id: 'bh-elbrus-1', optionsName: 'Shoe Size', left: 52, top: 88 },
    ]
  ),
  buildRunwayLook(
    2,
    'Weekend Studio',
    'Relaxed fleece layers with high-density ribbing',
    'https://reel-ref-try-the-look.vercel.app/assets/model-4-640.webp',
    'https://reel-ref-try-the-look.vercel.app/assets/original-look-4.webp',
    [
      { id: 'bh-nokro-gr', optionsName: 'Size', left: 48, top: 25 },
      { id: 'bh-everlys-ol', optionsName: 'Waist', left: 55, top: 56 },
      { id: 'scraped-31891802', optionsName: 'Shoe Size', left: 46, top: 86 },
    ]
  ),
  buildRunwayLook(
    3,
    'Evening Atelier',
    'Sharp monochromatic tailoring with contrast stitching',
    'https://reel-ref-try-the-look.vercel.app/assets/model-6-640.webp',
    'https://reel-ref-try-the-look.vercel.app/assets/original-look-6.webp',
    [
      { id: 'bh-buck-bk', optionsName: 'Size', left: 49, top: 26 },
      { id: 'bh-sovra-bk', optionsName: 'Waist', left: 52, top: 60 },
      { id: 'scraped-31251699', optionsName: 'Shoe Size', left: 48, top: 88 },
    ]
  ),
  buildRunwayLook(
    4,
    'Tailored Perspective',
    'Warm earth layers with sharp tapered tailoring',
    'https://reel-ref-try-the-look.vercel.app/assets/model-3-640.webp',
    'https://reel-ref-try-the-look.vercel.app/assets/original-look-3.webp',
    [
      { id: 'scraped-31321156', optionsName: 'Size', left: 50, top: 27 },
      { id: 'bh-canbe-gy', optionsName: 'Waist', left: 52, top: 59 },
      { id: 'bh-phyro-mr', optionsName: 'Shoe Size', left: 47, top: 87 },
    ]
  ),
  buildRunwayLook(
    5,
    'Minimalist Grey',
    'Monochromatic athletic fleece and loose-cut denim',
    'https://reel-ref-try-the-look.vercel.app/assets/model-2-640.webp',
    'https://reel-ref-try-the-look.vercel.app/assets/original-look-2.webp',
    [
      { id: 'bh-pexo-gr', optionsName: 'Size', left: 50, top: 25 },
      { id: 'bh-mirth-db', optionsName: 'Waist', left: 49, top: 58 },
      { id: 'scraped-prod-1783596026726', optionsName: 'Shoe Size', left: 51, top: 87 },
    ]
  ),
];

export const RUNWAY_PRODUCT_IDS = new Set<string>(
  DRIP_RUNWAY_LOOKS.flatMap((look) => look.products.map((p) => p.id))
);
