export type ProductCategory = {
  id: string;
  name: string;
  slug: string;
};

export type ProductImage = {
  id: string;
  url: string;
  alt: string | null;
  sortOrder: number;
};

export type ProductVariant = {
  id: string;
  name: string;
  colour: string | null;
  size: string | null;
  price: number;
  stock: number;
  inStock: boolean;
};

export type Product = {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  compareAtPrice: number | null;
  category: ProductCategory;
  images: ProductImage[];
  variants: ProductVariant[];
  inStock: boolean;
  wishlistCount: number;
  isHandmade: boolean;
  isCustomisable: boolean;
  isFeatured: boolean;
  isBestseller: boolean;
  prepTime: string | null;
  tags: string[];
  popularityScore?: number;
  createdAt: string;
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  sortOrder: number;
  productCount: number;
};

export type Review = {
  id: string;
  name: string;
  text: string;
  rating: number;
  source: string | null;
  createdAt: string;
};

export type FeaturedCoupon = {
  code: string;
  description: string | null;
  discountLabel: string;
};

export type HomeData = {
  featured: Product[];
  bestsellers: Product[];
  newArrivals: Product[];
  featuredCoupon: FeaturedCoupon | null;
  categories: Category[];
  reviews: Review[];
};

export type PageMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type Paginated<T> = {
  data: T[];
  meta: PageMeta;
};

export type ProductListResponse = Paginated<Product>;

export type ProductDetailResponse = {
  product: Product;
  related: Product[];
  reviews: Review[];
};

export type CartItem = {
  id: string;
  productId: string;
  productName: string;
  productSlug: string;
  variantId: string;
  variantName: string;
  imageUrl: string | null;
  unitPricePaise: number;
  quantity: number;
  requestedQuantity: number;
  maxQuantity: number;
  lineTotalPaise: number;
  clamped: boolean;
};

export type Cart = {
  id: string;
  couponCode: string | null;
  items: CartItem[];
  itemCount: number;
  subtotalPaise: number;
  clamped: boolean;
};

export type CartResponse = {
  cart: Cart;
  cartToken?: string;
};

export type Coupon = {
  id: string;
  code: string;
  description: string | null;
  type: "PERCENT" | "FLAT";
  value: number;
  discountPaise: number;
  minOrderValuePaise: number;
};

export type Pricing = {
  subtotalPaise: number;
  discountPaise: number;
  deliveryFeePaise: number;
  totalPaise: number;
};

export type CartQuote = Cart & {
  deliveryMethod: DeliveryMethod;
  coupon: Coupon | null;
  pricing: Pricing;
};

export type DeliveryMethod = "STANDARD" | "PORTER_SAME_DAY";

export type PublicUser = {
  id: string;
  name: string | null;
  phone: string | null;
  email: string | null;
  role: "CUSTOMER" | "ADMIN";
  createdAt: string;
};

export type WishlistEntry = {
  id: string;
  productId: string;
  slug: string;
  name: string;
  basePricePaise: number;
  imageUrl: string | null;
  isActive: boolean;
  addedAt: string;
};

export type Address = {
  id: string;
  name: string;
  phone: string;
  line1: string;
  line2: string | null;
  landmark: string | null;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
  createdAt: string;
};

export type AddressInput = {
  name: string;
  phone: string;
  line1: string;
  line2?: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault?: boolean;
};

export type Profile = PublicUser;

export type OrderStatus =
  | "ORDER_PLACED"
  | "ORDER_CONFIRMED"
  | "PROCESSING"
  | "READY_TO_SHIP"
  | "SHIPPED"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "CANCELLED";

export type OrderItem = {
  id: string;
  productId: string | null;
  variantId: string | null;
  productName: string;
  variantName: string;
  unitPricePaise: number;
  quantity: number;
  lineTotalPaise: number;
};

export type OrderStatusHistoryEntry = {
  fromStatus: OrderStatus | null;
  toStatus: OrderStatus;
  toLabel: string;
  note: string | null;
  createdAt: string;
};

export type ShippingAddress = {
  line1: string;
  line2?: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
};

export type Order = {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  statusLabel: string;
  paymentMethod: "RAZORPAY" | "COD";
  paymentStatus: "PENDING" | "PAID" | "FAILED" | "REFUNDED";
  deliveryMethod: DeliveryMethod;
  deliveryPreference: string | null;
  deliveryNotes: string | null;
  specialInstructions: string | null;
  referenceImageUrl: string | null;
  shippingAddress: ShippingAddress;
  subtotalPaise: number;
  discountPaise: number;
  deliveryFeePaise: number;
  totalPaise: number;
  couponCode: string | null;
  refundRequested: boolean;
  cancelRequestedAt: string | null;
  placedAt: string;
  updatedAt: string;
  items: OrderItem[];
  statusHistory: OrderStatusHistoryEntry[];
  canRequestCancellation: boolean;
  customer?: { name: string; phone: string; email: string | null };
  userId?: string | null;
};

export type OrderListResponse = Paginated<Order>;

export type CheckoutResponse = {
  order: Order;
  payment?: {
    razorpayOrderId: string;
    amount: number;
    currency: string;
    keyId?: string;
  };
  clamped: boolean;
};

export type CheckoutInput = {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  address: ShippingAddress;
  deliveryMethod: DeliveryMethod;
  deliveryPreference?: string;
  deliveryNotes?: string;
  specialInstructions?: string;
  referenceImageUrl?: string;
  paymentMethod: "RAZORPAY" | "COD";
  couponCode?: string;
};

export type CustomRequestStatus =
  "NEW" | "QUOTED" | "ACCEPTED" | "IN_PROGRESS" | "DONE" | "DECLINED";

export type CustomRequest = {
  id: string;
  requestNumber: string;
  status: CustomRequestStatus;
  statusLabel: string;
  name: string;
  phone: string;
  email: string | null;
  occasion: string | null;
  itemType: string | null;
  colours: string | null;
  budgetPaise: number | null;
  budgetText: string | null;
  neededBy: string | null;
  quantity: number;
  description: string;
  quotedPricePaise: number | null;
  ownerNotes: string | null;
  images: { id: string; url: string }[];
  createdAt: string;
  updatedAt: string;
};

export type UploadSignature = {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  folder: string;
  publicId: string;
  signature: string;
  uploadUrl: string;
};
