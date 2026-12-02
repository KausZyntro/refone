"use client";

import { useEffect, useRef, useState } from "react";
import jsQR from "jsqr";
import {
  FaShieldAlt,
  FaSearch,
  FaBarcode,
  FaCamera,
  FaUpload,
  FaTimes,
  FaExclamationTriangle,
  FaTint,
  FaHammer,
  FaMobileAlt,
  FaTools,
  FaBolt,
  FaLock,
  FaDownload,
} from "react-icons/fa";
import styles from "./WarrantyCheck.module.css";

// All warranty records below are static sample data. Nothing here is fetched
// from an API or a database.
type CoverageTone = "active" | "expired" | "void";

type Coverage = {
  label: string;
  title: string;
  description: string;
  validUntil: string;
  tone: CoverageTone;
};

type WarrantyRecord = {
  serial: string;
  statusLabel: string;
  statusTone: CoverageTone;
  model: string;
  storage: string;
  grade: string;
  purchaseDate: string;
  imei: string;
  batteryHealth: number;
  coverage: Coverage[];
  notice: string;
  sampleHint: string;
};

const warrantyRecords: WarrantyRecord[] = [
  {
    serial: "RFN-IP15P-8821",
    statusLabel: "Warranty Active",
    statusTone: "active",
    model: "iPhone 15 Pro",
    storage: "256GB - Natural Titanium",
    grade: "A+",
    purchaseDate: "September 22, 2026",
    imei: "359281109482103",
    batteryHealth: 98,
    coverage: [
      {
        label: "General Hardware",
        title: "1 Year Warranty",
        description:
          "Covers motherboard, display touch, logic board, and factory defects.",
        validUntil: "September 22, 2027",
        tone: "active",
      },
      {
        label: "Power & Battery",
        title: "3 Months Warranty",
        description:
          "Covers battery drain, failure to charge, or sudden degradation below 80%.",
        validUntil: "December 22, 2026",
        tone: "active",
      },
    ],
    notice:
      "Warranty claims require intact Refone Security Seals on bottom screws. Physical and liquid damage void all terms instantly.",
    sampleHint: "Active",
  },
  {
    serial: "RFN-IP14-1049",
    statusLabel: "Battery Warranty Expired",
    statusTone: "expired",
    model: "iPhone 14",
    storage: "128GB - Midnight",
    grade: "A",
    purchaseDate: "January 10, 2026",
    imei: "356912048811092",
    batteryHealth: 84,
    coverage: [
      {
        label: "General Hardware",
        title: "1 Year Warranty",
        description:
          "Covers motherboard, display touch, logic board, and factory defects.",
        validUntil: "January 10, 2027",
        tone: "active",
      },
      {
        label: "Power & Battery",
        title: "3 Months Warranty",
        description:
          "Covers battery drain, failure to charge, or sudden degradation below 80%.",
        validUntil: "April 10, 2026",
        tone: "expired",
      },
    ],
    notice:
      "Battery coverage has ended for this device. General hardware coverage is still valid until January 10, 2027.",
    sampleHint: "Battery Expired",
  },
  {
    serial: "RFN-IP13-7742",
    statusLabel: "Out of Warranty",
    statusTone: "void",
    model: "iPhone 13",
    storage: "128GB - Blue",
    grade: "A",
    purchaseDate: "August 4, 2025",
    imei: "353277190642518",
    batteryHealth: 79,
    coverage: [
      {
        label: "General Hardware",
        title: "1 Year Warranty",
        description:
          "Covers motherboard, display touch, logic board, and factory defects.",
        validUntil: "August 4, 2026",
        tone: "expired",
      },
      {
        label: "Power & Battery",
        title: "3 Months Warranty",
        description:
          "Covers battery drain, failure to charge, or sudden degradation below 80%.",
        validUntil: "November 4, 2025",
        tone: "expired",
      },
    ],
    notice:
      "This device is outside both the 1-year general and 3-month battery warranty windows. Paid service is still available.",
    sampleHint: "Out of Warranty",
  },
];

