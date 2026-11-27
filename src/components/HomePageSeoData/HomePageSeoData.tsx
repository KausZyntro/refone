import Link from "next/link";
import styles from "./HomePageSeoData.module.css";
import { faqs } from "@/data/faqs";

const siteBaseUrl = (
  process.env.NEXT_PUBLIC_BASE_URL || "https://refone.co.in"
).replace(/\/+$/, "");

const underFiftyThousandUrl = `${siteBaseUrl}/blog/best-iphone-under-50000-india`;
const underThirtyThousandUrl = `${siteBaseUrl}/blog/best-refurbished-iphone-under-30000-in-india`;

const howrahStoreUrl =
  "https://www.google.com/search?sca_esv=912f7c93a37788d4&hl=en-GB&authuser=0&sxsrf=AKL5yDiR7tKr1eXj4dj6VqiNcx4BCyJPug:1795677434897&kgmid=/g/11zz69j7z6&q=Refone&shem=dlvs1,epsd1,esd2e,ltae,rimspwouoe,sdpie&shndl=30&source=sh/x/loc/uni/m1/1&kgs=740020a700a1e27e&utm_source=dlvs1,epsd1,esd2e,ltae,rimspwouoe,sdpie,sh/x/loc/uni/m1/1";

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: faq.answer,
    },
  })),
};

const businessSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://refone.co.in/#organization",
      name: "Refone",
      legalName: "Refone Pvt. Ltd.",
      url: "https://refone.co.in/",
      logo: {
        "@type": "ImageObject",
        url: "https://refone.co.in/logo-original.png",
      },
      description:
        "Certified refurbished iPhone specialist in India dealing exclusively in SUPER Grade iPhones with a 52-point diagnostic check, 90%+ battery health, 12-month warranty, and 7-day replacement.",
      telephone: "+91-9044447828",
      areaServed: { "@type": "Country", name: "India" },
      sameAs: ["https://www.instagram.com/refone.co.in/"],
    },
    {
      "@type": "WebSite",
      "@id": "https://refone.co.in/#website",
      url: "https://refone.co.in/",
      name: "Refone",
      inLanguage: "en-IN",
      publisher: { "@id": "https://refone.co.in/#organization" },
    },
    {
      "@type": "WebPage",
      "@id": "https://refone.co.in/#webpage",
      url: "https://refone.co.in/",
      name: "Buy Refurbished iPhone India | 100% Certified SUPER Grade | Refone",
      description:
        "Buy certified refurbished iPhones in India at up to 70% off the retail price, with 90%+ battery health, a 52-point inspection, 12-month warranty and 7-day replacement.",
      isPartOf: { "@id": "https://refone.co.in/#website" },
      publisher: { "@id": "https://refone.co.in/#organization" },
      inLanguage: "en-IN",
      primaryImageOfPage: {
        "@type": "ImageObject",
        url: "https://refone.co.in/logo-original.png",
      },
    },
    {
      "@type": "ElectronicsStore",
      "@id": "https://refone.co.in/#localbusiness-varanasi",
      name: "Refone Head Office, Varanasi",
      url: "https://refone.co.in/",
      image: "https://refone.co.in/logo-original.png",
      telephone: "+91-9044447828",
      priceRange: "₹15000 - ₹90000",
      parentOrganization: { "@id": "https://refone.co.in/#organization" },
      address: {
        "@type": "PostalAddress",
        streetAddress:
          "S-2/1A-81-R-I/101, Tagore Town Colony, Orderly Bazar",
        addressLocality: "Varanasi",
        addressRegion: "Uttar Pradesh",
        postalCode: "221002",
        addressCountry: "IN",
      },
      geo: {
        "@type": "GeoCoordinates",
        latitude: 25.3345,
        longitude: 82.9813,
      },
      areaServed: "IN",
    },
    {
      "@type": "ElectronicsStore",
      "@id": "https://refone.co.in/#localbusiness-howrah",
      name: "Refone Store, Howrah, Kolkata",
      url: "https://refone.co.in/",
      hasMap: howrahStoreUrl,
      image: "https://refone.co.in/logo-original.png",
      telephone: "+91-7044410051",
      priceRange: "₹15000 - ₹90000",
      parentOrganization: { "@id": "https://refone.co.in/#organization" },
      address: {
        "@type": "PostalAddress",
        streetAddress:
          "Ground Floor, Gagananchal Apartment, Dr Abani Dutta Rd, Babudanga, Pilkhana, Salkia",
        addressLocality: "Howrah",
        addressRegion: "West Bengal",
        postalCode: "711106",
        addressCountry: "IN",
      },
      geo: {
        "@type": "GeoCoordinates",
        latitude: 22.5937,
        longitude: 88.3512,
      },
      areaServed: "IN",
    },
  ],
};

