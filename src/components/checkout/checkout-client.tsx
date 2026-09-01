"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import Image from "next/image";
import { Check, MapPin, Phone, Mail, User, CreditCard } from "lucide-react";

import { useCartStore } from "@/store/cart";
import { Button } from "@/components/ui/button";
import { formatPrice, isValidEmail, isValidPhone, cn } from "@/lib/utils";
import { toast } from "@/components/ui/toaster";
import { PAYMENT_METHODS } from "@/lib/data";
import { createOrder } from "@/server/actions/orders";
import type { PaymentMethod } from "@/types";

const COLORS = {
  background: "#FAF8EA",
  accent: "#A0D5E5",
  active: "#F6DD83",
  hover: "#F7B3BC",
};

const BANGLADESH_DISTRICTS = [
  "Dhaka",
  "Chittagong",
  "Rajshahi",
  "Khulna",
  "Barishal",
  "Sylhet",
  "Mymensingh",
  "Rangpur",
  "Comilla",
  "Gazipur",
  "Narayanganj",
];

export function CheckoutClient() {
  const {
    items,
    subtotal,
    discount,
    shipping,
    total,
    couponCode,
    clearCart,
  } = useCartStore();

  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("cash_on_delivery");

  const [orderId, setOrderId] = useState("");
  const [placing, setPlacing] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    area: "",
    city: "",
    district: "Dhaka",
    postalCode: "",
  });

  const [errors, setErrors] = useState<Partial<typeof form>>({});

  const update = (field: keyof typeof form, value: string) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [field]: "",
    }));
  };

  const validateAll = () => {
    const newErrors: Partial<typeof form> = {};

    if (!form.fullName.trim()) {
      newErrors.fullName = "Full name is required";
    }

    if (!form.email.trim() || !isValidEmail(form.email)) {
      newErrors.email = "Valid email is required";
    }

    if (!isValidPhone(form.phone)) {
      newErrors.phone = "Valid Bangladesh phone number required";
    }

    if (!form.address.trim()) {
      newErrors.address = "Address is required";
    }

    if (!form.city.trim()) {
      newErrors.city = "City is required";
    }

    if (!form.area.trim()) {
      newErrors.area = "Area / Thana is required";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const placeOrder = async () => {
    if (!validateAll()) {
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      setPlacing(true);

      const res = await createOrder({
        fullName: form.fullName,
        email: form.email,
        phone: form.phone,
        address: form.address,
        area: form.area,
        city: form.city,
        district: form.district,
        postalCode: form.postalCode,

        items: items.map((item) => ({
          productId: item.product.id,
          name: item.product.name,
          slug: item.product.slug,
          image: item.product.images[0]?.url,
          variantLabel: item.variant?.color ?? item.variant?.size,
          quantity: item.quantity,
          price: item.price,
        })),

        subtotal,
        discount,
        shipping,
        total,
        couponCode,
        paymentMethod,
      });

      if (res.ok && res.orderNumber) {
        setOrderId(res.orderNumber);
        setOrderPlaced(true);
        clearCart();

        toast.success("Order placed successfully!");
      } else {
        toast.error(
          res.error ?? "Could not place your order. Please try again."
        );
      }
    } catch (error) {
      console.error("Checkout error:", error);

      toast.error(
        "Something went wrong while placing your order. Please try again."
      );
    } finally {
      setPlacing(false);
    }
  };

  /*
   * EMPTY CART
   */
  if (items.length === 0 && !orderPlaced) {
    return (
      <div
        className="min-h-[60vh] flex items-center justify-center px-4"
        style={{ backgroundColor: COLORS.background }}
      >
        <div className="text-center max-w-md">
          <div
            className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center"
            style={{ backgroundColor: COLORS.accent }}
          >
            <span className="text-4xl">🛍️</span>
          </div>

          <h2 className="text-2xl font-bold text-slate-800 mb-3">
            Your cart is empty
          </h2>

          <p className="text-slate-500 mb-7">
            Add some products before checking out.
          </p>

          <a
            href="/new-arrivals"
            className="inline-flex items-center justify-center px-7 py-3 rounded-xl font-semibold text-slate-800 transition-all duration-200 hover:-translate-y-0.5"
            style={{
              backgroundColor: COLORS.active,
              boxShadow: "0 8px 20px rgba(246, 221, 131, 0.3)",
            }}
          >
            Start Shopping
          </a>
        </div>
      </div>
    );
  }

  /*
   * ORDER SUCCESS
   */
  if (orderPlaced) {
    return (
      <div
        className="min-h-[70vh] flex items-center justify-center px-4 py-16"
        style={{ backgroundColor: COLORS.background }}
      >
        <div className="max-w-2xl w-full">
          <div
            className="bg-white rounded-3xl p-8 md:p-12 text-center border"
            style={{
              borderColor: `${COLORS.accent}80`,
              boxShadow: "0 20px 60px rgba(160, 213, 229, 0.18)",
            }}
          >
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6"
              style={{ backgroundColor: "#DDF4DF" }}
            >
              <Check className="w-10 h-10 text-green-600" />
            </div>

            <p
              className="text-sm font-semibold uppercase tracking-[0.2em] mb-3"
              style={{ color: "#6AABB9" }}
            >
              Thank You
            </p>

            <h2 className="text-3xl md:text-4xl font-bold text-slate-800 mb-3">
              Order Placed Successfully!
            </h2>

            <p className="text-slate-500 mb-2">
              Order ID:
              <span className="font-mono font-bold text-slate-800 ml-2">
                {orderId}
              </span>
            </p>

            <p className="text-slate-500 text-sm mb-8">
              We've sent a confirmation to{" "}
              <strong className="text-slate-700">{form.email}</strong>.
              You'll receive an SMS when your order is shipped.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <a
                href={`/track-order?order=${encodeURIComponent(orderId)}`}
                className="px-7 py-3 rounded-xl font-semibold text-slate-800 transition-all hover:-translate-y-0.5"
                style={{
                  backgroundColor: COLORS.active,
                }}
              >
                Track Order
              </a>

              <a
                href="/"
                className="px-7 py-3 rounded-xl font-semibold border-2 transition-all hover:-translate-y-0.5"
                style={{
                  borderColor: COLORS.accent,
                  color: "#4B6570",
                }}
              >
                Continue Shopping
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /*
   * CHECKOUT
   */
  return (
    <div
      className="min-h-screen py-8 md:py-12"
      style={{ backgroundColor: COLORS.background }}
    >
      <div className="container mx-auto px-4">
        {/* Page Header */}
        <div className="mb-8">
          <p
            className="text-xs font-bold uppercase tracking-[0.25em] mb-2"
            style={{ color: "#6AABB9" }}
          >
            Secure Checkout
          </p>

          <h1 className="text-3xl md:text-4xl font-bold text-slate-800">
            Complete Your Order
          </h1>

          <div
            className="w-16 h-1 rounded-full mt-4"
            style={{ backgroundColor: COLORS.active }}
          />
        </div>

        <div className="grid lg:grid-cols-[1fr_390px] gap-8 items-start">
          {/* LEFT SIDE */}
          <div
            className="bg-white rounded-3xl p-5 md:p-8 border"
            style={{
              borderColor: `${COLORS.accent}80`,
              boxShadow: "0 15px 45px rgba(160, 213, 229, 0.12)",
            }}
          >
            <div className="space-y-8">
              {/* INFORMATION */}
              <section>
                <SectionHeading
                  icon={<User className="w-5 h-5" />}
                  title="Customer Information"
                />

                <div className="space-y-5">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <Field
                      label="Full Name *"
                      error={errors.fullName}
                    >
                      <input
                        value={form.fullName}
                        onChange={(e) =>
                          update("fullName", e.target.value)
                        }
                        placeholder="Rahim Ahmed"
                        className={inputCls(errors.fullName)}
                      />
                    </Field>

                    <Field
                      label="Phone Number *"
                      error={errors.phone}
                    >
                      <input
                        type="tel"
                        value={form.phone}
                        onChange={(e) =>
                          update("phone", e.target.value)
                        }
                        placeholder="01700000000"
                        className={inputCls(errors.phone)}
                      />
                    </Field>
                  </div>

                  <Field
                    label="Email Address *"
                    error={errors.email}
                  >
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) =>
                        update("email", e.target.value)
                      }
                      placeholder="rahim@email.com"
                      className={inputCls(errors.email)}
                    />
                  </Field>
                </div>
              </section>

              <Divider />

              {/* SHIPPING */}
              <section>
                <SectionHeading
                  icon={<MapPin className="w-5 h-5" />}
                  title="Shipping Address"
                />

                <div className="space-y-5">
                  <Field
                    label="Street Address *"
                    error={errors.address}
                  >
                    <input
                      value={form.address}
                      onChange={(e) =>
                        update("address", e.target.value)
                      }
                      placeholder="House 12, Road 5, Block A"
                      className={inputCls(errors.address)}
                    />
                  </Field>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <Field label="District *">
                      <select
                        value={form.district}
                        onChange={(e) =>
                          update("district", e.target.value)
                        }
                        className={inputCls()}
                      >
                        {BANGLADESH_DISTRICTS.map((district) => (
                          <option
                            key={district}
                            value={district}
                          >
                            {district}
                          </option>
                        ))}
                      </select>
                    </Field>

                    <Field
                      label="City *"
                      error={errors.city}
                    >
                      <input
                        value={form.city}
                        onChange={(e) =>
                          update("city", e.target.value)
                        }
                        placeholder="Dhaka"
                        className={inputCls(errors.city)}
                      />
                    </Field>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <Field
                      label="Area / Thana *"
                      error={errors.area}
                    >
                      <input
                        value={form.area}
                        onChange={(e) =>
                          update("area", e.target.value)
                        }
                        placeholder="Gulshan"
                        className={inputCls(errors.area)}
                      />
                    </Field>

                    <Field label="Postal Code">
                      <input
                        value={form.postalCode}
                        onChange={(e) =>
                          update("postalCode", e.target.value)
                        }
                        placeholder="1212"
                        className={inputCls()}
                      />
                    </Field>
                  </div>
                </div>
              </section>

              <Divider />

              {/* PAYMENT */}
              <section>
                <SectionHeading
                  icon={<CreditCard className="w-5 h-5" />}
                  title="Payment Method"
                />

                <button
                  type="button"
                  onClick={() =>
                    setPaymentMethod("cash_on_delivery")
                  }
                  className="w-full text-left rounded-2xl p-5 border-2 transition-all duration-200"
                  style={{
                    borderColor:
                      paymentMethod === "cash_on_delivery"
                        ? COLORS.active
                        : `${COLORS.accent}80`,
                    backgroundColor:
                      paymentMethod === "cash_on_delivery"
                        ? "#FFFBEA"
                        : "#FFFFFF",
                  }}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
                      style={{
                        backgroundColor: COLORS.accent,
                      }}
                    >
                      💵
                    </div>

                    <div className="flex-1">
                      <p className="font-bold text-slate-800">
                        Cash on Delivery
                      </p>

                      <p className="text-sm text-slate-500 mt-1">
                        Pay cash when your order arrives at
                        your doorstep.
                      </p>
                    </div>

                    <div
                      className="w-5 h-5 rounded-full border-2 flex items-center justify-center"
                      style={{
                        borderColor:
                          paymentMethod === "cash_on_delivery"
                            ? "#7C6A26"
                            : "#CBD5E1",
                      }}
                    >
                      {paymentMethod === "cash_on_delivery" && (
                        <div
                          className="w-2.5 h-2.5 rounded-full"
                          style={{
                            backgroundColor: "#7C6A26",
                          }}
                        />
                      )}
                    </div>
                  </div>
                </button>
              </section>

              <Divider />

              {/* CONFIRMATION */}
              <section>
                <SectionHeading
                  icon={<Check className="w-5 h-5" />}
                  title="Order Information"
                />

                <div
                  className="rounded-2xl p-5 space-y-4"
                  style={{
                    backgroundColor: "#F9FCFC",
                    border: `1px solid ${COLORS.accent}70`,
                  }}
                >
                  <InfoRow
                    label="Name"
                    value={form.fullName || "-"}
                  />

                  <InfoRow
                    label="Email"
                    value={form.email || "-"}
                  />

                  <InfoRow
                    label="Phone"
                    value={form.phone || "-"}
                  />

                  <InfoRow
                    label="Address"
                    value={
                      form.address
                        ? `${form.address}, ${
                            form.area
                              ? form.area + ", "
                              : ""
                          }${form.city || "-"}, ${
                            form.district
                          }`
                        : "-"
                    }
                  />

                  <InfoRow
                    label="Payment"
                    value={
                      PAYMENT_METHODS.find(
                        (method) => method.id === paymentMethod
                      )?.name || "Cash on Delivery"
                    }
                  />
                </div>
              </section>

              {/* PLACE ORDER */}
              <Button
                type="button"
                size="lg"
                onClick={placeOrder}
                isLoading={placing}
                className="w-full h-14 rounded-2xl text-base font-bold border-0 transition-all duration-200 hover:-translate-y-0.5"
                style={{
                  backgroundColor: COLORS.active,
                  color: "#3F3A23",
                  boxShadow:
                    "0 10px 25px rgba(246, 221, 131, 0.35)",
                }}
              >
                {placing ? "Placing Order..." : "Place Order"}
              </Button>
            </div>
          </div>

          {/* RIGHT SIDE — ORDER SUMMARY */}
          <div className="lg:sticky lg:top-24">
            <div
              className="bg-white rounded-3xl p-6 border"
              style={{
                borderColor: `${COLORS.accent}80`,
                boxShadow:
                  "0 15px 45px rgba(160, 213, 229, 0.15)",
              }}
            >
              <div className="flex items-center justify-between mb-5">
                <div>
                  <p
                    className="text-xs font-bold uppercase tracking-wider mb-1"
                    style={{ color: "#6AABB9" }}
                  >
                    Your Cart
                  </p>

                  <h3 className="font-bold text-xl text-slate-800">
                    Order Summary
                  </h3>
                </div>

                <div
                  className="px-3 py-1.5 rounded-full text-xs font-bold"
                  style={{
                    backgroundColor: COLORS.active,
                    color: "#514A2A",
                  }}
                >
                  {items.length}{" "}
                  {items.length === 1 ? "Item" : "Items"}
                </div>
              </div>

              {/* PRODUCTS */}
              <div className="space-y-4 max-h-[340px] overflow-y-auto pr-1">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-3 pb-4 border-b border-slate-100 last:border-0"
                  >
                    <div
                      className="relative w-16 h-20 rounded-xl overflow-hidden flex-shrink-0"
                      style={{
                        backgroundColor: `${COLORS.accent}35`,
                      }}
                    >
                      {item.product.images[0] ? (
                        <Image
                          src={item.product.images[0].url}
                          alt={item.product.name}
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center text-xl">
                          🛍️
                        </div>
                      )}

                      <span
                        className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold"
                        style={{
                          backgroundColor: COLORS.hover,
                          color: "#5C3940",
                        }}
                      >
                        {item.quantity}
                      </span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-700 line-clamp-2">
                        {item.product.name}
                      </p>

                      {item.variant?.color && (
                        <p className="text-xs text-slate-400 mt-1">
                          Color: {item.variant.color}
                        </p>
                      )}

                      {item.variant?.size && (
                        <p className="text-xs text-slate-400">
                          Size: {item.variant.size}
                        </p>
                      )}

                      <p
                        className="font-bold text-sm mt-2"
                        style={{ color: "#6AABB9" }}
                      >
                        {formatPrice(
                          item.price * item.quantity
                        )}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* TOTALS */}
              <div
                className="space-y-3 mt-5 pt-5 border-t"
                style={{
                  borderColor: `${COLORS.accent}70`,
                }}
              >
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">
                    Subtotal
                  </span>
                  <span className="font-medium text-slate-700">
                    {formatPrice(subtotal)}
                  </span>
                </div>

                {discount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-green-600">
                      Discount{" "}
                      {couponCode && `(${couponCode})`}
                    </span>

                    <span className="font-medium text-green-600">
                      -{formatPrice(discount)}
                    </span>
                  </div>
                )}

                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">
                    Shipping
                  </span>

                  <span
                    className={
                      shipping === 0
                        ? "font-semibold text-green-600"
                        : "font-medium text-slate-700"
                    }
                  >
                    {shipping === 0
                      ? "FREE"
                      : formatPrice(shipping)}
                  </span>
                </div>

                <div
                  className="flex justify-between items-center pt-4 mt-2 border-t"
                  style={{
                    borderColor: `${COLORS.accent}70`,
                  }}
                >
                  <span className="font-bold text-lg text-slate-800">
                    Total
                  </span>

                  <span
                    className="font-bold text-xl"
                    style={{ color: "#4F8795" }}
                  >
                    {formatPrice(total)}
                  </span>
                </div>
              </div>

              {/* TRUST BOX */}
              <div
                className="mt-6 rounded-2xl p-4"
                style={{
                  backgroundColor: `${COLORS.accent}30`,
                }}
              >
                <div className="flex items-start gap-3">
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{
                      backgroundColor: COLORS.active,
                    }}
                  >
                    ✓
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-slate-700">
                      Safe & Secure Checkout
                    </p>

                    <p className="text-xs text-slate-500 mt-1">
                      Your information is kept private and
                      secure.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------
   SECTION HEADING