const voidConditions = [
  {
    icon: FaTint,
    tone: "red",
    title: "Liquid & Water Damage",
    description:
      "Any exposure to water, rain, heavy moisture, corrosion, or submersions. Internal Liquid Damage Indicators (LDI) triggered inside the iPhone instantly void coverage.",
  },
  {
    icon: FaHammer,
    tone: "red",
    title: "Accidental Drops & Cracks",
    description:
      "Physical drops, screen cracks, shattered back glass, bent aluminium casing, or deep denting caused by external force or improper handling.",
  },
  {
    icon: FaMobileAlt,
    tone: "red",
    title: "Screen Damage & Lines",
    description:
      "Display damage including internal OLED ink leaks, green/white vertical lines caused by impact or pressure, and glass breakage.",
  },
  {
    icon: FaTools,
    tone: "amber",
    title: "Third-Party Tampering",
    description:
      "Opening the iPhone at uncertified repair shops, missing Refone tamper seal stickers, or unauthorized replacement of original parts.",
  },
  {
    icon: FaBolt,
    tone: "amber",
    title: "Power Surges & Fake Chargers",
    description:
      "IC motherboard burnout or battery swelling caused by uncertified low-quality adapters, car chargers, or electrical power surges.",
  },
  {
    icon: FaLock,
    tone: "amber",
    title: "Jailbreaking & Software Abuse",
    description:
      "Modification of iOS operating system, unauthorized rooting/jailbreaking, iCloud lock issues, or forgotten user passcodes.",
  },
];

const currencyTone: Record<CoverageTone, string> = {
  active: styles.toneActive,
  expired: styles.toneExpired,
  void: styles.toneVoid,
};

const toneLabel: Record<CoverageTone, string> = {
  active: "Active",
  expired: "Expired",
  void: "Void",
};

