import axios from "axios";
import type { AddToCartPayload } from "@/types/cart";
import { slugify } from "@/utils/slug";

// Using environment variable or fallback to a local API 
// const API_URL_BASE = process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_AUTH_BASE_URL || "https://api-auth.refones.com/api";
// const API_URL = API_URL_BASE.endsWith("/") ? API_URL_BASE : `${API_URL_BASE}/`;

// const API_URL_BASEE = process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_AUTHE_BASE_URL || "https://refones.com/api-auth_v1/api";
// const API_URLE = API_URL_BASEE.endsWith("/") ? API_URL_BASEE : `${API_URL_BASEE}/`;


const API_URL_BASE = process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_AUTHE_BASE_URL || "https://refones.com/api-auth_v1/api";
const API_URL = API_URL_BASE.endsWith("/") ? API_URL_BASE : `${API_URL_BASE}/`;

const API_URL_BASEE = process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_AUTH_BASE_URL || "https://api-auth.refones.com/api";
const API_URLE = API_URL_BASEE.endsWith("/") ? API_URL_BASEE : `${API_URL_BASEE}/`;

const api = axios.create({
    baseURL: API_URL,
    timeout: 20000,
    headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
    }
});

const apie = axios.create({
    baseURL: API_URLE,
    timeout: 20000,
    headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
    }
});

// Pincode delivery checks are served by the UAT backend, which lives on a
// different base path from the store API instances above.
const DELIVERY_URL_BASE = process.env.NEXT_PUBLIC_DELIVERY_API_URL || "https://refones.com/ApiAuthUat/api";
const DELIVERY_URL = DELIVERY_URL_BASE.endsWith("/") ? DELIVERY_URL_BASE : `${DELIVERY_URL_BASE}/`;

const deliveryApi = axios.create({
    baseURL: DELIVERY_URL,
    timeout: 20000,
    headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
    }
});


// Interceptor to add token to requests
api.interceptors.request.use((config) => {
    if (typeof window !== "undefined") {
        const authStore = localStorage.getItem("auth");
        let token = null;
        if (authStore) {
            try {
                const parsedAuth = JSON.parse(authStore);
                token = parsedAuth.token;
            } catch (e) {
                console.error("Error parsing auth token", e);
            }
        }

        if (token && config.headers) {
            config.headers.Authorization = `Bearer ${token}`;
            // config.headers.Authorization = token;
        }
        

    }
    return config;
});

// Remove local auth/provider as they are imported from firebase.ts


export const authAPI = {
    login: async (identifier: string, password?: string) => {
        const payload: any = {};
        if (identifier.includes("@")) {
            payload.email = identifier;
        } else {
            payload.phone = identifier;
        }
        if (password) payload.password = password;
        const response = await api.post("login", payload);
        return response.data;
    },
    register: async (data: { name: string; email: string; password: string; phone: string; role_id?: number }) => {
        const payload = { ...data, role_id: data.role_id || 3 };
        const response = await api.post("register", payload);
        return response.data;
    },
    verifyOTP: async (user_id: number, otp: string, device_name: string = "web") => {
        const response = await api.post("verify-otp", { user_id, otp, device_name });
        return response.data;
    },
    sendMobileOtp: async (mobile: string) => {
        const response = await api.post("mobile/send-otp", { mobile });
        return response.data;
    },
    verifyMobileOtp: async (mobile: string, otp: string, device_name: string = "web") => {
        const response = await api.post("mobile/verify-otp", { mobile, otp, device_name });
        return response.data;
    },
    forgotPassword: async (email: string) => {
        const response = await api.post("forgot-password", { email });
        return response.data;
    },
    resetPassword: async (user_id: number, otp: string, new_password: string) => {
        const formData = new FormData();
        formData.append("user_id", user_id.toString());
        formData.append("otp", otp);
        formData.append("new_password", new_password);

        const response = await api.post("reset-password", formData, {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        });
        return response.data;
    },
    googleLogin: async () => {
        const [{ signInWithPopup, signInWithRedirect }, { auth, googleProvider }] = await Promise.all([
            import("firebase/auth"),
            import("./firebase"),
        ]);

        let result;
        try {
            result = await signInWithPopup(auth, googleProvider);
        } catch (error: any) {
            // The browser blocked the popup. Fall back to the redirect flow;
            // the login then finishes in googleLoginComplete() after Google
            // sends the user back.
            if (error?.code === "auth/popup-blocked") {
                await signInWithRedirect(auth, googleProvider);
                return null;
            }
            throw error;
        }

        const user = result.user;

        const formData = new FormData();
        formData.append("email", user.email || "");

        const response = await api.post(
            "google-login",
            formData,
            {
                headers: {
                    "Content-Type": "multipart/form-data",
                    "Accept": "application/json",
                },
            }
        );

        return response.data;
    },
    googleLoginComplete: async () => {
        // Finish Google sign-in after the redirect back from Google.
        const [{ getRedirectResult }, { auth }] = await Promise.all([
            import("firebase/auth"),
            import("./firebase"),
        ]);

        const result = await getRedirectResult(auth);
        const user = result?.user;
        if (!user) {
            return null;
        }

        // Prepare form-data
        const formData = new FormData();
        formData.append("email", user.email || "");

        // Backend API call
        const response = await api.post(
            "google-login",
            formData,
            {
                headers: {
                    "Content-Type": "multipart/form-data",
                    "Accept": "application/json",
                },
            }
        );

        return response.data;
    },

};