-------------------------------- */

function SectionHeading({
  icon,
  title,
}: {
  icon: ReactNode;
  title: string;
}) {
  return (
    <div className="flex items-center gap-3 mb-5">
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center"
        style={{
          backgroundColor: "#E3F3F7",
          color: "#5F9AA8",
        }}
      >
        {icon}
      </div>

      <div>
        <h3 className="font-bold text-lg text-slate-800">
          {title}
        </h3>

        <div
          className="w-8 h-0.5 rounded-full mt-1"
          style={{
            backgroundColor: COLORS.active,
          }}
        />
      </div>
    </div>
  );
}

/* --------------------------------
   FIELD
-------------------------------- */

function Field({
  label,
  children,
  error,
}: {
  label: string;
  children: ReactNode;
  error?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-semibold text-slate-700 mb-2">
        {label}
      </label>

      {children}

      {error && (
        <p className="text-red-500 text-xs mt-1.5">
          {error}
        </p>
      )}
    </div>
  );
}

/* --------------------------------
   INPUT CLASS
-------------------------------- */

function inputCls(error?: string) {
  return cn(
    "w-full h-12 px-4 rounded-xl border-2 text-sm",
    "bg-[#FAF8EA] text-slate-800",
    "placeholder:text-slate-400",
    "outline-none transition-all duration-200",
    "focus:bg-white",
    "focus:ring-4",
    error
      ? "border-red-400 focus:border-red-400 focus:ring-red-100"
      : "border-[#A0D5E5]/50 focus:border-[#A0D5E5] focus:ring-[#A0D5E5]/20"
  );
}

/* --------------------------------
   DIVIDER
-------------------------------- */

function Divider() {
  return (
    <div
      className="h-px"
      style={{
        backgroundColor: `${COLORS.accent}50`,
      }}
    />
  );
}

/* --------------------------------
   INFO ROW
-------------------------------- */

function InfoRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
      <span className="text-xs font-medium text-slate-400">
        {label}
      </span>

      <span className="text-sm font-medium text-slate-700 sm:text-right break-words">
        {value}
      </span>
    </div>
  );
}

