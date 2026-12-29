import "@/styles/Footer.css";
import Link from "next/link";
import { FaFacebook, FaInstagram, FaXTwitter, FaYoutube } from "react-icons/fa6";
import { FaPhoneAlt } from "react-icons/fa";
import { FiMapPin } from "react-icons/fi";
import FooterSection from "./FooterSection";

const staticFooterData = {
  Company: [
    // { id: 1, title: "About Us", page_key: "about-us-new" },
    { id: 1, title: "About Us", page_key: "about-us" },
    { id: 2, title: "Our Story", page_key: "our-story" },
    // { id: 3, title: "Careers", page_key: "careers-new" },
    { id: 3, title: "Careers", page_key: "careers" },
    { id: 11, title: "Blogs", page_key: "blog" },
  ],
  Help_support: [
    { id: 4, title: "FAQ", page_key: "faq" },
    // { id: 5, title: "Shipping Info", page_key: "shipping-policy" },
    { id: 6, title: "Replacement Policy", page_key: "return-policy" },
    { id: 7, title: "Contact Us", page_key: "contact-us" },
  ],
  More_info: [
    { id: 8, title: "Privacy Policy", page_key: "privacy-policy" },
    { id: 9, title: "Warranty Info", page_key: "warranty-info" },
    { id: 10, title: "Terms & Conditions", page_key: "terms-conditions" },
  ],
};

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-wrapper">
        {/* Top Section */}
        <div className="footer-top">
          {/* Left Side */}
          <div className="footer-brand">
            <div className="footer-address">
              <strong>Contact Detail:</strong>

              <p>
                <FaPhoneAlt /> +91 90444 47828
              </p>

              <p>
                <FiMapPin /> S-2/1A-81-R-I/101, Tagore Town Colony, Orderly Bazar,
                Varanasi-221002
              </p>

              <p>
                <FiMapPin /> 5/1 Ranglal Street, Watgunge, Kolkata-700023,
                West Bengal
              </p>
            </div>
          </div>

          {/* Center Links */}
          <div className="footer-sections">
            {Object.keys(staticFooterData).map((sectionKey) => (
              <FooterSection
                key={sectionKey}
                title={sectionKey}
                links={staticFooterData[sectionKey as keyof typeof staticFooterData]}
              />
            ))}
          </div>

          {/* Right Side Social */}
          <div className="footer-social">
            <p className="follow-text">Follow Us</p>

            <div className="social-icons">
              <a
                href="https://x.com/RefoneIndia"
                target="_blank"
                rel="noopener noreferrer"
              >
                <FaXTwitter />
              </a>

              <a
                href="https://www.facebook.com/profile.php?id=61575393901517"
                target="_blank"
                rel="noopener noreferrer"
              >
                <FaFacebook />
              </a>

              <a
                href="https://www.instagram.com/refoneindia"
                target="_blank"
                rel="noopener noreferrer"
              >
                <FaInstagram />
              </a>

              <a
                href="https://www.youtube.com/@RefoneIndia"
                target="_blank"
                rel="noopener noreferrer"
              >
                <FaYoutube />
              </a>
            </div>

            <a
              href="https://www.trustpilot.com/review/refone.co.in"
              className="gf-rating-box"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Trustpilot Reviews"
            >
              <img
                src="//grest.in/cdn/shop/files/images_1_100x.png?v=1783519711"
                alt="Trustpilot"
                loading="lazy"
              />
              <div className="gf-rating-content">
                <span className="gf-rating-value"></span>
                <span className="gf-stars" aria-hidden="true">
                  {Array.from({ length: 5 }, (_, index) => (
                    <svg
                      key={index}
                      viewBox="0 0 24 24"
                      fill="#5f9ff9ff"
                      width="13"
                      height="13"
                    >
                      <path d="M12 .587l3.668 7.431L24 9.748l-6 5.847L19.335 24 12 19.897 4.665 24 6 15.595 0 9.748l8.332-1.73z" />
                    </svg>
                  ))}
                </span>
              </div>
            </a>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="footer-bottom">
          <div className="footer-copy">
            © {new Date().getFullYear()} Refone Pvt. Ltd. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
