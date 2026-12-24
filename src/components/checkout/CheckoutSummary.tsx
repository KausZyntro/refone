"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/redux/store";
import { useRouter } from "next/navigation";
import { FiLock, FiRefreshCw, FiShield } from "react-icons/fi";

import RazorpayButton from "./RazorpayButton";

const CheckoutSummary: React.FC<{ buyNowItem?: any | null }> = ({ buyNowItem = null }) => {
    const [paymentMethod, setPaymentMethod] = useState<"online" | "cod">("online");
    const dispatch = useDispatch<AppDispatch>();
    const router = useRouter();

    // Auth, Cart, Address, and Order state
    const { user } = useSelector((state: RootState) => state.auth);
    const { items, pricing, totalQuantity } = useSelector((state: RootState) => state.cart);
    const { selectedAddressId } = useSelector((state: RootState) => state.address);
    const { isLoading: isPlacingOrder, isProcessingPayment } = useSelector((state: RootState) => state.order);



    const p = pricing || {
        subtotal: 0,
        delivery_charge: 0,
        discount: 0,
        tax: 0,
        grand_total: 0,
    };

    const checkoutItems = buyNowItem ? [buyNowItem] : items;
    const checkoutSubtotal = buyNowItem ? Number(buyNowItem.item_total || 0) : Number(p.subtotal || 0);
    const finalGrandTotal = Math.max(0, buyNowItem ? checkoutSubtotal : Number(p.grand_total || 0));

    const formatPrice = (amount: number) => {
        return `₹ ${amount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    };

    return (
        <div className="checkout-summary-card">
            <h3 className="checkout-summary-title">Order Summary</h3>

            {/* Micro items display */}
            <div className="checkout-items-preview">
                {checkoutItems.length === 0 ? (
                    <p className="text-sm text-gray-500">Your cart is empty.</p>
                ) : (
                    checkoutItems.map((item) => {
                        // Robust price and variant extraction
                        const unitPrice = item.price?.selling_price 
                            ? (typeof item.price.selling_price === 'string' 
                                ? parseFloat(item.price.selling_price.replace(/[^\d.]/g, '')) 
                                : item.price.selling_price)
                            : 0;
                        
                        const quantity = Number(item.quantity || 0);
                        const totalPrice = unitPrice * quantity;

                        // API can sometimes return variant as an array or a single object
                        const variantData = Array.isArray(item.variant) ? item.variant[0] : item.variant;
                        const imageUrl = variantData?.images?.[0]?.image_url || (variantData as any)?.image_url;

                        return (
                            <div key={item.id} className="checkout-item-micro">
                                <div className="checkout-item-micro-img">
                                    {imageUrl ? (
                                        <Image src={imageUrl} alt={item.product?.name || "Product"} fill sizes="48px" className="object-cover" style={{ objectFit: "contain" }} />
                                    ) : (
                                        <div className="no-img-micro" />
                                    )}
                                </div>
                                <div className="checkout-item-micro-details">
                                    <p className="micro-title">{item.product?.name || "Product"}</p>
                                    <p className="micro-qty">Qty: {quantity}</p>
                                </div>
                                <div className="checkout-item-micro-price">
                                    {formatPrice(totalPrice)}
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            <hr className="summary-divider" />



            {/* Pricing Details */}
            <div className="summary-breakdown">
                <div className="summary-row">
                    <span>Items ({buyNowItem ? 1 : totalQuantity}):</span>
                    <span>{formatPrice(checkoutSubtotal)}</span>
                </div>
                <div className="summary-row">
                    <span>Delivery:</span>
                    {buyNowItem || p.delivery_charge === 0 ? (
                        <span className="text-success">Free</span>
                    ) : (
                        <span>{formatPrice(p.delivery_charge)}</span>
                    )}
                </div>
                <div className="summary-row">
                    <span>Tax:</span>
                    <span>{formatPrice(buyNowItem ? 0 : p.tax)}</span>
                </div>
                {!buyNowItem && p.discount > 0 && (
                    <div className="summary-row text-success">
                        <span>Base Discount:</span>
                        <span>-{formatPrice(p.discount)}</span>
                    </div>
                )}
            </div>

            <hr className="summary-divider" />

            <div className="summary-grand-total">
                <span>Order Total:</span>
                <span className="grand-total-val">{formatPrice(finalGrandTotal)}</span>
            </div>
            {paymentMethod === "cod" && (
                <div className="cod-payment-breakdown" aria-label="Cash on delivery payment breakdown">
                    <div><span>Due Online Now (Token)</span><strong>{formatPrice(Math.min(300, finalGrandTotal))}</strong></div>
                    <div><span>Pay on Delivery</span><strong>{formatPrice(Math.max(0, finalGrandTotal - 300))}</strong></div>
                </div>
            )}

            <div className="checkout-payment-options" role="radiogroup" aria-label="Payment method">
                <label className={`checkout-payment-option${paymentMethod === "online" ? " selected" : ""}`}>
                    <input
                        type="radio"
                        name="checkout-payment-method"
                        value="online"
                        checked={paymentMethod === "online"}
                        onChange={() => setPaymentMethod("online")}
                    />
                    <span><strong>Pay online</strong><small>Pay the full order amount using Razorpay</small></span>
                </label>
                <label className={`checkout-payment-option cod-payment-option${paymentMethod === "cod" ? " selected" : ""}`}>
                    <input
                        type="radio"
                        name="checkout-payment-method"
                        value="cod"
                        checked={paymentMethod === "cod"}
                        onChange={() => setPaymentMethod("cod")}
                    />
                    <span><strong>Cash on delivery</strong><small>Pay ₹300 online now; pay the remaining balance on delivery</small></span>
                </label>
            </div>

            <RazorpayButton
                className="btn-place-order"
                label={paymentMethod === "cod" ? "Pay ₹300 & Place COD Order" : "Secure Checkout"}
                amount={paymentMethod === "cod" ? 300 : finalGrandTotal}
                paymentMethod={paymentMethod}
                checkoutItems={checkoutItems}
                preserveCart={!!buyNowItem}
            />

            <div className="checkout-trust-strip">
                <p className="checkout-secure-payment">
                    <FiShield aria-hidden="true" />
                    <span>100% Secure Payments powered by <strong>Razorpay</strong></span>
                </p>
                <div className="checkout-trust-benefits">
                    <div><FiLock aria-hidden="true" /><span>256-bit SSL<br />Encrypted</span></div>
                    <div><FiRefreshCw aria-hidden="true" /><span>7-Day Easy<br />Replacement</span></div>
                    <div><FiShield aria-hidden="true" /><span>12-Month<br />Warranty</span></div>
                </div>
            </div>

            {!selectedAddressId && checkoutItems.length > 0 && (
                <p className="checkout-warning">Please select a delivery address to proceed.</p>
            )}
        </div>
    );
};
;

export default CheckoutSummary;
