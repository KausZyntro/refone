"use client";

import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/redux/store";
import { fetchCartSummary } from "@/redux/features/cartSlice";
import AddressSelector from "@/components/checkout/AddressSelector";
import CheckoutSummary from "@/components/checkout/CheckoutSummary";
import { FiLock } from "react-icons/fi";
import "./checkout.css";
import Link from "next/link";

export default function CheckoutPage() {
    const dispatch = useDispatch<AppDispatch>();
    const [mounted, setMounted] = useState(false);
    const [buyNowItem, setBuyNowItem] = useState<any>(null);
    const { user } = useSelector((state: RootState) => state.auth);
    const { items, isLoading, error } = useSelector((state: RootState) => state.cart);

    useEffect(() => {
        setMounted(true);
        if (new URLSearchParams(window.location.search).get("buyNow") === "1") {
            try {
                const savedBuyNowItem = sessionStorage.getItem("buyNowCheckoutItem");
                if (savedBuyNowItem) setBuyNowItem(JSON.parse(savedBuyNowItem));
            } catch {
                sessionStorage.removeItem("buyNowCheckoutItem");
            }
        }
        if (user?.id) {
            dispatch(fetchCartSummary(user.id));
        } else if (!user) {
            // Uncomment if you want strict route protection inside component
            // router.push("/login");
        }
    }, [dispatch, user]);

    if (!mounted) {
        return (
            <div className="checkout-page-wrapper loading">
                <div className="checkout-container">
                    <div className="skeleton-line title" />
                    <div className="checkout-layout">
                        <div className="checkout-left">
                            <div className="skeleton-card large" />
                        </div>
                        <div className="checkout-right">
                            <div className="skeleton-card summary" />
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (isLoading && items.length === 0) {
        return (
            <div className="checkout-page-wrapper loading">
                <div className="checkout-container">
                    <div className="skeleton-line title" />
                    <div className="checkout-layout">
                        <div className="checkout-left">
                            <div className="skeleton-card large" />
                        </div>
                        <div className="checkout-right">
                            <div className="skeleton-card summary" />
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (!isLoading && items.length === 0 && !buyNowItem) {
        return (
            <main className="checkout-empty-state">
                <h1>{error ? "Could not load your cart" : "Your cart is empty"}</h1>
                <p>{error || "Add an item to your cart before starting checkout."}</p>
                <Link href="/cart" className="btn-return">Return to Cart</Link>
            </main>
        );
    }

    // if (!isLoading && items.length === 0) {
    //     return (
    //         <div className="checkout-page-wrapper empty">
    //             <div className="checkout-container text-center">
    //                 <h2>Cannot proceed to checkout</h2>
    //                 <p>Your cart is empty.</p>
    //                 <button onClick={() => router.push("/")} className="btn-return">
    //                     Return to Shop
    //                 </button>
    //             </div>
    //         </div>
    //     );
        
    // }

    return (
        <div className="checkout-page-wrapper">
            <div className="checkout-container">

                <div className="checkout-header-main">
                    <div className="checkout-heading-copy">
                        <h1>Checkout</h1>
                        <p>Complete your order in just a few simple steps.</p>
                    </div>
                    <div className="secure-badge">
                        <FiLock /> Secure
                    </div>
                </div>

                <div className="checkout-layout">
                    {/* Left Panel: Address Selection */}
                    <div className="checkout-left">
                        <AddressSelector />
                    </div>

                    {/* Right Panel: Order Summary & Place Order */}
                    <div className="checkout-right">
                        <CheckoutSummary buyNowItem={buyNowItem} />
                    </div>
                </div>
            </div>
        </div>
    );
}