export default function HomePageSeoData() {
  return (
    <>
      <script
        id="home-faq-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqSchema),
        }}
      />
      <script
        id="home-business-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(businessSchema),
        }}
      />

      <section className={styles.seoSection}>
        <div className={styles.container}>
          <h1 className={styles.heading}>
            Buy Certified Refurbished iPhones in India — SUPER Grade Only
          </h1>

          <div className={styles.content}>
            <p>
              Refone is a certified refurbished iPhone specialist headquartered
              in <strong>Varanasi, Uttar Pradesh</strong>, with a physical store
              in{" "}
              <a
                href={howrahStoreUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.link}
              >
                <strong>Howrah, Kolkata</strong>
              </a>
              , serving customers across{" "}
              <strong>Pan-India</strong>. Our goal is simple:
              make genuine Apple iPhones accessible across India without
              compromising on quality.
            </p>

            <p>
              While many sellers mix devices across uneven quality grades
              (Super, Good, and Fair), Refone deals exclusively in SUPER Grade
              iPhones. Every device goes through a strict 52-point diagnostic
              check before it is listed or sold.
            </p>

            <ul className={styles.list}>
              <li>
                <strong>52-point diagnostic check:</strong> Performed on every
                single iPhone we sell.
              </li>
              <li>
                <strong>90%+ guaranteed battery health:</strong> Confirmed before
                dispatch, on every device.
              </li>
              <li>
                <strong>12-month warranty:</strong> Real coverage on eligible
                internal hardware.
              </li>
              <li>
                <strong>7-day replacement:</strong> If your phone does not match
                the SUPER Grade standard.
              </li>
              <li>
                <strong>Tracked delivery in 7–10 business days:</strong> With
                unboxing video proof on every order.
              </li>
              <li>
                <strong>Up to 70% off new iPhone prices:</strong> Same camera,
                iOS experience and software updates for far less.
              </li>
            </ul>

            <h2 className={styles.subHeading}>
              Why Buy a SUPER Grade Refurbished iPhone from Refone?
            </h2>

            <p>
              We inspect and test every phone ourselves. We are a certified
              refurbished iPhone specialist, not an unverified marketplace.
            </p>

            <ul className={styles.list}>
              <li>
                <strong>Flawless condition:</strong> Zero visible screen or body
                scratches, no dents, no dead pixels.
              </li>
              <li>
                <strong>90%+ battery health:</strong> Guaranteed on every device.
              </li>
              <li>
                <strong>Genuine Apple iPhones:</strong> IMEI verified against
                Apple&apos;s database.
              </li>
              <li>
                <strong>Secure to use:</strong> iCloud unlocked and ready for
                your Apple ID.
              </li>
              <li>
                <strong>Real protection:</strong> 12-month warranty and 7-day
                replacement.
              </li>
            </ul>

            <h2 className={styles.subHeading}>
              How Our 52-Point Quality Check Works
            </h2>

            <p>
              Every iPhone is tested before it is listed. The check covers the
              display, cameras, Face ID, sensors, battery health and IMEI
              status. A phone that fails any SUPER Grade standard does not go on
              sale. Anything below 90% battery health is rejected.
            </p>

            <p>
              <strong>Tip:</strong> After delivery, check your battery under{" "}
              <strong>
                Settings &gt; Battery &gt; Battery Health &amp; Charging.
              </strong>
            </p>

            <h2 className={styles.subHeading}>
              Refurbished iPhone Price in India: What You Save
            </h2>

            <p>
              A new iPhone 15 costs around ₹79,900. A SUPER Grade refurbished
              iPhone 15 from Refone starts at ₹46,964, so you save about ₹32,936
              and still get the same camera, iOS experience and software
              updates.
            </p>

            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th scope="col">Model</th>
                    <th scope="col">Best for</th>
                    <th scope="col">Refone price</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">iPhone 13</th>
                    <td>Best value pick, smooth A15 Bionic performance</td>
                    <td>
                      <Link
                        href="/products/refurbished-iphone-13"
                        className={styles.link}
                      >
                        Check Price
                      </Link>
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">iPhone 14</th>
                    <td>
                      Everyday all-rounder with Action Mode and front autofocus
                      camera
                    </td>
                    <td>
                      <Link
                        href="/products/refurbished-iphone-14"
                        className={styles.link}
                      >
                        Check Price
                      </Link>
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">iPhone 15</th>
                    <td>Dynamic Island, USB-C and a high-resolution camera</td>
                    <td>
                      <Link
                        href="/products/refurbished-iphone-15"
                        className={styles.link}
                      >
                        Check Price
                      </Link>
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">iPhone 15 Pro</th>
                    <td>Power users and creators</td>
                    <td>
                      <Link
                        href="/products/refurbished-iphone-15-pro"
                        className={styles.link}
                      >
                        Check Price
                      </Link>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <p>
              Looking for a refurbished iPhone 14 for daily use, a refurbished
              iPhone 15 Pro for pro-level cameras, or budget options under
              ₹20,000 or ₹30,000? Refone helps you compare SUPER Grade models
              and refurbished mobile phones that Indian buyers trust without
              overpaying.
            </p>

            <p>
              <strong>Shop by budget:</strong>{" "}
              <a href={underFiftyThousandUrl} className={styles.link}>
                Refurbished iPhones under ₹50,000
              </a>
              ,{" "}
              <a href={underThirtyThousandUrl} className={styles.link}>
                Refurbished iPhones under ₹30,000
              </a>
              ,{" "}
              Pro and Pro Max models.
            </p>

            <h2 className={styles.subHeading}>
              Which Is the Best Refurbished iPhone in India?
            </h2>

            <p>
              The best refurbished iPhone depends on your budget and needs:
            </p>

            <ul className={styles.list}>
              <li>
                <strong>Lowest price, great performance:</strong> iPhone 13
              </li>
              <li>
                <strong>Best balance for daily use:</strong> iPhone 14
              </li>
              <li>
                <strong>Newest features at a big saving:</strong> iPhone 15 or
                iPhone 15 Pro
              </li>
            </ul>

            <p>
              Whichever you choose, the SUPER Grade standard, 12-month warranty
              and 7-day replacement stay the same.
            </p>

            <h2 className={styles.subHeading}>Exchange Your Old Phone</h2>

            <p>
              Want to sell your old phone online in India and upgrade? Check an
              instant exchange value for your current smartphone on our{" "}
              <Link href="/exchange-phone" className={styles.link}>
                Store
              </Link>{" "}
              and use it toward your SUPER Grade iPhone.
            </p>

            <p>
              <strong>Payment Options:</strong>
            </p>

            <ul className={styles.list}>
              <li>
                <strong>Prepaid:</strong> UPI, credit and debit cards, and net
                banking
              </li>
              <li>
                <strong>No-Cost EMI:</strong> Coming soon
              </li>
              <li>
                <strong>Cash on Delivery:</strong> Coming soon
              </li>
            </ul>

            <h2 className={styles.subHeading}>
              Refone in Varanasi, Howrah (Kolkata) and Across India
            </h2>

            <p>
              Refone has real addresses and a real support team, so you know who
              you are buying from.
            </p>

            <ul className={styles.list}>
              <li>
                <strong>Head Office, Varanasi:</strong> S-2/1A-81-R-I/101,
                Tagore Town Colony, Orderly Bazar, Varanasi, Uttar Pradesh
                221002
              </li>
              <li>
                <strong>Store, Howrah (Kolkata):</strong>{" "}
                <a
                  href={howrahStoreUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.link}
                >
                  Ground Floor, Gagananchal Apartment, Dr Abani Dutta Rd,
                  Babudanga, Pilkhana, Salkia, Howrah, West Bengal 711106
                </a>
              </li>
              <li>
                <strong>Pan-India delivery:</strong> Delhi, Mumbai, Bengaluru,
                Hyderabad, Chennai, Pune, Lucknow, Kolkata, Howrah, Varanasi and
                25,000+ PIN codes in 7–10 business days.
              </li>
              <li>
                <strong>Unboxing video proof</strong> with every delivery.
              </li>
              <li>
                <strong>Call us:</strong>{" "}
                <a href="tel:+919044447828" className={styles.link}>
                  +91 90444 47828
                </a>{" "}
                (Varanasi) |{" "}
                <a href="tel:+917044410051" className={styles.link}>
                  +91 70444 10051
                </a>{" "}
                (Howrah)
              </li>
            </ul>

            <p>
              Looking for a refurbished iPhone store in Varanasi or a certified
              refurbished iPhone store in Howrah / Kolkata? You get the same
              SUPER Grade quality and warranty online or in-store. We plan to
              open stores in more Indian cities in the future, and every customer
              in India gets the same offers and quality.
            </p>

            <h3 className={styles.subHeading}>
              Refurbished vs Used vs Second Hand iPhone
            </h3>

            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th scope="col" />
                    <th scope="col">Used / second hand</th>
                    <th scope="col">Refone refurbished</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">Inspection</th>
                    <td>Usually none</td>
                    <td>52-point diagnostic check</td>
                  </tr>
                  <tr>
                    <th scope="row">Condition</th>
                    <td>Unknown</td>
                    <td>SUPER Grade, zero visible scratches</td>
                  </tr>
                  <tr>
                    <th scope="row">Battery health</th>
                    <td>Unknown</td>
                    <td>90%+ guaranteed</td>
                  </tr>
                  <tr>
                    <th scope="row">Warranty</th>
                    <td>Rarely any</td>
                    <td>12-month warranty</td>
                  </tr>
                  <tr>
                    <th scope="row">Replacement</th>
                    <td>None</td>
                    <td>7 days</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h2 className={styles.subHeading}>Why You Can Trust Refone</h2>

            <ul className={styles.list}>
              <li>
                <strong>Experience:</strong> We inspect and test every phone
                in-house before it is listed.
              </li>
              <li>
                <strong>Expertise:</strong> Our 52-point check covers display,
                cameras, Face ID, sensors, battery and IMEI.
              </li>
              <li>
                <strong>Authority:</strong> Registered company (Refone Pvt.
                Ltd.) with a head office and a store you can visit.
              </li>
              <li>
                <strong>Trust:</strong> Clear policies, tracked delivery,
                unboxing proof and a 12-month warranty.
              </li>
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
