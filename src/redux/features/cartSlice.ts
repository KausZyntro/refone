import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { cartAPI } from "@/services/api";
import type { AddToCartPayload, CartItem, CartState } from "@/types/cart";
import { parsePrice } from "@/utils/format";

// ── Thunk ─────────────────────────────────────────────────────────────────────
export const fetchCartSummary = createAsyncThunk(
    "cart/fetchCartSummary",
    async (userId: number | string, { rejectWithValue }) => {
        try {
            // A guest cart lives only in localStorage. Transfer its lines to
            // the account before reading the server cart, otherwise the fresh
            // (often empty) server response would replace the guest items.
            if (typeof window !== "undefined") {
                const guestCart = getSavedCart();
                for (const item of guestCart.items as CartItem[]) {
                    if (!item.product_id || !item.variant_id) continue;
                    await cartAPI.addToCart({
                        user_id: Number(userId),
                        product_id: Number(item.product_id),
                        variant_id: Number(item.variant_id),
                        quantity: Number(item.quantity) || 1,
                    });
                }
            }

            const response = await cartAPI.fetchCartSummary(userId);
            if (typeof window !== "undefined") {
                localStorage.removeItem(GUEST_CART_KEY);
            }
            return response as { status: string; code: string; message: string; data: { cart_items: CartItem[], pricing: import("@/types/cart").CartPricing } };
        } catch (error: any) {
            return rejectWithValue(
                error.response?.data?.message || "Failed to fetch cart summary"
            );
        }
    },
    {
        // Dedupe: the navbar, cart page and checkout page all request the same
        // summary on mount. Skip the repeat while one is in flight or when the
        // cached summary for this user is still fresh.
        condition: (userId, { getState }) => {
            const { cart } = getState() as { cart: CartState };
            const sameUser = cart.summaryUserId === Number(userId);

            // Check this before sameUser: while the first request is pending,
            // summaryUserId has not been set yet, so another caller would
            // otherwise start a second guest-cart migration and double qty.
            if (cart.isLoading) return false;
            if (!sameUser) return true;
            if (cart.lastFetchedAt && Date.now() - cart.lastFetchedAt < 30_000) return false;

            return true;
        },
    }
);

export const addToCart = createAsyncThunk(
    "cart/addToCart",
    async (payload: AddToCartPayload, { rejectWithValue }) => {
        try {
            const response = await cartAPI.addToCart(payload);
            // API envelope: { status, code, message, data: CartItem }
            return response as { status: string; code: string; message: string; data: CartItem };
        } catch (error: any) {
            return rejectWithValue(
                error.response?.data?.message || "Failed to add item to cart"
            );
        }
    }
);

export const removeFromCart = createAsyncThunk(
    "cart/removeItem",
    async (cart_id: number, { rejectWithValue }) => {
        try {
            await cartAPI.removeItem(cart_id);
            return { cart_id }
        } catch (error: any) {
            return rejectWithValue(
                error.response?.data?.message || "Failed to remove item from cart"
            );
        }
    }
);

export const updateCartQuantityThunk = createAsyncThunk(
    "cart/updateCartQuantity",
    async ({ cart_id, action }: { cart_id: number; action: "increase" | "decrease" }, { rejectWithValue }) => {
        try {
            const response = await cartAPI.updateCartQuantity(cart_id, action);
            return { cart_id, action, response };
        } catch (error: any) {
            return rejectWithValue(
                error.response?.data?.message || "Failed to update quantity"
            );
        }
    }
);


// ── Local Storage Helpers ─────────────────────────────────────────────────────
const GUEST_CART_KEY = "guest_cart";

const getSavedCart = () => {
    if (typeof window === "undefined") return { items: [], totalQuantity: 0, pricing: null };
    const saved = localStorage.getItem(GUEST_CART_KEY);
    if (!saved) return { items: [], totalQuantity: 0, pricing: null };
    try {
        return JSON.parse(saved);
    } catch (e) {
        console.error("Error parsing saved cart", e);
        return { items: [], totalQuantity: 0, pricing: null };
    }
};

const saveCart = (state: CartState) => {
    if (typeof window === "undefined") return;
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify({
        items: state.items,
        totalQuantity: state.totalQuantity,
        pricing: state.pricing
    }));
};