export const userAPI = {
    getUserProfile: async () => {
        const response = await api.get("user-profile");
        return response.data;
    },
    updateProfile: async (data: { name: string; email: string; phone: string }) => {
        const response = await api.put("profile/update", data);
        return response.data;
    }
};

export const productAPI = {
    getDashboardCampaigns: async () => {
        const response = await api.get("products/dashboard-data");
        return response.data;
    },
    getProductById: async (productId: number | string) => {
        const response = await api.get(`products/get-product-by-id?product_id=${productId}`);
        return response.data;
    },
    getFilters: async () => {
        const response = await api.get("filter-list");
        return response.data;
    },
    getProducts: async (params: string = "", config: any = {}) => {
        const url = `product-list${params ? `?${params}` : ""}`;
        try {
            const response = await api.get(url, config);
            return response.data;
        } catch (error: any) {
            const status = error?.response?.status;
            const isServerError = status >= 500;
            const isNetworkError = !error?.response;
            const isCanceled = config?.signal?.aborted;

            // The product API sometimes returns a short-lived 500.
            // Retry once before giving up.
            if (!isCanceled && (isServerError || isNetworkError)) {
                await new Promise((resolve) => setTimeout(resolve, 600));
                const response = await api.get(url, config);
                return response.data;
            }

            throw error;
        }
    },
    getRelatedProducts: async (search: string) => {
    const response = await api.get(
        `/products/products-you-may-like?search=${encodeURIComponent(search)}`
    );

    return response.data;
    },
}

// Server-side product fetch for the product detail route. Same endpoint and
// response shape as productAPI.getProductById, but served from Next's data
// cache so repeat requests do not wait on the upstream API.
export const fetchProductByIdServer = async (productId: number | string) => {
    try {
        const response = await fetch(`${API_URL}products/get-product-by-id?product_id=${productId}`, {
            headers: { Accept: "application/json" },
            next: { revalidate: 60 },
        });

        if (!response.ok) return null;

        const payload = await response.json();
        return payload?.data ?? payload ?? null;
    } catch (error) {
        console.error("Error fetching product details:", error);
        return null;
    }
};

// Server-side product lookup for the /products/[slug] route. The API has no
// top-level slug field: the slider links are built from `seo_meta.slug`, with
// the product name as fallback (see `slugify`). The lookup must use the same
// slug, otherwise every product URL resolves to 404. A `search` query narrows
// the list first, then we fall back to a full paginated scan for an exact match.
export const fetchProductBySlugServer = async (slug: string) => {
    const fetchProducts = async (query: string) => {
        const response = await fetch(`${API_URL}product-list${query}`, {
            headers: { Accept: "application/json" },
            next: { revalidate: 60 },
        });

        if (!response.ok) return [];

        const payload = await response.json();
        const data = payload?.data?.data ?? payload?.data ?? [];
        return Array.isArray(data) ? data : [];
    };

    // SEO links use /products/refurbished-iphone-15 while product names slugify
    // to `iphone-15`, so the leading `refurbished-` prefix is ignored on both
    // sides of the comparison.
    const normalizeSlug = (value: string) =>
        slugify(value).replace(/^(certified-)?refurbished-/, "");

    const productSlug = (product: any) =>
        normalizeSlug(product?.seo_meta?.slug || product?.name || "");

    const findMatch = (products: any[]) => {
        const target = normalizeSlug(slug);
        return products.find(
            (product) =>
                productSlug(product) === target ||
                normalizeSlug(product?.name ?? "") === target,
        );
    };

    try {
        const searchTerm = slug
            .replace(/^(certified-)?refurbished-/, "")
            .replace(/-/g, " ");
        const matched = findMatch(await fetchProducts(`?search=${encodeURIComponent(searchTerm)}`));
        if (matched) return matched;

        // The API defaults to 14 products per page and ignores `limit` for
        // pagination, so walk the pages until it runs out of products.
        for (let page = 1; page <= 20; page++) {
            const products = await fetchProducts(page === 1 ? "" : `?page=${page}`);
            const pageMatch = findMatch(products);
            if (pageMatch) return pageMatch;
            if (products.length === 0) break;
        }

        return null;
    } catch (error) {
        console.error("Error fetching product by slug:", error);
        return null;
    }
};

