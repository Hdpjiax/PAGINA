export type Locale = "es" | "en";

export type CategorySlug =
  | "all"
  | "living"
  | "dining"
  | "bedroom"
  | "office"
  | "outdoor"
  | "lighting"
  | "decor";

export interface LocalizedText {
  es: string;
  en: string;
}

export interface ProductVariant {
  id: string;
  name: LocalizedText;
  colorHex: string;
  image: string;
  stock: number;
}

export interface ProductDimensions {
  heightCm: number;
  widthCm: number;
  depthCm: number;
}

export interface Product {
  id: string;
  slug: string;
  name: LocalizedText;
  description: LocalizedText;
  category: Exclude<CategorySlug, "all">;
  price: number;
  compareAtPrice?: number;
  dimensions: ProductDimensions;
  materials: LocalizedText;
  rating: number;
  reviewCount: number;
  images: string[];
  variants: ProductVariant[];
  isFeatured?: boolean;
  isNew?: boolean;
  active: boolean;
}

export interface Category {
  id: string;
  slug: CategorySlug;
  name: LocalizedText;
  visible: boolean;
  order: number;
}

export interface CartItem {
  productId: string;
  variantId: string;
  quantity: number;
}

export type UserRole = "CUSTOMER" | "ADMIN";

export interface User {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  role: UserRole;
  blocked?: boolean;
  createdAt: string;
}

export interface Address {
  id: string;
  label: string;
  recipientName: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone: string;
  isDefault: boolean;
}

export type OrderStatus =
  | "PENDING"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export type PaymentMethod = "CARD" | "TRANSFER" | "COD";

export interface OrderItem {
  productId: string;
  variantId: string;
  productName: LocalizedText;
  variantName: LocalizedText;
  image: string;
  price: number;
  quantity: number;
}

export interface BillingAddress {
  sameAsShipping: boolean;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  taxId?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  shippingAddress: Omit<Address, "id" | "isDefault">;
  billingAddress?: BillingAddress;
  paymentMethod: PaymentMethod;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  couponCode?: string;
  currency?: "USD" | "MXN";
  paypalOrderId?: string;
  stripeSessionId?: string;
  stripePaymentIntentId?: string;
  cardBrand?: string;
  cardLast4?: string;
  cardExpMonth?: number;
  cardExpYear?: number;
  status: OrderStatus;
  createdAt: string;
}
