import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Order, Product } from "@/types";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

let cachedClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured || !supabaseUrl || !supabaseAnonKey) {
    return null;
  }
  if (!cachedClient) {
    cachedClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    });
  }
  return cachedClient;
}

/**
 * Hybrid Data Adapter:
 * - Uses Supabase when NEXT_PUBLIC_SUPABASE_URL & NEXT_PUBLIC_SUPABASE_ANON_KEY are configured.
 * - Falls back transparently to localStorage-backed Zustand stores in demo/offline mode.
 */
export const dataAdapter = {
  mode: isSupabaseConfigured ? ("supabase" as const) : ("local" as const),

  async syncOrder(order: Order): Promise<{ persistedTo: "supabase" | "local" }> {
    const client = getSupabaseClient();
    if (!client) {
      return { persistedTo: "local" };
    }

    const { error } = await client.from("orders").insert({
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

    if (error) {
      return { persistedTo: "local" };
    }
    return { persistedTo: "supabase" };
  },

  async syncProduct(
    product: Product
  ): Promise<{ persistedTo: "supabase" | "local" }> {
    const client = getSupabaseClient();
    if (!client) {
      return { persistedTo: "local" };
    }

    const { error } = await client.from("products").upsert({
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
      images: product.images,
      is_featured: Boolean(product.isFeatured),
      is_new: Boolean(product.isNew),
      active: product.active,
    });

    if (error) {
      return { persistedTo: "local" };
    }
    return { persistedTo: "supabase" };
  },
};
