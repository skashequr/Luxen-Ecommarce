"use client";

import { useState } from "react";
import Image from "next/image";
import { Check, CreditCard, Smartphone, DollarSign } from "lucide-react";
import { useCartStore } from "@/store/cart";
import { Button } from "@/components/ui/button";
import { formatPrice, isValidEmail, isValidPhone, cn } from "@/lib/utils";
import { toast } from "@/components/ui/toaster";
import { PAYMENT_METHODS } from "@/lib/data";
import { createOrder } from "@/server/actions/orders";
import type { PaymentMethod } from "@/types";

type Step = "information" | "shipping" | "payment" | "confirmation";

const STEPS: { id: Step; label: string }[] = [
  { id: "information", label: "Information" },
  { id: "shipping", label: "Shipping" },
  { id: "payment", label: "Payment" },
  { id: "confirmation", label: "Confirmation" },
];

const BANGLADESH_DISTRICTS = [
  "Dhaka", "Chittagong", "Rajshahi", "Khulna", "Barishal",
  "Sylhet", "Mymensingh", "Rangpur", "Comilla", "Gazipur", "Narayanganj",
];

export function CheckoutClient() {
  const { items, subtotal, discount, shipping, total, couponCode, clearCart } = useCartStore();
  const [step, setStep] = useState<Step>("information");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash_on_delivery");
  const [orderId, setOrderId] = useState("");
  const [placing, setPlacing] = useState(false);
  const [form, setForm] = useState({
    fullName: "", email: "", phone: "", address: "",
    area: "", city: "", district: "Dhaka", postalCode: "",
    sameAsBilling: true,
  });
  const [errors, setErrors] = useState<Partial<typeof form>>({});

  const update = (field: keyof typeof form, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const validateInfo = () => {
    const newErrors: Partial<typeof form> = {};
    if (!form.fullName.trim()) newErrors.fullName = "Full name is required";
    if (!isValidEmail(form.email)) newErrors.email = "Valid email is required";
    if (!isValidPhone(form.phone)) newErrors.phone = "Valid Bangladesh phone number required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateShipping = () => {
    const newErrors: Partial<typeof form> = {};
    if (!form.address.trim()) newErrors.address = "Address is required";
    if (!form.city.trim()) newErrors.city = "City is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const placeOrder = async () => {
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
    setPlacing(false);
    if (res.ok && res.orderNumber) {
      setOrderId(res.orderNumber);
      clearCart();
      setStep("confirmation");
      toast.success("Order placed successfully!");
    } else {
      toast.error(res.error ?? "Could not place your order. Please try again.");
    }
  };

  const handleNext = () => {
    if (step === "information" && validateInfo()) setStep("shipping");
    else if (step === "shipping" && validateShipping()) setStep("payment");
    else if (step === "payment") void placeOrder();
  };

  const stepIndex = STEPS.findIndex((s) => s.id === step);

  if (items.length === 0 && step !== "confirmation") {
    return (
      <div className="text-center py-20">
        <p className="text-5xl mb-4">🛍️</p>
        <h2 className="font-serif text-2xl font-bold mb-3">Your cart is empty</h2>
        <p className="text-muted mb-6">Add some products before checking out.</p>
        <a href="/new-arrivals" className="inline-flex items-center px-6 py-3 bg-gold text-navy rounded-xl font-semibold hover:opacity-90 transition-opacity">
          Start Shopping
        </a>
      </div>
    );
  }

  return (
    <div className="grid lg:grid-cols-[1fr_400px] gap-8">
      {/* Left: Form */}
      <div>
        {/* Progress Steps */}
        <div className="flex items-center mb-8">
          {STEPS.map((s, i) => (
            <div key={s.id} className="flex items-center">
              <div className="flex items-center gap-2">
                <div
                  className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all",
                    i < stepIndex
                      ? "bg-green-500 text-white"
                      : i === stepIndex
                      ? "bg-gold text-navy"
                      : "bg-navy/10 dark:bg-ivory/10 text-muted"
                  )}
                >
                  {i < stepIndex ? <Check className="w-4 h-4" /> : i + 1}
                </div>
                <span className={cn("text-sm font-medium hidden sm:block", i === stepIndex ? "text-navy dark:text-ivory" : "text-muted")}>
                  {s.label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={cn("flex-1 h-px mx-3", i < stepIndex ? "bg-green-500" : "bg-navy/10 dark:bg-ivory/10")} />
              )}
            </div>
          ))}
        </div>

        {/* Step: Information */}
        {step === "information" && (
          <div className="space-y-5">
            <h2 className="font-semibold text-lg">Contact Information</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Full Name *" error={errors.fullName}>
                <input value={form.fullName} onChange={(e) => update("fullName", e.target.value)}
                  placeholder="Rahim Ahmed" className={inputCls(errors.fullName)} />
              </Field>
              <Field label="Phone Number *" error={errors.phone}>
                <input value={form.phone} onChange={(e) => update("phone", e.target.value)}
                  placeholder="01700000000" className={inputCls(errors.phone)} />
              </Field>
            </div>
            <Field label="Email Address *" error={errors.email}>
              <input type="email" value={form.email} onChange={(e) => update("email", e.target.value)}
                placeholder="rahim@email.com" className={inputCls(errors.email)} />
            </Field>
          </div>
        )}

        {/* Step: Shipping */}
        {step === "shipping" && (
          <div className="space-y-5">
            <h2 className="font-semibold text-lg">Shipping Address</h2>
            <Field label="Street Address *" error={errors.address}>
              <input value={form.address} onChange={(e) => update("address", e.target.value)}
                placeholder="House 12, Road 5, Block A" className={inputCls(errors.address)} />
            </Field>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Area / Thana">
                <input value={form.area} onChange={(e) => update("area", e.target.value)}
                  placeholder="Gulshan" className={inputCls()} />
              </Field>
              <Field label="City *" error={errors.city}>
                <input value={form.city} onChange={(e) => update("city", e.target.value)}
                  placeholder="Dhaka" className={inputCls(errors.city)} />
              </Field>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="District">
                <select value={form.district} onChange={(e) => update("district", e.target.value)} className={inputCls()}>
                  {BANGLADESH_DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </Field>
              <Field label="Postal Code">
                <input value={form.postalCode} onChange={(e) => update("postalCode", e.target.value)}
                  placeholder="1212" className={inputCls()} />
              </Field>
            </div>
          </div>
        )}

        {/* Step: Payment */}
        {step === "payment" && (
          <div className="space-y-5">
            <h2 className="font-semibold text-lg">Payment Method</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {PAYMENT_METHODS.map((method) => (
                <label
                  key={method.id}
                  className={cn(
                    "flex items-center gap-3 p-4 border-2 rounded-xl cursor-pointer transition-all",
                    paymentMethod === method.id
                      ? "border-gold bg-gold/5"
                      : "border-navy/10 dark:border-ivory/10 hover:border-gold/40"
                  )}
                >
                  <input
                    type="radio"
                    name="payment"
                    value={method.id}
                    checked={paymentMethod === method.id}
                    onChange={() => setPaymentMethod(method.id as PaymentMethod)}
                    className="w-4 h-4 accent-gold"
                  />
                  <span className="text-2xl">{typeof method.icon === "string" && method.icon.startsWith("/") ? "💳" : method.icon}</span>
                  <div>
                    <p className="font-medium text-sm">{method.name}</p>
                    <p className="text-xs text-muted">{method.description}</p>
                  </div>
                </label>
              ))}
            </div>

            {paymentMethod === "bkash" || paymentMethod === "nagad" || paymentMethod === "rocket" ? (
              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl text-sm text-blue-700 dark:text-blue-300">
                <p className="font-medium mb-1">📱 Mobile Banking Instructions:</p>
                <p>You'll receive a payment request on your mobile after order confirmation. Please complete the payment within 30 minutes.</p>
              </div>
            ) : paymentMethod === "cash_on_delivery" ? (
              <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-xl text-sm text-green-700 dark:text-green-300">
                <p>💵 Pay cash when your order arrives at your doorstep. Our delivery partner will collect the payment.</p>
              </div>
            ) : null}
          </div>
        )}

        {/* Step: Confirmation */}
        {step === "confirmation" && (
          <div className="text-center py-12">
            <div className="w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-6">
              <Check className="w-10 h-10 text-green-500" />
            </div>
            <h2 className="font-serif text-2xl font-bold mb-2">Order Placed Successfully!</h2>
            <p className="text-muted mb-1">Order ID: <span className="font-mono font-bold text-navy dark:text-ivory">{orderId}</span></p>
            <p className="text-muted text-sm mb-6">
              We've sent a confirmation to <strong>{form.email}</strong>. You'll receive an SMS when your order is shipped.
            </p>
            <div className="flex gap-3 justify-center">
              <a href={`/track-order?order=${orderId}`} className="px-6 py-3 bg-navy dark:bg-gold text-ivory dark:text-navy rounded-xl font-medium hover:opacity-90 transition-opacity">
                Track Order
              </a>
              <a href="/" className="px-6 py-3 border border-navy/20 dark:border-ivory/20 rounded-xl font-medium hover:border-gold transition-colors">
                Continue Shopping
              </a>
            </div>
          </div>
        )}

        {step !== "confirmation" && (
          <div className="flex items-center justify-between mt-8">
            {stepIndex > 0 && (
              <button
                onClick={() => setStep(STEPS[stepIndex - 1].id)}
                className="text-sm text-muted hover:text-navy dark:hover:text-ivory transition-colors"
              >
                ← Back
              </button>
            )}
            <Button variant="gold" size="lg" className="ml-auto" onClick={handleNext} isLoading={placing}>
              {step === "payment" ? "Place Order" : "Continue →"}
            </Button>
          </div>
        )}
      </div>

      {/* Right: Order Summary */}
      <div className="lg:sticky lg:top-24 h-fit">
        <div className="bg-ivory-dark dark:bg-navy-light rounded-2xl p-6">
          <h3 className="font-serif font-bold text-lg mb-5">Order Summary</h3>
          <div className="space-y-3 mb-5 max-h-60 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item.id} className="flex gap-3">
                <div className="relative w-16 h-20 rounded-lg overflow-hidden bg-navy/10 flex-shrink-0">
                  {item.product.images[0] ? (
                    <Image src={item.product.images[0].url} alt={item.product.name} fill className="object-cover" />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-xl">🛍️</div>
                  )}
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-navy text-ivory text-xs rounded-full flex items-center justify-center font-bold">
                    {item.quantity}
                  </span>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium line-clamp-2">{item.product.name}</p>
                  {item.variant?.color && <p className="text-xs text-muted">{item.variant.color}</p>}
                  <p className="text-gold font-bold text-sm mt-1">{formatPrice(item.price * item.quantity)}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="space-y-2 text-sm border-t border-navy/10 dark:border-ivory/10 pt-4">
            <div className="flex justify-between">
              <span className="text-muted">Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-green-600 dark:text-green-400">
                <span>Discount {couponCode && `(${couponCode})`}</span>
                <span>-{formatPrice(discount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-muted">Shipping</span>
              <span className={shipping === 0 ? "text-green-600 dark:text-green-400" : ""}>
                {shipping === 0 ? "FREE" : formatPrice(shipping)}
              </span>
            </div>
            <div className="flex justify-between font-bold text-base pt-2 border-t border-navy/10 dark:border-ivory/10">
              <span>Total</span>
              <span className="text-gold">{formatPrice(total)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children, error }: { label: string; children: React.ReactNode; error?: string }) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1.5">{label}</label>
      {children}
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
}

function inputCls(error?: string) {
  return cn(
    "w-full h-11 px-4 rounded-xl border text-sm focus:outline-none focus:border-gold transition-colors bg-ivory dark:bg-navy",
    error ? "border-red-400" : "border-navy/20 dark:border-ivory/20"
  );
}
