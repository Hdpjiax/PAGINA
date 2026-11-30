export interface RoomHotspot {
  id: string;
  productId: string;
  xPercent: number;
  yPercent: number;
}

export const SHOP_THE_ROOM_IMAGE =
  "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1800&q=85";

export const ROOM_HOTSPOTS: RoomHotspot[] = [
  {
    id: "hs-sofa",
    productId: "prod-01",
    xPercent: 46,
    yPercent: 60,
  },
  {
    id: "hs-table",
    productId: "prod-03",
    xPercent: 54,
    yPercent: 76,
  },
  {
    id: "hs-lamp",
    productId: "prod-18",
    xPercent: 21,
    yPercent: 44,
  },
  {
    id: "hs-rug",
    productId: "prod-23",
    xPercent: 34,
    yPercent: 84,
  },
];