export const addressAPI = {
    getAddresses: async (userId: number) => {
        const response = await api.get(`addresses/${userId}`);
        return response.data;
    },
    addAddress: async (data: any) => {
        const response = await api.post(`addresses/create`, data);
        return response.data;
    },
    updateAddress: async (id: number, data: any) => {
        const response = await api.put(`addresses/update/${id}`, data);
        return response.data;
    },
    deleteAddress: async (id: number) => {
        const response = await api.delete(`addresses/${id}`);
        return response.data;
    }
}

export const cartAPI = {
    addToCart: async (payload: AddToCartPayload) => {
        const response = await api.post("cart/add", payload);
        return response.data;
    },
    fetchCartSummary: async (userId: number | string) => {
        const response = await api.post("checkout/summary", { user_id: userId });
        return response.data;
    },
    removeItem: async (cart_id: number) => {
        const response = await api.delete("cart/remove", {
            data: {
                cart_id: cart_id
            }
        });
        
        return response.data;
    },
    updateCartQuantity: async (cart_id: number, action: "increase" | "decrease") => {
        const formData = new FormData();
        formData.append("cart_id", cart_id.toString());
        formData.append("action", action);
        const response = await api.patch("cart/quantity", formData, {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        });
        return response.data;
    }
};

export const orderAPI = {
    createPaymentStatus: async (payload: FormData) => {
        const response = await api.patch("checkout/payment-status", payload, {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        });
        return response.data;
    },
    placeOrder: async (payload: FormData) => {
        const response = await api.put("checkout/place-order", payload, {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        });
        return response.data;
    },
    fetchOrderList: async (customer_id: number) => {
        const response = await api.post("order/list", { customer_id });
        return response.data;
    }
};

export const exchangeAPI = {
    submitExchange: async (payload: any) => {
        const response = await api.post("exchange/submit", payload);
        return response.data;
    },
    getProductList: async () => {
        const response = await api.get("exchange/products");
        return response.data;
    },
    getBuybackQuestions: async (index: number) => {
        const formData = new FormData();
        formData.append("index", index.toString());
        const response = await api.post("buyback/questions", formData);
        return response.data;
    },
    getDeviceOptions: async (params: { brand_id: number | string; product_id: number | string; color: string; storage: string }) => {
        const { brand_id, product_id, color, storage } = params;
        const response = await api.get(`device-options?brand_id=${brand_id}&product_id=${product_id}&color=${color}&storage=${storage}`);
        return response.data;
    },
    submitDeviceBuyback: async (payload: any) => {
        const response = await api.post("device-buyback/submit", payload);
        return response.data;
    },
    submitBuybackAssessment: async (payload: FormData) => {
        const response = await api.post("buyback/assessments", payload, {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        });
        return response.data;
    },
    submitBuybackAssessmentStep: async (assessmentId: string | number, payload: any) => {
        const response = await api.post(`buyback/assessments/${assessmentId}/step`, payload);
        return response.data;
    },
    getPriceBreakdown: async (assessmentId: string | number) => {
        const response = await api.get(`buyback/assessments/${assessmentId}/price-breakdown`);
        return response.data;
    },
    getCustomerAssessments: async (user_id: number) => {
        const response = await api.post("buyback/assessments/customer", { user_id });
        return response.data;
    },
    schedulePickup: async (assessmentId: string | number, payload: any) => {
        const response = await api.post(`buyback/assessments/${assessmentId}/pickup`, payload);
        return response.data;
    }
};

export const deliveryAPI = {
    checkDelivery: async (pincode: string, variantId: number | string) => {
        const response = await deliveryApi.post("check-delivery", {
            pincode,
            variant_id: Number(variantId),
        });
        return response.data;
    },
};

export const supportAPI = {
    submitSupportTicket: async (payload: any) => {
        const response = await api.post("support/submit", payload);
        return response.data;
    },
};
export const Feed = {
    
}
export const feedbackAPI = {
    getFeedbacks: async (params?: string) => {
        const response = await api.get(`feedback${params ? `?${params}` : ""}`);
        return response.data;
    },
    filterFeedbacks: async (keyword: string, productId: number | string) => {
        const response = await api.get(`feedback/filter-message?keyword=${encodeURIComponent(keyword)}&product_id=${productId}`);
        return response.data;
    },
    getFeedbackById: async (id: number | string) => {
        const response = await api.get(`feedback/${id}`);
        return response.data;
    },
    createFeedback: async (payload: { product_id: number; user_id: number; name: string; email: string; rating: number; message: string; images?: string[] }) => {
        const response = await api.post("feedback", payload);
        return response.data;
    },
    updateFeedback: async (id: number | string, payload: any) => {
        const response = await api.put(`feedback/${id}`, payload);
        return response.data;
    },
    deleteFeedback: async (id: number | string) => {
        const response = await api.delete(`feedback/${id}`);
        return response.data;
    }
};


export default api;