export default function WarrantyCheckPage() {
  const [serial, setSerial] = useState(warrantyRecords[0].serial);
  const [record, setRecord] = useState<WarrantyRecord | null>(
    warrantyRecords[0]
  );
  const [message, setMessage] = useState("");
  const [scanning, setScanning] = useState(false);
  const [starting, setStarting] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [readingQr, setReadingQr] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  };

  // The permission prompt happens in openScanner, before the modal mounts. Once
  // the modal's <video> exists we attach the granted stream to it.
  useEffect(() => {
    if (!scanning) {
      stopCamera();
      return;
    }

    const video = videoRef.current;
    if (video && streamRef.current) {
      video.srcObject = streamRef.current;
      video.play().catch(() => {});
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setScanning(false);
    };
    document.addEventListener("keydown", handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [scanning]);

  useEffect(() => () => stopCamera(), []);

  const openScanner = async () => {
    setMessage("");
    setCameraError("");

    // getUserMedia only exists in a secure context (https or localhost).
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        `Camera access needs a secure connection, but this page is on ${window.location.origin}. Open it via localhost or HTTPS, or type your serial number above instead.`
      );
      setScanning(true);
      return;
    }

    setStarting(true);
    try {
      // Ask for permission first; only show the scanner once the feed is granted.
      const stream = await navigator.mediaDevices
        .getUserMedia({ video: { facingMode: { ideal: "environment" } } })
        .catch(() => navigator.mediaDevices.getUserMedia({ video: true }));

      streamRef.current = stream;
      setScanning(true);
    } catch {
      setCameraError(
        "Camera permission was blocked. Allow camera access for this site in your browser settings, then try again."
      );
      setScanning(true);
    } finally {
      setStarting(false);
    }
  };

  const closeScanner = () => setScanning(false);

  // Decode a QR code from a chosen image file. A Refone QR may hold the serial
  // on its own or inside a URL, so a partial match is enough.
  const handleQrImage = async (file: File) => {
    setMessage("");
    setReadingQr(true);
    let bitmap: ImageBitmap | null = null;

    try {
      bitmap = await createImageBitmap(file);
      const canvas = document.createElement("canvas");
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;

      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas unavailable");
      context.drawImage(bitmap, 0, 0);

      const image = context.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(image.data, image.width, image.height);

      if (!code?.data) {
        setMessage(
          "No QR code found in that image. Upload a clearer picture of the Refone QR code."
        );
        return;
      }

      const decoded = code.data.trim();
      const match = warrantyRecords.find((item) =>
        decoded.toUpperCase().includes(item.serial.toUpperCase())
      );

      if (match) {
        setSerial(match.serial);
        setRecord(match);
        return;
      }

      setSerial(decoded.slice(0, 80).toUpperCase());
      setRecord(null);
      setMessage(
        "The QR code was read, but it does not match any Refone warranty record."
      );
    } catch {
      setMessage(
        "Could not read that image. Please upload a JPG, PNG or WebP photo of the QR code."
      );
    } finally {
      bitmap?.close();
      setReadingQr(false);
    }
  };

  const handleCheck = () => {
    const query = serial.trim().toUpperCase();
    const match = warrantyRecords.find(
      (item) => item.serial.toUpperCase() === query
    );

    if (match) {
      setRecord(match);
      setMessage("");
    } else {
      setRecord(null);
      setMessage(
        "No warranty record found for this serial or IMEI. Please check the code and try again."
      );
    }
  };

  const handleSample = (item: WarrantyRecord) => {
    setSerial(item.serial);
    setRecord(item);
    setMessage("");
  };

  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <span className={styles.pill}>
          <FaShieldAlt size={13} /> 100% AUTHENTIC REFONE COVERAGE
        </span>
        <h1>
          Check Your iPhone <span className={styles.gradientText}>Warranty Status</span>
        </h1>
        <p className={styles.subtitle}>
          Scan the Refone QR code on your invoice, device box, or enter your
          Serial / IMEI number below to verify official 1-Year General &amp;
          3-Month Battery coverage.
        </p>
      </section>

      <section className={styles.searchPanel} style={{ maxWidth: 800 }}>
        <div className={styles.searchRow}>
          <div className={styles.inputWrap}>
            <FaBarcode size={16} className={styles.inputIcon} />
            <input
              type="text"
              value={serial}
              onChange={(event) => setSerial(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") handleCheck();
              }}
              placeholder="ENTER SERIAL NUMBER OR IMEI (E.G. RFN-IP15P-2026)"
              aria-label="Serial number or IMEI"
            />
          </div>
          <button type="button" className={styles.primaryBtn} onClick={handleCheck}>
            <FaSearch size={15} /> Check Status
          </button>
        </div>

        <div className={styles.divider}>
          <span>OR SCAN QR CODE</span>
        </div>

        <div className={styles.scanRow}>
          <button
            type="button"
            className={styles.scanBtn}
            onClick={openScanner}
            disabled={starting}
          >
            <FaCamera size={15} className={styles.scanCamera} />{" "}
            {starting ? "Requesting Camera…" : "Scan via Camera"}
          </button>
          <button
            type="button"
            className={styles.scanBtn}
            onClick={() => fileInputRef.current?.click()}
            disabled={readingQr}
          >
            <FaUpload size={14} className={styles.scanUpload} />{" "}
            {readingQr ? "Reading QR Image…" : "Upload QR Image"}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(event) => {
              const file = event.target.files?.[0];
              // Reset so choosing the same file again still fires onChange.
              event.target.value = "";
              if (file) void handleQrImage(file);
            }}
          />
        </div>

        <div className={styles.samples}>
          <span className={styles.samplesLabel}>Try Sample Serials:</span>
          {warrantyRecords.map((item) => (
            <button
              key={item.serial}
              type="button"
              className={styles.sampleChip}
              onClick={() => handleSample(item)}
            >
              {item.serial} ({item.sampleHint})
            </button>
          ))}
        </div>

        {message && <p className={styles.message}>{message}</p>}
      </section>

      {record && (
        <>
          <section className={styles.resultBanner} style={{ maxWidth: 900 }}>
            <div className={styles.resultLeft}>
              <div className={styles.deviceIcon}>
                <FaMobileAlt size={22} />
              </div>
              <div>
                <div className={styles.statusLine}>
                  <span className={`${styles.statusBadge} ${currencyTone[record.statusTone]}`}>
                    {record.statusLabel}
                  </span>
                  <span className={styles.verified}>Verified Just Now</span>
                </div>
                <h2>{record.model}</h2>
                <p className={styles.resultSerial}>Serial: {record.serial}</p>
              </div>
            </div>
            <button type="button" className={styles.primaryBtn}>
              <FaDownload size={13} /> Download Warranty Certificate
            </button>
          </section>

          <section className={styles.detailsGrid} style={{ maxWidth: 900 }}>
            <div className={styles.card}>
              <div className={styles.cardHead}>
                <h3>
                  <FaShieldAlt size={13} /> Device Details
                </h3>
                <span className={styles.gradePill}>Grade {record.grade}</span>
              </div>
              <dl className={styles.detailList}>
                <div>
                  <dt>Model &amp; Storage</dt>
                  <dd>
                    <strong>{record.model}</strong> ({record.storage})
                  </dd>
                </div>
                <div>
                  <dt>Purchase Date</dt>
                  <dd className={styles.green}>{record.purchaseDate}</dd>
                </div>
                <div>
                  <dt>IMEI Number</dt>
                  <dd>{record.imei}</dd>
                </div>
                <div>
                  <dt>Verification Authority</dt>
                  <dd>Refone Refurbished Auth System</dd>
                </div>
                <div>
                  <dt className={styles.batteryRow}>
                    Battery Health Capacity
                    <span className={styles.green}>{record.batteryHealth}%</span>
                  </dt>
                  <div className={styles.batteryTrack}>
                    <span style={{ width: `${record.batteryHealth}%` }}></span>
                  </div>
                </div>
              </dl>
            </div>

            <div className={styles.card}>
              <div className={styles.cardHead}>
                <h3>
                  <FaShieldAlt size={13} /> Refone Official Coverage Breakdown
                </h3>
              </div>
              <div className={styles.coverageGrid}>
                {record.coverage.map((item) => (
                  <div key={item.label} className={styles.coverageCard}>
                    <div className={styles.coverageHead}>
                      <span>{item.label}</span>
                      <span className={`${styles.toneTag} ${currencyTone[item.tone]}`}>
                        {toneLabel[item.tone]}
                      </span>
                    </div>
                    <h4>{item.title}</h4>
                    <p>{item.description}</p>
                    <div className={styles.validUntil}>
                      <span>Valid Until:</span>
                      <strong>{item.validUntil}</strong>
                    </div>
                  </div>
                ))}
              </div>
              <div className={styles.notice}>
                <FaExclamationTriangle size={16} />
                <p>
                  <strong>Notice:</strong> {record.notice}
                </p>
              </div>
            </div>
          </section>
        </>
      )}

      <section className={styles.voidSection} id="void-conditions">
        <span className={styles.pillRed}>IMPORTANT POLICY</span>
        <h2>Non-Warranty Conditions (Void Policy)</h2>
        <p className={styles.voidSubtitle}>
          Refone 1-Year General and 3-Month Battery Warranty become strictly null
          &amp; void under any of the following conditions:
        </p>

        <div className={styles.voidGrid}>
          {voidConditions.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className={`${styles.voidCard} ${
                  item.tone === "red" ? styles.voidRed : styles.voidAmber
                }`}
              >
                <div className={styles.voidIcon}>
                  <Icon size={16} />
                </div>
                <h4>{item.title}</h4>
                <p>{item.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {scanning && (
        <div
          className={styles.scanOverlay}
          role="dialog"
          aria-modal="true"
          aria-label="Scan device QR code"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeScanner();
          }}
        >
          <div className={styles.scanModal}>
            <button
              type="button"
              className={styles.scanClose}
              onClick={closeScanner}
              aria-label="Close scanner"
            >
              <FaTimes size={15} />
            </button>

            <h2 className={styles.scanTitle}>Scan Device QR Code</h2>
            <p className={styles.scanSub}>Align the Refone QR code within the frame below</p>

            {cameraError ? (
              <p className={styles.cameraError}>{cameraError}</p>
            ) : (
              <>
                <div className={styles.cameraFrame}>
                  <video
                    ref={videoRef}
                    className={styles.cameraVideo}
                    muted
                    playsInline
                    autoPlay
                  />
                  <div className={styles.frameCorners} aria-hidden="true">
                    <span />
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
                <p className={styles.scanHint}>
                  Hold steady until the QR code is recognised.
                </p>
              </>
            )}

            <button type="button" className={styles.cancelScan} onClick={closeScanner}>
              Cancel Scan
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
