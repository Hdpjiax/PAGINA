import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import type { Category, Order, OrderStatus, Product, UserRole } from "@/types";
import type { PromoCoupon } from "@/store/usePromotionsStore";
import type { StoredAccount } from "@/store/useAuthStore";

export const repository = {
  isRemote: isSupabaseConfigured,

  // === CATALOG ===
  async upsertProduct(product: Product): Promise<void> {
    const client = getSupabaseClient();
    if (!client) return;

    await client.from("products").upsert({
      id: product.id,
      slug: product.slug,
      name_es: product.name.es,
      name_en: product.name.en,
      description_es: product.description.es,
      description_en: product.description.en,
      category_slug: product.category,
      price: product.price,
      compare_at_price: product.compareAtPrice ?? null,
      height_cm: product.dimensions.heightCm,
      width_cm: product.dimensions.widthCm,
      depth_cm: product.dimensions.depthCm,
      materials_es: product.materials.es,
      materials_en: product.materials.en,
      rating: product.rating,
      review_count: product.reviewCount,
      images: product.images,
      is_featured: Boolean(product.isFeatured),
      is_new: Boolean(product.isNew),
      active: product.active,
    });
  },

  async deleteProduct(productId: string): Promise<void> {
    const client = getSupabaseClient();
    if (!client) return;
    await client.from("products").delete().eq("id", productId);
  },

  async upsertCategory(category: Category): Promise<void> {
    const client = getSupabaseClient();
    if (!client) return;
    await client.from("categories").upsert({
      id: category.id,
      slug: category.slug,
      name_es: category.name.es,
      name_en: category.name.en,
      visible: category.visible,
      sort_order: category.order,
    });
  },

  // === ORDERS ===
  async createOrder(order: Order): Promise<void> {
    const client = getSupabaseClient();
    if (!client) return;

    await client.from("orders").insert({
      id: order.id,
      order_number: order.orderNumber,
      customer_name: order.customerName,
      customer_email: order.customerEmail,
      shipping_address: order.shippingAddress,
      payment_method: order.paymentMethod,
      subtotal: order.subtotal,
      discount: order.discount,
      shipping: order.shipping,
      total: order.total,
      coupon_code: order.couponCode ?? null,
      status: order.status,
    });
  },

  async updateOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
    const client = getSupabaseClient();
    if (!client) return;
    await client.from("orders").update({ status }).eq("id", orderId);
  },

  // === PROMOTIONS ===
  async upsertCoupon(coupon: PromoCoupon): Promise<void> {
    const client = getSupabaseClient();
    if (!client) return;
    await client.from("coupons").upsert({
      id: coupon.id,
      code: coupon.code,
      discount_percent: coupon.discountPercent,
      description_es: coupon.description.es,
      description_en: coupon.description.en,
      active: coupon.active,
    });
  },

  async deleteCoupon(couponId: string): Promise<void> {
    const client = getSupabaseClient();
    if (!client) return;
    await client.from("coupons").delete().eq("id", couponId);
  },

  // === PROFILES (Zero-Email instant registration) ===
  async upsertProfile(account: StoredAccount): Promise<void> {
    const client = getSupabaseClient();
    if (!client) return;
    await client.from("profiles").upsert({
      id: account.id,
      email: account.email,
      full_name: account.fullName,
      phone: account.phone ?? null,
      role: account.role,
      blocked: Boolean(account.blocked),
    });
  },

  async updateProfileRole(userId: string, role: UserRole): Promise<void> {
    const client = getSupabaseClient();
    if (!client) return;
    await client.from("profiles").update({ role }).eq("id", userId);
  },

  async updateProfileBlocked(userId: string, blocked: boolean): Promise<void> {
    const client = getSupabaseClient();
    if (!client) return;
    await client.from("profiles").update({ blocked }).eq("id", userId);
  },
};
