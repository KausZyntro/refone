import React from "react";
import "@/styles/RefoneProductCard.css";
import Link from "next/link";
import Image from "next/image";
import { FaRegHeart } from "react-icons/fa";

const RefoneProductCard = ({ product }: { product: any }) => {
  const discount =
    product.mrp && product.price
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
      : null;

  const stock = product.total_stock ?? 0;
  const inboundStock = product.inbound_stock ?? 0;
  const isActive = product.is_active === 1;
  const isOutOfStock = stock <= 0 && inboundStock <= 0 && !isActive;
  const slug = product.name
  .toLowerCase()
  .replace(/\s+/g, "-")
  .replace(/[^\w-]/g, "");

  return (
    <Link href={`/product/${product.id}/${slug}`} style={{ textDecoration: 'none' }}>
      <div className="refone-product-card-horizontal">
        <div className="card-left">
          <div className="product-image-container">
            <Image src={product.image || '/placeholder.png'} alt={product.name} width={110} height={110} sizes="110px" className="card-image" unoptimized={String(product.image || "").includes(".r2.dev/")} />
          </div>
        </div>

        <div className="card-right">
          <div className="card-header-row">
            <h3 className="card-title">{product.name}</h3>
            <div className="wishlist-icon">
              <FaRegHeart />
            </div>
          </div>
          
          <p className="card-specs">
            {product.storage || "128GB"} • {product.color || "Starlight"}
          </p>
          
          <div className={`condition-tag ${(product.condition || "Excellent").toLowerCase()}`}>
            <span>{product.condition || "Excellent"}</span>
          </div>

          {isOutOfStock ? (
            <div className="price-row">
              <span className="current-price" style={{ color: '#d32f2f', fontSize: '0.9rem', fontWeight: '700' }}>Price updating soon</span>
            </div>
          ) : (
            <div className="price-row">
              <span className="current-price">₹{Number(product.price).toLocaleString('en-IN', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}</span> 
              {product.mrp && (
                <span className="mrp-price">₹{Number(product.mrp).toLocaleString('en-IN', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}</span>
              )}
              {/* {discount && (
                <span className="discount-tag">{discount}% OFF</span>
              )} */}
            </div>
          )}

          <div className="card-footer-row">
            {/* {!isOutOfStock && <span className="emi-text">EMI from ₹{Math.round(product.price / 12).toLocaleString()}/m</span>} */}
            {!isOutOfStock && <span className="emi-text">EMI coming soon.</span>}
            <div className="footer-divider"></div>
            <span className="warranty-text">12 Months Warranty</span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default RefoneProductCard;