// ── Initial state ─────────────────────────────────────────────────────────────
const savedCart = getSavedCart();

const initialState: CartState = {
    items: savedCart.items,
    pricing: savedCart.pricing,
    totalQuantity: savedCart.totalQuantity,
    isLoading: false,
    error: null,
    successMessage: null,
    lastFetchedAt: 0,
    summaryUserId: null,
};

// ── Slice ─────────────────────────────────────────────────────────────────────
const cartSlice = createSlice({
    name: "cart",
    initialState,
    reducers: {
        /** Call this after the toast has been shown to reset both message fields. */
        clearCartMessage(state) {
            state.successMessage = null;
            state.error = null;
        },
        updateItemQuantity(state, action: import("@reduxjs/toolkit").PayloadAction<{ id: number; quantity: number }>) {
            const item = state.items.find(i => i.id === action.payload.id);
            if (item) {
                const diff = action.payload.quantity - Number(item.quantity);
                item.quantity = action.payload.quantity;

                const unitPrice = parsePrice(item.price?.selling_price);
                item.item_total = action.payload.quantity * unitPrice;
                state.totalQuantity += diff;

                if (state.pricing) {
                    state.pricing.subtotal = state.items.reduce((acc, curr) => acc + (curr.item_total || 0), 0);
                    state.pricing.grand_total = state.pricing.subtotal + state.pricing.delivery_charge + state.pricing.tax - state.pricing.discount;
                }
                saveCart(state);
            }
        },
        removeItem(state, action: import("@reduxjs/toolkit").PayloadAction<{ id: number }>) {
            const index = state.items.findIndex(i => i.id === action.payload.id);
            if (index !== -1) {
                const item = state.items[index];
                state.totalQuantity -= Number(item.quantity);
                state.items.splice(index, 1);

                if (state.pricing) {
                    state.pricing.subtotal = state.items.reduce((acc, curr) => acc + (curr.item_total || 0), 0);
                    state.pricing.grand_total = state.pricing.subtotal + state.pricing.delivery_charge + state.pricing.tax - state.pricing.discount;
                }
                saveCart(state);
            }
        },
        clearCart(state) {
            state.items = [];
            state.totalQuantity = 0;
            state.pricing = null;
            if (typeof window !== "undefined") {
                localStorage.removeItem(GUEST_CART_KEY);
            }
        },
        addLocalItem(state, action: import("@reduxjs/toolkit").PayloadAction<CartItem>) {
            const newItem = action.payload;
            const idx = state.items.findIndex(
                (i) => i.product_id === newItem.product_id && i.variant_id === newItem.variant_id
            );

            if (idx !== -1) {
                const existingQty = Number(state.items[idx].quantity) || 0;
                const newQty = Number(newItem.quantity) || 1;
                state.items[idx] = {
                    ...newItem,
                    quantity: String(existingQty + newQty)
                };
            } else {
                state.items.push(newItem);
            }

            // Sync total quantity
            state.totalQuantity = state.items.reduce(
                (total, item) => total + Number(item.quantity),
                0
            );

            // Sync pricing
            if (state.pricing) {
                state.pricing.subtotal = state.items.reduce((acc, curr) => {
                    const unitPrice = parsePrice(curr.price?.selling_price);
                    const itemTotal = Number(curr.quantity) * unitPrice;
                    return acc + itemTotal;
                }, 0);
                state.pricing.grand_total = state.pricing.subtotal + state.pricing.delivery_charge + state.pricing.tax - state.pricing.discount;
            } else {
                // Initialize pricing if null
                const subtotal = state.items.reduce((acc, curr) => {
                    const unitPrice = parsePrice(curr.price?.selling_price);
                    return acc + (Number(curr.quantity) * unitPrice);
                }, 0);
                state.pricing = {
                    subtotal,
                    delivery_charge: 0,
                    discount: 0,
                    tax: 0,
                    grand_total: subtotal
                };
            }
            saveCart(state);
        },
        increaseQuantity(state, action: import("@reduxjs/toolkit").PayloadAction<{ id: number }>) {
            const item = state.items.find(i => Number(i.id) === Number(action.payload.id));
            if (item) {
                const currentQty = Number(item.quantity) || 1;
                const newQty = currentQty + 1;
                item.quantity = newQty;

                const unitPrice = parsePrice(item.price?.selling_price);
                item.item_total = newQty * unitPrice;
                state.totalQuantity += 1;

                if (state.pricing) {
                    state.pricing.subtotal = state.items.reduce((acc, curr) => acc + (curr.item_total || 0), 0);
                    state.pricing.grand_total = state.pricing.subtotal + state.pricing.delivery_charge + state.pricing.tax - state.pricing.discount;
                }
                saveCart(state);
            }
        },
        decreaseQuantity(state, action: import("@reduxjs/toolkit").PayloadAction<{ id: number }>) {
            const item = state.items.find(i => Number(i.id) === Number(action.payload.id));
            if (item && Number(item.quantity) > 1) {
                const currentQty = Number(item.quantity) || 1;
                const newQty = currentQty - 1;
                item.quantity = newQty;

                const unitPrice = parsePrice(item.price?.selling_price);
                item.item_total = newQty * unitPrice;
                state.totalQuantity -= 1;

                if (state.pricing) {
                    state.pricing.subtotal = state.items.reduce((acc, curr) => acc + (curr.item_total || 0), 0);
                    state.pricing.grand_total = state.pricing.subtotal + state.pricing.delivery_charge + state.pricing.tax - state.pricing.discount;
                }
                saveCart(state);
            }
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchCartSummary.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(fetchCartSummary.fulfilled, (state, { payload, meta }) => {
                state.isLoading = false;
                state.lastFetchedAt = Date.now();
                state.summaryUserId = Number(meta.arg);
                const items = payload.data?.cart_items || [];
                state.items = items;
                
                // Robust pricing fallback: if API returns 0 or null pricing, calculate it on frontend
                let apiPricing = payload.data?.pricing;
                if (!apiPricing || parsePrice(apiPricing.subtotal) === 0) {
                    const subtotal = items.reduce((acc, curr) => {
                        const unitPrice = parsePrice(curr.price?.selling_price);
                        return acc + (Number(curr.quantity) * unitPrice);
                    }, 0);
                    state.pricing = {
                        subtotal,
                        delivery_charge: apiPricing?.delivery_charge || 0,
                        discount: apiPricing?.discount || 0,
                        tax: apiPricing?.tax || 0,
                        grand_total: subtotal + (apiPricing?.delivery_charge || 0) + (apiPricing?.tax || 0) - (apiPricing?.discount || 0)
                    };
                } else {
                    state.pricing = apiPricing;
                }

                state.totalQuantity = items.reduce(
                    (total, item) => total + Number(item.quantity),
                    0
                );
            })
            .addCase(fetchCartSummary.rejected, (state, { payload }) => {
                state.isLoading = false;
                state.error = payload as string;
            })
            .addCase(addToCart.pending, (state) => {
                state.isLoading = true;
                state.error = null;
                state.successMessage = null;
            })
            // .addCase(addToCart.fulfilled, (state, { payload }) => {
            //     state.isLoading = false;
            //     const idx = state.items.findIndex((i) => i.id === payload.data.id);
            //     if (idx !== -1) {
            //         state.items[idx] = payload.data;
            //     } else {
            //         state.items.push(payload.data);
            //     }
            //     state.successMessage = payload.message || "Item added to cart";
            // })
            .addCase(addToCart.fulfilled, (state, { payload }) => {
                state.isLoading = false;
                // Force the next summary read to come from the server.
                state.lastFetchedAt = 0;

                const newItem = payload.data;
                if (!newItem) {
                    state.successMessage = payload.message || "Item added to cart";
                    return;
                }

                const idx = state.items.findIndex(
                    (i) => i.product_id === newItem.product_id && i.variant_id === newItem.variant_id
                );

                if (idx !== -1) {
                    // `cart/add` returns the cart row with its already-updated
                    // (cumulative) quantity, so take that value as-is. Adding it
                    // to the locally stored quantity would double-count the item.
                    const existing = state.items[idx];
                    const quantity = Number(newItem.quantity) || Number(existing.quantity) || 1;
                    const unitPrice = parsePrice(
                        existing.price?.selling_price ?? newItem.price?.selling_price
                    );
                    state.items[idx] = {
                        ...existing,
                        ...newItem,
                        quantity,
                        item_total: unitPrice > 0 ? unitPrice * quantity : existing.item_total,
                    };
                } else {
                    state.items.push(newItem);
                }

                // ✅ IMPORTANT: total quantity aur pricing update karo
                state.totalQuantity = state.items.reduce(
                    (total, item) => total + Number(item.quantity),
                    0
                );

                if (state.pricing) {
                    state.pricing.subtotal = state.items.reduce((acc, curr) => {
                        const unitPrice = parsePrice(curr.price?.selling_price);
                        const itemTotal = Number(curr.quantity) * unitPrice;
                        return acc + itemTotal;
                    }, 0);
                    state.pricing.grand_total = state.pricing.subtotal + state.pricing.delivery_charge + state.pricing.tax - state.pricing.discount;
                }

                state.successMessage = payload.message || "Item added to cart";
            })
            .addCase(addToCart.rejected, (state, { payload }) => {
                state.isLoading = false;
                state.error = payload as string;
            })
            .addCase(removeFromCart.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(removeFromCart.fulfilled, (state, { payload }) => {
                state.isLoading = false;
                state.lastFetchedAt = 0;

                const cartId = payload.cart_id;
                const index = state.items.findIndex(i => i.id === cartId);
                if (index !== -1) {
                    const item = state.items[index];
                    state.totalQuantity -= Number(item.quantity);
                    state.items.splice(index, 1);
                }

                if (state.pricing) {
                    state.pricing.subtotal = state.items.reduce(
                        (acc, curr) => acc + (curr.item_total || 0),
                        0
                    );
                    state.pricing.grand_total =
                        state.pricing.subtotal +
                        state.pricing.delivery_charge +
                        state.pricing.tax -
                        state.pricing.discount;
                }

                // state.successMessage = payload.message || "Item removed from cart";
            })
            .addCase(removeFromCart.rejected, (state, { payload }) => {
                state.isLoading = false;
                state.error = payload as string;
            })
            .addCase(updateCartQuantityThunk.pending, (state, { meta }) => {
                state.isLoading = true;
                state.error = null;

                // Optimistic Update
                const { cart_id, action } = meta.arg;
                const item = state.items.find((i) => Number(i.id) === Number(cart_id));
                if (item) {
                    const currentQty = Number(item.quantity) || 1;
                    const newQty = action === "increase" ? currentQty + 1 : (currentQty > 1 ? currentQty - 1 : currentQty);

                    if (newQty !== currentQty) {
                        item.quantity = newQty;
                        const unitPrice = parsePrice(item.price?.selling_price);
                        item.item_total = newQty * unitPrice;
                        state.totalQuantity += (action === "increase" ? 1 : -1);

                        if (state.pricing) {
                            state.pricing.subtotal = state.items.reduce((acc, curr) => acc + (curr.item_total || 0), 0);
                            state.pricing.grand_total = state.pricing.subtotal + state.pricing.delivery_charge + state.pricing.tax - state.pricing.discount;
                        }
                    }
                }
            })
            .addCase(updateCartQuantityThunk.fulfilled, (state) => {
                state.isLoading = false;
                state.lastFetchedAt = 0;
            })
            .addCase(updateCartQuantityThunk.rejected, (state, { payload, meta }) => {
                state.isLoading = false;
                state.error = payload as string;

                // Rollback or Re-fetch? For now, we logic to revert could be complex.
                // It's better to re-fetch cart summary on error to ensure sync.
            })
            // Clear the logged-in user's cart when they log out so the badge
            // count does not stay on screen.
            .addCase("auth/logout", (state) => {
                state.items = [];
                state.pricing = null;
                state.totalQuantity = 0;
                state.isLoading = false;
                state.error = null;
                state.successMessage = null;
                state.lastFetchedAt = 0;
                state.summaryUserId = null;
                if (typeof window !== "undefined") {
                    localStorage.removeItem(GUEST_CART_KEY);
                }
            });
    },
});

export const { clearCartMessage, updateItemQuantity, removeItem, clearCart, addLocalItem, increaseQuantity, decreaseQuantity } = cartSlice.actions;
export default cartSlice.reducer;
