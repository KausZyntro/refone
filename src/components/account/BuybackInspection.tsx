"use client";

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import "@/styles/BuybackInspection.css";
import { FaCheck, FaCheckCircle, FaApple } from "react-icons/fa";
import {
    FiEdit2,
    FiCalendar,
    FiSmartphone,
    FiHardDrive,
    FiHash,
    FiHelpCircle,
    FiChevronLeft,
    FiChevronRight,
    FiCamera,
    FiImage,
    FiInfo,
    FiCopy,
    FiShield,
    FiClipboard,
    FiActivity,
    FiSliders,
    FiTrendingUp,
    FiAlertTriangle,
    FiClock
} from "react-icons/fi";

const STEPS = [
    { id: 1, title: 'Device Identification', subtitle: 'Confirm device details' },
    { id: 2, title: 'Screen Inspection', subtitle: 'Check display condition' },
    { id: 3, title: 'Body Inspection', subtitle: 'Check physical condition' },
    { id: 4, title: 'Battery & Repair History', subtitle: 'Verify battery and repairs' },
    { id: 5, title: 'Parts Condition', subtitle: 'Check major components' },
    { id: 6, title: 'Final Verification', subtitle: 'Review and complete' }
];

const PHOTOS = [
    { src: '/images/iPhone14Pro.jpg', width: 653, height: 914 },
    { src: '/images/iPhone14.jpg', width: 653, height: 914 },
    { src: '/images/iphone-13pro.jpg', width: 1300, height: 1300 },
    { src: '/images/iphone12.webp', width: 1481, height: 2000 },
    { src: '/images/iphone15pro.webp', width: 600, height: 600 }
];

type PhoneVariant =
    | 'clean'
    | 'cracks-minor'
    | 'cracks-major'
    | 'cracks-broken'
    | 'scratches-minor'
    | 'scratches-moderate'
    | 'scratches-severe'
    | 'gradient'
    | 'lines'
    | 'discoloration'
    | 'flicker';

const CRACK_LINES: Partial<Record<PhoneVariant, string[]>> = {
    'cracks-minor': [
        'M101 21 L86 35 L76 34',
        'M96 29 L88 47',
        'M86 35 L90 24'
    ],
    'cracks-major': [
        'M16 96 L44 86 L70 92',
        'M44 86 L52 66 L58 56',
        'M44 86 L50 112 L44 132',
        'M44 86 L30 70',
        'M70 92 L86 80 L98 84',
        'M70 92 L84 106',
        'M50 112 L70 122',
        'M84 106 L92 122',
        'M52 66 L44 58'
    ],
    'cracks-broken': [
        'M62 96 L22 34', 'M62 96 L48 14', 'M62 96 L82 14', 'M62 96 L102 40',
        'M62 96 L106 82', 'M62 96 L104 132', 'M62 96 L88 168', 'M62 96 L58 198',
        'M62 96 L34 172', 'M62 96 L16 128', 'M62 96 L14 80',
        'M30 60 L52 72 L82 58', 'M40 132 L70 140 L92 120',
        'M22 34 L34 26', 'M102 40 L94 56', 'M34 172 L46 184', 'M16 128 L30 140'
    ]
};

const SCRATCH_LINES: Partial<Record<PhoneVariant, string[]>> = {
    'scratches-minor': [
        'M32 50 L58 42', 'M64 74 L76 70', 'M50 140 L62 136'
    ],
    'scratches-moderate': [
        'M24 44 L46 36 L62 34', 'M70 54 L90 48', 'M28 102 L52 94',
        'M60 118 L84 110', 'M40 168 L66 160', 'M74 150 L92 144'
    ],
    'scratches-severe': [
        'M22 38 L58 30', 'M64 40 L96 32', 'M20 78 L48 66', 'M56 84 L92 70',
        'M26 126 L60 108', 'M66 128 L98 112', 'M24 168 L54 152', 'M62 172 L94 156',
        'M40 190 L84 182', 'M30 60 L42 96', 'M76 44 L84 88', 'M52 100 L60 150',
        'M88 96 L92 140'
    ]
};

const SCREEN_STOPS: Record<PhoneVariant, [string, string, string]> = {
    clean: ['#1c232d', '#141a22', '#0a0d12'],
    'cracks-minor': ['#1c232d', '#141a22', '#0a0d12'],
    'cracks-major': ['#1c232d', '#141a22', '#0a0d12'],
    'cracks-broken': ['#1c232d', '#141a22', '#0a0d12'],
    'scratches-minor': ['#1c232d', '#141a22', '#0a0d12'],
    'scratches-moderate': ['#1c232d', '#141a22', '#0a0d12'],
    'scratches-severe': ['#1c232d', '#141a22', '#0a0d12'],
    gradient: ['#1e1b4b', '#7c3aed', '#f472b6'],
    lines: ['#0b1220', '#0b1220', '#060a12'],
    discoloration: ['#161210', '#6b4a2e', '#c49a5c'],
    flicker: ['#2e1065', '#6d28d9', '#4c1d95']
};

const PhoneArt = ({ variant, big = false }: { variant: PhoneVariant; big?: boolean }) => {
    const uid = React.useId().replace(/[^a-zA-Z0-9]/g, '');
    const screenId = `screen-${uid}`;
    const frameId = `frame-${uid}`;
    const shineId = `shine-${uid}`;
    const clipId = `clip-${uid}`;
    const stops = SCREEN_STOPS[variant];
    const cracks = CRACK_LINES[variant];
    const scratches = SCRATCH_LINES[variant];

    return (
        <svg viewBox="0 0 120 220" className={`bi-phone-art${big ? ' big' : ''}`} aria-hidden="true" focusable="false">
            <defs>
                <linearGradient id={frameId} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor={big ? '#f3f4f6' : '#2b323c'} />
                    <stop offset="100%" stopColor={big ? '#b6bdc6' : '#11141a'} />
                </linearGradient>
                <linearGradient id={screenId} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor={stops[0]} />
                    <stop offset="55%" stopColor={stops[1]} />
                    <stop offset="100%" stopColor={stops[2]} />
                </linearGradient>
                <linearGradient id={shineId} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.22" />
                    <stop offset="45%" stopColor="#ffffff" stopOpacity="0.04" />
                    <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                </linearGradient>
                <clipPath id={clipId}>
                    <rect x="13" y="11" width="94" height="198" rx="16" />
                </clipPath>
            </defs>

            <rect x="4" y="2" width="112" height="216" rx="24" fill={`url(#${frameId})`} />
            <rect x="9" y="7" width="102" height="206" rx="20" fill="#0a0d12" />
            <rect x="13" y="11" width="94" height="198" rx="16" fill={`url(#${screenId})`} />

            <g clipPath={`url(#${clipId})`}>
                {variant === 'lines' && (
                    <g>
                        <rect x="36" y="11" width="2" height="198" fill="#22c55e" />
                        <rect x="40" y="46" width="1.2" height="128" fill="#4ade80" opacity="0.8" />
                        <rect x="80" y="11" width="1.2" height="198" fill="#f8fafc" opacity="0.75" />
                        <rect x="62" y="80" width="1" height="90" fill="#86efac" opacity="0.6" />
                    </g>
                )}
                {variant === 'flicker' && (
                    <g>
                        <rect x="13" y="22" width="94" height="16" fill="#c084fc" opacity="0.55" />
                        <rect x="13" y="54" width="94" height="20" fill="#a855f7" opacity="0.45" />
                        <rect x="13" y="92" width="94" height="14" fill="#d8b4fe" opacity="0.4" />
                        <rect x="13" y="124" width="94" height="22" fill="#9333ea" opacity="0.5" />
                        <rect x="13" y="160" width="94" height="16" fill="#c084fc" opacity="0.35" />
                        <rect x="13" y="188" width="94" height="12" fill="#a855f7" opacity="0.4" />
                    </g>
                )}
                {variant === 'discoloration' && (
                    <g>
                        <ellipse cx="42" cy="48" rx="34" ry="26" fill="#f59e0b" opacity="0.28" />
                        <ellipse cx="78" cy="150" rx="36" ry="34" fill="#ec4899" opacity="0.16" />
                        <ellipse cx="40" cy="180" rx="30" ry="24" fill="#78350f" opacity="0.4" />
                    </g>
                )}
                {cracks && (
                    <g fill="none" stroke="#f1f5f9" strokeOpacity="0.85" strokeWidth={big ? 0.9 : 1.2} strokeLinecap="round" strokeLinejoin="round">
                        {cracks.map((d) => <path key={d} d={d} />)}
                    </g>
                )}
                {scratches && (
                    <g fill="none" stroke="#e2e8f0" strokeOpacity="0.4" strokeWidth={big ? 0.8 : 1} strokeLinecap="round">
                        {scratches.map((d) => <path key={d} d={d} />)}
                    </g>
                )}
                <rect x="45" y="14" width="30" height="8" rx="4" fill="#05070a" />
                <rect x="13" y="11" width="94" height="198" rx="16" fill={`url(#${shineId})`} />
            </g>
        </svg>
    );
};

const APPLE_PATH = 'M25 4 C20 4 17 7 14 7 C11 7 8 4 4 5 C-2 6 -5 15 -3 25 C-1 36 5 46 12 47 C15 47 17 45 20 45 C23 45 24 47 28 47 C34 47 39 38 41 31 C33 28 30 17 38 11 C35 6 30 4 25 4 Z';
const APPLE_LEAF = 'M25 3 C25 -2 29 -5 34 -6 C34 -1 30 3 25 3 Z';

const AppleLogo = ({ x, y, scale, fill }: { x: number; y: number; scale: number; fill: string }) => (
    <g transform={`translate(${x} ${y}) scale(${scale})`} fill={fill}>
        <path d={APPLE_PATH} />
        <path d={APPLE_LEAF} />
    </g>
);

const BackPhoneArt = () => {
    const uid = React.useId().replace(/[^a-zA-Z0-9]/g, '');
    const g1 = `back-${uid}`;
    const g2 = `cam-${uid}`;
    const l1 = `lens-${uid}`;
    return (
        <svg viewBox="0 0 120 220" className="bi-phone-art" aria-hidden="true" focusable="false">
            <defs>
                <linearGradient id={g1} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#f4f1ec" />
                    <stop offset="50%" stopColor="#e2ddd5" />
                    <stop offset="100%" stopColor="#c8c2b8" />
                </linearGradient>
                <linearGradient id={g2} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#f7f5f1" />
                    <stop offset="100%" stopColor="#d5d0c7" />
                </linearGradient>
                <radialGradient id={l1} cx="35%" cy="30%" r="75%">
                    <stop offset="0%" stopColor="#4b5563" />
                    <stop offset="55%" stopColor="#111827" />
                    <stop offset="100%" stopColor="#020617" />
                </radialGradient>
            </defs>
            <rect x="4" y="2" width="112" height="216" rx="24" fill="#d9d5cd" stroke="#b8b3a9" strokeWidth="1" />
            <rect x="8" y="6" width="104" height="208" rx="21" fill={`url(#${g1})`} />
            <rect x="14" y="14" width="46" height="46" rx="12" fill={`url(#${g2})`} stroke="#c3beb4" strokeWidth="1" />
            <circle cx="28" cy="28" r="10" fill={`url(#${l1})`} stroke="#b9b3a8" strokeWidth="2" />
            <circle cx="46" cy="46" r="10" fill={`url(#${l1})`} stroke="#b9b3a8" strokeWidth="2" />
            <circle cx="48" cy="28" r="3.4" fill="#f3ead2" />
            <circle cx="28" cy="46" r="3.4" fill="#2b2f36" opacity="0.55" />
            <AppleLogo x={49} y={98} scale={0.5} fill="#8b857b" />
        </svg>
    );
};

const SideViewArt = ({ side }: { side: 'left' | 'right' }) => {
    const uid = React.useId().replace(/[^a-zA-Z0-9]/g, '');
    const g = `side-${uid}`;
    return (
        <svg viewBox="0 0 40 220" className="bi-phone-art bi-side-art" aria-hidden="true" focusable="false">
            <defs>
                <linearGradient id={g} x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#bdb8ae" />
                    <stop offset="30%" stopColor="#f1eee8" />
                    <stop offset="70%" stopColor="#dedad2" />
                    <stop offset="100%" stopColor="#a8a299" />
                </linearGradient>
            </defs>
            <rect x="12" y="6" width="16" height="208" rx="8" fill={`url(#${g})`} stroke="#9d978d" strokeWidth="1" />
            {side === 'left' ? (
                <>
                    <rect x="26" y="40" width="5" height="12" rx="2.5" fill="#cfcac1" stroke="#9d978d" strokeWidth="0.8" />
                    <rect x="26" y="64" width="5" height="22" rx="2.5" fill="#cfcac1" stroke="#9d978d" strokeWidth="0.8" />
                    <rect x="26" y="94" width="5" height="22" rx="2.5" fill="#cfcac1" stroke="#9d978d" strokeWidth="0.8" />
                </>
            ) : (
                <rect x="26" y="70" width="5" height="34" rx="2.5" fill="#cfcac1" stroke="#9d978d" strokeWidth="0.8" />
            )}
            <rect x="12" y="20" width="16" height="2" fill="#8f897f" opacity="0.6" />
            <rect x="12" y="196" width="16" height="2" fill="#8f897f" opacity="0.6" />
        </svg>
    );
};

const EdgeViewArt = ({ edge }: { edge: 'top' | 'bottom' }) => {
    const uid = React.useId().replace(/[^a-zA-Z0-9]/g, '');
    const g = `edge-${uid}`;
    return (
        <svg viewBox="0 0 160 40" className="bi-phone-art bi-edge-art" aria-hidden="true" focusable="false">
            <defs>
                <linearGradient id={g} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f1eee8" />
                    <stop offset="55%" stopColor="#d6d2c9" />
                    <stop offset="100%" stopColor="#aba59c" />
                </linearGradient>
            </defs>
            {edge === 'top' ? (
                <>
                    <rect x="8" y="10" width="144" height="20" rx="10" fill={`url(#${g})`} stroke="#9d978d" strokeWidth="1" />
                    <rect x="44" y="10" width="2" height="20" fill="#8f897f" opacity="0.6" />
                    <rect x="114" y="10" width="2" height="20" fill="#8f897f" opacity="0.6" />
                    <rect x="70" y="17" width="20" height="5" rx="2.5" fill="#3f3a33" opacity="0.55" />
                </>
            ) : (
                <>
                    <rect x="8" y="10" width="144" height="20" rx="10" fill={`url(#${g})`} stroke="#9d978d" strokeWidth="1" />
                    <rect x="68" y="16" width="24" height="8" rx="4" fill="#2f2b26" />
                    {[30, 38, 46, 54].map((x) => <circle key={x} cx={x} cy="20" r="2" fill="#5c574f" />)}
                    {[106, 114, 122, 130].map((x) => <circle key={x} cx={x} cy="20" r="2" fill="#5c574f" />)}
                    <circle cx="20" cy="20" r="2" fill="#77716a" />
                    <circle cx="140" cy="20" r="2" fill="#77716a" />
                </>
            )}
        </svg>
    );
};

type PartArtKind =
    | 'frame-clean' | 'frame-minor' | 'frame-moderate' | 'frame-severe'
    | 'back-clean' | 'back-scratches' | 'back-cracked' | 'back-severe'
    | 'cam-clean' | 'cam-scratches' | 'cam-cracked' | 'cam-severe';

const PART_IMAGES: Record<PartArtKind, string> = {
    'frame-clean': 'frame_none',
    'frame-minor': 'frame_minor',
    'frame-moderate': 'frame_moderate',
    'frame-severe': 'frame_severe',
    'back-clean': 'backglass_none',
    'back-scratches': 'backglass_minor',
    'back-cracked': 'backglass_cracked',
    'back-severe': 'backglass_severe',
    'cam-clean': 'camera_none',
    'cam-scratches': 'camera_minor',
    'cam-cracked': 'camera_cracked',
    'cam-severe': 'camera_severe'
};

const PartArt = ({ art }: { art: PartArtKind }) => (
    <Image
        src={`/images/buyback_assets/body_inspection/${PART_IMAGES[art]}.png`}
        alt=""
        width={281}
        height={210}
        className="bi-part-img"
        loading="lazy"
    />
);

const BODY_VIEWS: { id: 'front' | 'back' | 'left' | 'right' | 'top' | 'bottom'; label: string }[] = [
    { id: 'front', label: 'Front' },
    { id: 'back', label: 'Back' },
    { id: 'left', label: 'Left' },
    { id: 'right', label: 'Right' },
    { id: 'top', label: 'Top' },
    { id: 'bottom', label: 'Bottom' }
];

const BODY_QUESTIONS: {
    id: number;
    title: string;
    help: string;
    options: { label: string; desc: string; art: PartArtKind }[];
}[] = [
    {
        id: 1,
        title: 'Condition of body / frame',
        help: 'Check for dents, bends or visible damage on the frame and edges.',
        options: [
            { label: 'No damage', desc: 'Frame is in good condition.', art: 'frame-clean' },
            { label: 'Minor dents', desc: 'Small dents or light damage.', art: 'frame-minor' },
            { label: 'Moderate dents', desc: 'Visible dents or multiple marks.', art: 'frame-moderate' },
            { label: 'Severe damage', desc: 'Bent frame or major damage.', art: 'frame-severe' }
        ]
    },
    {
        id: 2,
        title: 'Back glass condition',
        help: 'Check the back glass for cracks or damage.',
        options: [
            { label: 'No damage', desc: 'Back glass is intact with no cracks.', art: 'back-clean' },
            { label: 'Minor scratches', desc: 'Light scratches only.', art: 'back-scratches' },
            { label: 'Cracked', desc: 'Visible cracks on back glass.', art: 'back-cracked' },
            { label: 'Severe damage', desc: 'Multiple cracks or broken glass.', art: 'back-severe' }
        ]
    },
    {
        id: 3,
        title: 'Camera lens condition',
        help: 'Check the camera lens covers for scratches or cracks.',
        options: [
            { label: 'No damage', desc: 'Lens covers are clear and clean.', art: 'cam-clean' },
            { label: 'Minor scratches', desc: 'Light scratches visible.', art: 'cam-scratches' },
            { label: 'Cracked', desc: 'Cracks on lens cover.', art: 'cam-cracked' },
            { label: 'Severe damage', desc: 'Lens cover broken or missing.', art: 'cam-severe' }
        ]
    }
];

const SCREEN_ART_PATH = '/images/buyback_assets/screen_inspection/';

const SCREEN_BIG_SIZES: Record<string, { width: number; height: number }> = {
    '1_crack.png': { width: 2400, height: 1011 },
    '2_line.png': { width: 2400, height: 1150 },
    '3_display.png': { width: 2400, height: 972 }
};

const SCREEN_QUESTIONS: {
    id: number;
    title: string;
    help: string;
    big: string;
    options: { label: string; desc: string; icon: string }[];
}[] = [
    {
        id: 1,
        title: 'Are there any cracks on the screen?',
        help: 'Check for cracks or broken glass on the front display.',
        big: '1_crack.png',
        options: [
            { label: 'No cracks', desc: 'Screen is intact with no cracks.', icon: 'crack_none.png' },
            { label: 'Minor cracks', desc: 'Small cracks, not affecting display usage.', icon: 'crack_minor.png' },
            { label: 'Major cracks', desc: 'Multiple or large cracks, affecting usage.', icon: 'crack_major.png' },
            { label: 'Broken screen', desc: 'Screen is severely damaged or broken.', icon: 'crack_broken.png' }
        ]
    },
    {
        id: 2,
        title: 'Are there any scratches on the screen?',
        help: 'Check for scratches on the display surface.',
        big: '2_line.png',
        options: [
            { label: 'No scratches', desc: 'No visible scratches on the screen.', icon: 'scratch_none.png' },
            { label: 'Minor scratches', desc: 'Light scratches visible only at certain angles.', icon: 'scratch_minor.png' },
            { label: 'Moderate scratches', desc: 'Clearly visible scratches.', icon: 'scratch_moderate.png' },
            { label: 'Severe scratches', desc: 'Deep or multiple scratches across the screen.', icon: 'scratch_severe.png' }
        ]
    },
    {
        id: 3,
        title: 'Are there any display issues?',
        help: 'Check for any visual defects on the display.',
        big: '3_display.png',
        options: [
            { label: 'No issues', desc: 'Display is normal with no issues.', icon: 'display_none.png' },
            { label: 'Lines on screen', desc: 'Green/white lines or other lines visible on screen.', icon: 'display_lines.png' },
            { label: 'Discoloration', desc: 'Uneven colors, yellow/pink patches or tint.', icon: 'display_discoloration.png' },
            { label: 'Flickering / Burn-in', desc: 'Screen flickers, image retention or burn-in.', icon: 'display_flicker.png' }
        ]
    }
];

const BATTERY_ART_PATH = '/images/buyback_assets/battery_inspection/';

const BATTERY_QUESTIONS: {
    id: number;
    title: string;
    help: string;
    cols: 3 | 4;
    options: { label: string; desc: string; icon: string }[];
}[] = [
    {
        id: 1,
        title: 'Battery health condition',
        help: 'Check the battery health from device settings or diagnostics.',
        cols: 4,
        options: [
            { label: 'Good', desc: '85% or above. No service warning.', icon: 'good.png' },
            { label: 'Moderate', desc: '70% - 84%. Normal usage.', icon: 'moderate.png' },
            { label: 'Low', desc: '50% - 69%. Reduced battery life.', icon: 'low.png' },
            { label: 'Very low', desc: 'Below 50%. Needs replacement.', icon: 'very_low.png' }
        ]
    },
    {
        id: 2,
        title: 'Battery service status',
        help: 'Check if there is any service warning for the battery.',
        cols: 3,
        options: [
            { label: 'No service warning', desc: 'Battery is working normally.', icon: 'no_service_warning.png' },
            { label: 'Service recommended', desc: 'Battery health is degraded.', icon: 'service_recommended.png' },
            { label: 'Service required', desc: 'Significant degradation or performance issues.', icon: 'service_required.png' }
        ]
    },
    {
        id: 3,
        title: 'Has the device been repaired or opened previously?',
        help: 'Check for signs of previous repair, part replacement or opening.',
        cols: 4,
        options: [
            { label: 'No, original', desc: 'No signs of repair or opening.', icon: 'no_original_repair.png' },
            { label: 'Repaired (genuine)', desc: 'Repaired with authorized parts.', icon: 'genuine_repair.png' },
            { label: 'Repaired (non-genuine)', desc: 'Repaired with third-party parts.', icon: 'non_genuine_repair.png' },
            { label: 'Opened / Unknown', desc: 'Signs of opening or unable to confirm.', icon: 'opened_unknown.png' }
        ]
    }
];

const BATTERY_ART_IMAGES: Record<'health' | 'message' | 'repair', { file: string; width: number; height: number }> = {
    health: { file: 'Maximum_Capacity.png', width: 2400, height: 1060 },
    message: { file: 'Important_Battery.png', width: 2400, height: 1058 },
    repair: { file: 'Check_for.png', width: 2400, height: 732 }
};

const BATTERY_ICON_SIZES: Record<string, { width: number; height: number }> = {
    'good.png': { width: 2048, height: 2048 },
    'moderate.png': { width: 2048, height: 2048 },
    'low.png': { width: 2048, height: 2048 },
    'very_low.png': { width: 2048, height: 2048 },
    'no_service_warning.png': { width: 760, height: 640 },
    'service_recommended.png': { width: 2048, height: 2048 },
    'service_required.png': { width: 2048, height: 2048 },
    'no_original_repair.png': { width: 2048, height: 2048 },
    'genuine_repair.png': { width: 680, height: 640 },
    'non_genuine_repair.png': { width: 660, height: 640 },
    'opened_unknown.png': { width: 2048, height: 2048 }
};

const BatteryArt = ({ kind }: { kind: 'health' | 'message' | 'repair' }) => (
    <Image
        src={`${BATTERY_ART_PATH}${BATTERY_ART_IMAGES[kind].file}`}
        alt=""
        width={BATTERY_ART_IMAGES[kind].width}
        height={BATTERY_ART_IMAGES[kind].height}
        className="bi-batt-art-img"
        loading="lazy"
    />
);

const PARTS_ART_PATH = '/images/buyback_assets/parts_inspection/';

const PARTS_QUESTIONS: {
    id: number;
    title: string;
    help: string;
    image: string;
    width: number;
    height: number;
}[] = [
    {
        id: 1,
        title: 'Display (Screen)',
        help: 'Check if the display is original or has been replaced.',
        image: 'display_screen.png',
        width: 2300,
        height: 1792
    },
    {
        id: 2,
        title: 'Camera (Front & Rear)',
        help: 'Check if the camera module(s) are original or replaced.',
        image: 'camera_module.png',
        width: 1000,
        height: 800
    },
    {
        id: 3,
        title: 'Back Glass',
        help: 'Check if the back glass is original or has been replaced.',
        image: 'back_glass.png',
        width: 760,
        height: 810
    },
    {
        id: 4,
        title: 'Motherboard',
        help: 'Check if the motherboard is original or has been replaced.',
        image: 'motherboard.png',
        width: 2400,
        height: 1592
    },
    {
        id: 5,
        title: 'Charging Port',
        help: 'Check if the charging port is original or has been replaced.',
        image: 'charging_port.png',
        width: 1040,
        height: 560
    }
];

const PART_OPTIONS: { label: string; desc: string; icon: string; width: number; height: number }[] = [
    { label: 'Original', desc: 'No replacement.', icon: 'original_green_check.png', width: 760, height: 640 },
    { label: 'Genuine replaced', desc: 'Replaced with genuine Apple part', icon: 'genuine_replaced_blue_tools.png', width: 680, height: 640 },
    { label: 'Non-genuine replaced', desc: 'Replaced with third-party part', icon: 'non_genuine_replaced_orange_wrench.png', width: 660, height: 640 },
    { label: 'Unknown', desc: 'Unable to confirm', icon: 'unknown_question.png', width: 760, height: 640 }
];

const VERIFIED_PARTS = [
    'Display (Screen)',
    'Camera',
    'Back Glass',
    'Motherboard',
    'Charging Port'
];

const DONE_REASONS: {
    label: string;
    desc: string;
    points?: number;
    amount: string;
}[] = [
    { label: 'Screen Inspection', desc: 'Moderate scratches', points: 15, amount: '- ₹8,580' },
    { label: 'What is the condition of body / frame?', desc: 'Minor dents', points: 5, amount: '- ₹2,860' },
    { label: 'What is the back glass condition?', desc: 'Minor scratches', points: 3, amount: '- ₹1,716' },
    { label: 'Model Region (global)', desc: '(1.75%)', amount: '- ₹1,000' }
];

const NEXT_STEPS = [
    {
        title: 'Device Handover',
        desc: 'Our executive will visit for doorstep pickup and quick physical handoff.'
    },
    {
        title: 'Payment Transfer',
        desc: '₹43,044 will be credited instantly to your registered payment method.'
    },
    {
        title: 'Order Tracking',
        desc: 'Track your pickup status in the My Orders section.'
    }
];

const DEDUCTION_GROUPS = [
    {
        title: 'Manual Inspection Deductions',
        subtitle: '2 factors identified',
        total: '- ₹2,574.00',
        percentage: '(9.00%)',
        items: [
            { label: 'Screen Scratches', condition: 'Minor scratches', amount: '- ₹1,716.00' },
            { label: 'Camera Lens Condition', condition: 'Minor scratches', amount: '- ₹858.00' }
        ]
    },
    {
        title: 'Diagnostic Test Deductions',
        subtitle: '2 failed tests',
        total: '- ₹6,000.00',
        percentage: '(20.98%)',
        items: [
            { label: 'Face id test', condition: '0.00%', amount: '- ₹4,000.00' },
            { label: 'Proximity sensors test', condition: '0.00%', amount: '- ₹2,000.00' }
        ]
    }
];
const BuybackInspection = () => {
    const router = useRouter();
    const [step, setStep] = useState(5); // TEMP-PREVIEW
    const [completed, setCompleted] = useState(false);
    const [openDeductionGroups, setOpenDeductionGroups] = useState<number[]>([0, 1]);
    const [details, setDetails] = useState({
        brand: 'Apple',
        model: 'iPhone 14',
        storage: '128 GB',
        color: 'Starlight',
        serial: 'JL90JR6NJQ',
        imei: '350123456789012',
        imei2: '350123456789020',
        deviceAge: '2 years 3 months'
    });
    const [activePhoto, setActivePhoto] = useState(0);
    const [screenAnswers, setScreenAnswers] = useState<Record<number, number>>({ 1: 0, 2: 0, 3: 0 });
    const [bodyAnswers, setBodyAnswers] = useState<Record<number, number>>({ 1: 0, 2: 0, 3: 0 });
    const [batteryAnswers, setBatteryAnswers] = useState<Record<number, number>>({ 1: 0, 2: 0, 3: 0 });
    const [partAnswers, setPartAnswers] = useState<Record<number, number>>({ 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 });
    const [bodyView, setBodyView] = useState<'front' | 'back' | 'left' | 'right' | 'top' | 'bottom'>('front');
    const [security, setSecurity] = useState({
        findMy: 'Disabled',
        mdm: 'No Restriction',
        eligibility: 'Eligible'
    });

    useEffect(() => {
        window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
    }, [step, completed]);

    const copyText = (text: string) => {
        navigator.clipboard?.writeText(text).catch(() => {});
    };

    const handleDetail = (field: keyof typeof details, value: string) => {
        setDetails((prev) => ({ ...prev, [field]: value }));
    };

    const renderStepContent = () => {
        if (step === 2) {
            return (
                <div className="bi-questionnaire">
                    {SCREEN_QUESTIONS.map((q) => (
                        <section className="bi-q-card" key={q.id}>
                            <div className="bi-q-left">
                                <div className="bi-q-head">
                                    <span className="bi-q-num">{q.id}</span>
                                    <div>
                                        <h3>{q.title}</h3>
                                        <p>{q.help}</p>
                                    </div>
                                </div>
                                <div className="bi-q-art bi-q-art--img">
                                    <Image
                                        src={`${SCREEN_ART_PATH}${q.big}`}
                                        alt=""
                                        width={SCREEN_BIG_SIZES[q.big].width}
                                        height={SCREEN_BIG_SIZES[q.big].height}
                                        className="bi-q-art-img"
                                        loading="lazy"
                                    />
                                </div>
                            </div>
                            <div className="bi-q-options">
                                {q.options.map((opt, index) => {
                                    const selected = screenAnswers[q.id] === index;
                                    return (
                                        <button
                                            type="button"
                                            key={opt.label}
                                            className={`bi-opt bi-opt--screen${selected ? ' selected' : ''}`}
                                            aria-pressed={selected}
                                            onClick={() => setScreenAnswers((prev) => ({ ...prev, [q.id]: index }))}
                                        >
                                            <span className="bi-opt-art bi-opt-art--screen">
                                                <Image
                                                    src={`${SCREEN_ART_PATH}${opt.icon}`}
                                                    alt=""
                                                    width={179}
                                                    height={152}
                                                    className="bi-opt-art-img"
                                                    loading="lazy"
                                                />
                                            </span>
                                            <strong>{opt.label}</strong>
                                            <span className="bi-opt-desc">{opt.desc}</span>
                                            {selected && (
                                                <span className="bi-opt-check">
                                                    <FaCheck size={10} />
                                                </span>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </section>
                    ))}
                </div>
            );
        }

        if (step === 3) {
            return (
                <div className="bi-body-layout">
                    <div className="bi-body-gallery">
                        <div className="bi-gallery-card">
                            <div className="bi-gallery-stage">
                                {bodyView === 'front' && (
                                    <>
                                        <PhoneArt variant="gradient" big />
                                        <BackPhoneArt />
                                    </>
                                )}
                                {bodyView === 'back' && <BackPhoneArt />}
                                {bodyView === 'left' && <SideViewArt side="left" />}
                                {bodyView === 'right' && <SideViewArt side="right" />}
                                {bodyView === 'top' && <EdgeViewArt edge="top" />}
                                {bodyView === 'bottom' && <EdgeViewArt edge="bottom" />}
                            </div>
                            <div className="bi-gallery-thumbs">
                                {BODY_VIEWS.map((v) => (
                                    <button
                                        type="button"
                                        key={v.id}
                                        className={`bi-gthumb${bodyView === v.id ? ' active' : ''}`}
                                        onClick={() => setBodyView(v.id)}
                                    >
                                        <span className="bi-gthumb-art">
                                            {v.id === 'front' && <PhoneArt variant="gradient" big />}
                                            {v.id === 'back' && <BackPhoneArt />}
                                            {v.id === 'left' && <SideViewArt side="left" />}
                                            {v.id === 'right' && <SideViewArt side="right" />}
                                            {v.id === 'top' && <EdgeViewArt edge="top" />}
                                            {v.id === 'bottom' && <EdgeViewArt edge="bottom" />}
                                        </span>
                                        <span className="bi-gthumb-label">{v.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="bi-guide">
                            <span className="bi-guide-icon"><FiInfo size={13} /></span>
                            <div>
                                <h4>Inspection Guide</h4>
                                <p>Check the device body, frame, back glass and external parts for any dents, bends or damage.</p>
                            </div>
                        </div>
                    </div>

                    <div className="bi-body-questions">
                        {BODY_QUESTIONS.map((q) => (
                            <section className="bi-body-card" key={q.id}>
                                <div className="bi-body-card-head">
                                    <span className="bi-q-num">{q.id}</span>
                                    <div>
                                        <h3>{q.title}</h3>
                                        <p>{q.help}</p>
                                    </div>
                                </div>
                                <div className="bi-body-opts">
                                    {q.options.map((opt, index) => {
                                        const selected = bodyAnswers[q.id] === index;
                                        return (
                                            <button
                                                type="button"
                                                key={opt.label}
                                                className={`bi-opt${selected ? ' selected' : ''}`}
                                                aria-pressed={selected}
                                                onClick={() => setBodyAnswers((prev) => ({ ...prev, [q.id]: index }))}
                                            >
                                                <span className="bi-opt-art bi-opt-art--part">
                                                    <PartArt art={opt.art} />
                                                </span>
                                                <strong>{opt.label}</strong>
                                                <span className="bi-opt-desc">{opt.desc}</span>
                                                {selected && (
                                                    <span className="bi-opt-check">
                                                        <FaCheck size={10} />
                                                    </span>
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                            </section>
                        ))}
                    </div>
                </div>
            );
        }

        if (step === 4) {
            return (
                <div className="bi-questionnaire">
                    {BATTERY_QUESTIONS.map((q) => (
                        <section className="bi-batt-card" key={q.id}>
                            <div className="bi-batt-head">
                                <span className="bi-q-num">{q.id}</span>
                                <div>
                                    <h3>{q.title}</h3>
                                    <p>{q.help}</p>
                                </div>
                            </div>
                            <div className="bi-batt-body">
                                <div className={`bi-batt-art bi-batt-art--${q.id === 1 ? 'phone' : q.id === 2 ? 'phone' : 'repair'}`}>
                                    <BatteryArt kind={q.id === 1 ? 'health' : q.id === 2 ? 'message' : 'repair'} />
                                </div>
                                <div className={`bi-batt-opts${q.cols === 3 ? ' bi-batt-opts--three' : ''}`}>
                                    {q.options.map((opt, index) => {
                                        const selected = batteryAnswers[q.id] === index;
                                        return (
                                            <button
                                                type="button"
                                                key={opt.label}
                                                className={`bi-opt bi-opt--batt${selected ? ' selected' : ''}`}
                                                aria-pressed={selected}
                                                onClick={() => setBatteryAnswers((prev) => ({ ...prev, [q.id]: index }))}
                                            >
                                                <span className="bi-batt-icon">
                                                    <Image
                                                        src={`${BATTERY_ART_PATH}${opt.icon}`}
                                                        alt=""
                                                        width={BATTERY_ICON_SIZES[opt.icon].width}
                                                        height={BATTERY_ICON_SIZES[opt.icon].height}
                                                        loading="lazy"
                                                    />
                                                </span>
                                                <strong>{opt.label}</strong>
                                                <span className="bi-opt-desc">{opt.desc}</span>
                                                {selected && (
                                                    <span className="bi-opt-check">
                                                        <FaCheck size={10} />
                                                    </span>
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </section>
                    ))}
                </div>
            );
        }

        if (step === 6) {
            return (
                <div className="bi-final">
                    <div className="bi-final-row">
                        <section className="bi-final-card bi-final-device">
                            <div className="bi-final-device-img">
                                <Image
                                    src="/images/iphone131.jpg"
                                    alt={`${details.brand} ${details.model}`}
                                    width={1000}
                                    height={1000}
                                />
                            </div>
                            <div className="bi-final-device-info">
                                <h3>{details.brand} {details.model}</h3>
                                <p>{details.storage} | {details.color}</p>
                                <p>IMEI 1: {details.imei}</p>
                                <p>IMEI 2: {details.imei2 || '--'}</p>
                                <p>Assessment ID: REF-BB-20261231-OIQHHN</p>
                            </div>
                        </section>

                        <section className="bi-final-card bi-final-tests">
                            <div className="bi-final-tests-head">
                                <div className="bi-final-tests-copy">
                                    <span>Diagnostics Overview</span>
                                    <h3>Diagnostic Tests: 15 / 15 tests completed</h3>
                                </div>
                                <span className="bi-final-badge">
                                    <FaCheckCircle size={13} />
                                    Completed
                                </span>
                            </div>
                            <div className="bi-final-diagnostics-results">
                                <div className="bi-final-donut" role="img" aria-label="15 diagnostic tests: 13 passed and 2 failed">
                                    <span>15</span>
                                </div>
                                <div className="bi-final-stats">
                                    <div className="bi-final-stat bi-final-stat--pass">
                                        <FiTrendingUp size={17} />
                                        <strong>13</strong>
                                        <span>Passed</span>
                                    </div>
                                    <div className="bi-final-stat bi-final-stat--fail">
                                        <FiAlertTriangle size={17} />
                                        <strong>2</strong>
                                        <span>Failed</span>
                                    </div>
                                    <div className="bi-final-stat bi-final-stat--pending">
                                        <FiClock size={17} />
                                        <strong>0</strong>
                                        <span>Pending</span>
                                    </div>
                                </div>
                            </div>
                        </section>
                    </div>

                    <div className="bi-final-row">
                        <section className="bi-final-card">
                            <h3 className="bi-final-title">Inspection & Parts Summary</h3>
                            <h4 className="bi-final-subtitle">Verified Components</h4>
                            <ul className="bi-final-parts">
                                {VERIFIED_PARTS.map((label, index) => (
                                    <li key={label}>
                                        <span className="bi-final-check">
                                            <FaCheck size={10} />
                                        </span>
                                        <span className="bi-final-part-name">{label}</span>
                                        <strong>{PART_OPTIONS[partAnswers[index + 1] ?? 0]?.label || 'Original'}</strong>
                                    </li>
                                ))}
                            </ul>
                        </section>

                        <section className="bi-final-card bi-deduction-card">
                            <h3 className="bi-final-title bi-deduct-title">
                                <span className="bi-deduct-title-icon" aria-hidden="true">
                                    <FiShield size={22} strokeWidth={1.8} />
                                    <FaCheck size={9} />
                                </span>
                                Deduction Breakdown
                            </h3>
                            <div className="bi-deduct-sections">
                                {DEDUCTION_GROUPS.map((group, index) => (
                                    <div className="bi-deduct-group" key={group.title}>
                                        <button
                                            type="button"
                                            className="bi-deduct-heading"
                                            aria-expanded={openDeductionGroups.includes(index)}
                                            onClick={() => setOpenDeductionGroups((open) => (
                                                open.includes(index) ? open.filter((item) => item !== index) : [...open, index]
                                            ))}
                                        >
                                            <span className={`bi-deduct-icon bi-deduct-icon--${index}`} aria-hidden="true">
                                                {index === 0 ? <FiSliders size={17} strokeWidth={2} /> : <FiActivity size={17} strokeWidth={2} />}
                                            </span>
                                            <div className="bi-deduct-heading-copy"><strong>{group.title}</strong><span>{group.subtitle}</span></div>
                                            <div className="bi-deduct-total"><strong>{group.total}</strong><span>{group.percentage}</span></div>
                                            <span className={`bi-deduct-chevron${openDeductionGroups.includes(index) ? ' is-open' : ''}`} aria-hidden="true">⌄</span>
                                        </button>
                                        {openDeductionGroups.includes(index) && (
                                            <ul className="bi-deduct-items">
                                                {group.items.map((item) => (
                                                    <li key={item.label}>
                                                        <span className="bi-deduct-x" aria-hidden="true">×</span>
                                                        <span className="bi-deduct-item-label">{item.label}</span>
                                                        <span className={`bi-deduct-condition${index === 1 ? ' bi-deduct-condition--test' : ''}`}>{item.condition}</span>
                                                        <strong>{item.amount}</strong>
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </section>
                    </div>

                    <section className="bi-final-offer">
                        <h3 className="bi-final-title">Final Buyback Offer</h3>
                        <div className="bi-final-offer-content">
                            <div className="bi-final-offer-col">
                                <div className="bi-final-offer-row"><span>Base Price</span><strong>₹28,600.00</strong></div>
                                <div className="bi-final-offer-row bi-final-offer-deduction"><span>Manual Deduction</span><strong>- ₹2,574.00</strong></div>
                                <div className="bi-final-offer-row bi-final-offer-deduction"><span>Model-Region Deduction</span><strong>- ₹1,000.00</strong></div>
                            </div>
                            <div className="bi-final-offer-col">
                                <div className="bi-final-offer-row"><span>Initial Offer</span><strong>₹25,026.00</strong></div>
                                <div className="bi-final-offer-row bi-final-offer-deduction"><span>Diagnostic Deduction</span><strong>- ₹6,000.00</strong></div>
                                <div className="bi-final-offer-row bi-final-offer-deduction"><span>Total Deduction</span><strong>- ₹9,574.00</strong></div>
                            </div>
                            <div className="bi-final-offer-total">
                                <span>Final Offer Price</span>
                                <strong>₹19,026.00</strong>
                                <span className="bi-final-offer-sparkle" aria-hidden="true">✦</span>
                            </div>
                        </div>
                    </section>
                </div>
            );
        }

        if (step === 5) {
            return (
                <div className="bi-parts-list">
                    {PARTS_QUESTIONS.map((q) => (
                        <section className="bi-parts-card" key={q.id}>
                            <div className="bi-parts-head">
                                <span className="bi-q-num">{q.id}</span>
                                <div>
                                    <h3>{q.title}</h3>
                                    <p>{q.help}</p>
                                </div>
                            </div>
                            <div className="bi-parts-art">
                                <Image
                                    src={`${PARTS_ART_PATH}${q.image}`}
                                    alt=""
                                    width={q.width}
                                    height={q.height}
                                    loading="lazy"
                                />
                            </div>
                            <div className="bi-parts-opts">
                                {PART_OPTIONS.map((opt, index) => {
                                    const selected = partAnswers[q.id] === index;
                                    return (
                                        <button
                                            type="button"
                                            key={opt.label}
                                            className={`bi-opt bi-opt--parts${selected ? ' selected' : ''}`}
                                            aria-pressed={selected}
                                            onClick={() => setPartAnswers((prev) => ({ ...prev, [q.id]: index }))}
                                        >
                                            <span className="bi-parts-icon">
                                                <Image
                                                    src={`${PARTS_ART_PATH}${opt.icon}`}
                                                    alt=""
                                                    width={opt.width}
                                                    height={opt.height}
                                                    loading="lazy"
                                                />
                                            </span>
                                            <strong>{opt.label}</strong>
                                            <span className="bi-opt-desc">{opt.desc}</span>
                                            {selected && (
                                                <span className="bi-opt-check">
                                                    <FaCheck size={10} />
                                                </span>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </section>
                    ))}
                </div>
            );
        }

        if (step !== 1) {
            return (
                <div className="bi-placeholder">
                    <FiInfo size={28} />
                    <h3>{STEPS[step - 1].title}</h3>
                    <p>This step will be available in the next update.</p>
                </div>
            );
        }

        return (
            <>
                {/* Device Details */}
                <div className="bi-card bi-details-card">
                    <div className="bi-card-head">
                        <div>
                            <h2>Device Details</h2>
                            <p>Verify the information below. Edit if needed.</p>
                        </div>
                        <button type="button" className="bi-btn-outline">
                            <FiCamera size={15} />
                            Scan Device Info
                        </button>
                    </div>

                    <div className="bi-details-body">
                        <div className="bi-form">
                            <div className="bi-row">
                                <label>Brand</label>
                                <div className="bi-input bi-input-disabled">
                                    <FaApple className="bi-brand-icon" />
                                    {details.brand}
                                </div>
                            </div>
                            <div className="bi-row">
                                <label>Model</label>
                                <select
                                    id="bi-model-select"
                                    className="bi-input"
                                    value={details.model}
                                    onChange={(e) => handleDetail('model', e.target.value)}
                                >
                                    <option>iPhone 14</option>
                                    <option>iPhone 14 Pro</option>
                                    <option>iPhone 13</option>
                                    <option>iPhone 15</option>
                                </select>
                            </div>
                            <div className="bi-row">
                                <label>Storage Capacity</label>
                                <select
                                    className="bi-input"
                                    value={details.storage}
                                    onChange={(e) => handleDetail('storage', e.target.value)}
                                >
                                    <option>64 GB</option>
                                    <option>128 GB</option>
                                    <option>256 GB</option>
                                    <option>512 GB</option>
                                </select>
                            </div>
                            <div className="bi-row">
                                <label>Color</label>
                                <div className="bi-input-wrap">
                                    <span className="bi-color-dot bi-row-dot" />
                                    <select
                                        className="bi-input bi-input--dot"
                                        value={details.color}
                                        onChange={(e) => handleDetail('color', e.target.value)}
                                    >
                                        <option>Starlight</option>
                                        <option>Midnight</option>
                                        <option>Blue</option>
                                        <option>Red</option>
                                    </select>
                                </div>
                            </div>
                            <div className="bi-row">
                                <label>Serial Number</label>
                                <div className="bi-input-wrap">
                                    <input
                                        className="bi-input bi-input-valid"
                                        value={details.serial}
                                        onChange={(e) => handleDetail('serial', e.target.value)}
                                    />
                                    <FaCheckCircle className="bi-valid-icon" />
                                </div>
                            </div>
                            <div className="bi-row">
                                <label>IMEI</label>
                                <div className="bi-input-wrap">
                                    <input
                                        className="bi-input bi-input-valid"
                                        value={details.imei}
                                        onChange={(e) => handleDetail('imei', e.target.value)}
                                        inputMode="numeric"
                                    />
                                    <FaCheckCircle className="bi-valid-icon" />
                                </div>
                            </div>
                            <div className="bi-row">
                                <label>IMEI 2 (eSIM)</label>
                                <div className="bi-input-wrap">
                                    <input
                                        className="bi-input bi-input-valid"
                                        value={details.imei2}
                                        onChange={(e) => handleDetail('imei2', e.target.value)}
                                        inputMode="numeric"
                                    />
                                    <FaCheckCircle className="bi-valid-icon" />
                                </div>
                            </div>
                            <div className="bi-row">
                                <label>Device Age</label>
                                <div className="bi-input bi-input-disabled bi-age">
                                    {details.deviceAge}
                                    <FiCalendar size={15} />
                                </div>
                            </div>
                        </div>

                        <div className="bi-preview">
                            <div className="bi-preview-main">
                                <Image
                                    src={PHOTOS[activePhoto].src}
                                    alt={`Device preview, photo ${activePhoto + 1}`}
                                    width={PHOTOS[activePhoto].width}
                                    height={PHOTOS[activePhoto].height}
                                />
                            </div>
                            <div className="bi-thumbs">
                                {PHOTOS.map((photo, index) => (
                                    <button
                                        type="button"
                                        key={index}
                                        className={`bi-thumb ${activePhoto === index ? 'active' : ''}`}
                                        onClick={() => setActivePhoto(index)}
                                    >
                                        <Image
                                            src={photo.src}
                                            alt={`Device photo ${index + 1}`}
                                            width={photo.width}
                                            height={photo.height}
                                        />
                                    </button>
                                ))}
                            </div>
                            <button type="button" className="bi-add-photos">
                                <FiImage size={14} />
                                Add More Photos
                            </button>
                        </div>
                    </div>
                </div>

                {/* Security & Management Status */}
                <div className="bi-card bi-security-card">
                    <h2>Security &amp; Management Status</h2>
                    <p>Verify the device is free from activation lock and management restrictions.</p>

                    <div className="bi-security">
                        <div className="bi-sec-row">
                            <div className="bi-sec-info">
                                <FaCheckCircle className="bi-sec-check" />
                                <div>
                                    <h4>Find My iPhone / Activation Lock</h4>
                                    <span>Confirm that Find My iPhone is disabled.</span>
                                </div>
                            </div>
                            <div className="bi-segmented">
                                {['Disabled', 'Enabled', 'Not Verified'].map((option) => (
                                    <button
                                        type="button"
                                        key={option}
                                        className={security.findMy === option ? 'active' : ''}
                                        onClick={() => setSecurity((prev) => ({ ...prev, findMy: option }))}
                                    >
                                        {option}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="bi-sec-row">
                            <div className="bi-sec-info">
                                <FaCheckCircle className="bi-sec-check" />
                                <div>
                                    <h4>MDM / Remote Management</h4>
                                    <span>Check for any management restrictions.</span>
                                </div>
                            </div>
                            <div className="bi-segmented">
                                {['No Restriction', 'Restriction Detected', 'Not Verified'].map((option) => (
                                    <button
                                        type="button"
                                        key={option}
                                        className={security.mdm === option ? 'active' : ''}
                                        onClick={() => setSecurity((prev) => ({ ...prev, mdm: option }))}
                                    >
                                        {option}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="bi-sec-row">
                            <div className="bi-sec-info">
                                <FaCheckCircle className="bi-sec-check" />
                                <div>
                                    <h4>Eligibility Check</h4>
                                    <span>Verify IMEI and device eligibility with Refone policy.</span>
                                </div>
                            </div>
                            <div className="bi-segmented">
                                {['Eligible', 'Ineligible', 'Manual Review'].map((option) => (
                                    <button
                                        type="button"
                                        key={option}
                                        className={security.eligibility === option ? 'active' : ''}
                                        onClick={() => setSecurity((prev) => ({ ...prev, eligibility: option }))}
                                    >
                                        {option}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </>
        );
    };

    if (completed) {
        return (
            <div className="bi-done">
                <div className="bi-done-head">
                    <div className="bi-done-head-left">
                        <span className="bi-done-check"><FaCheck size={22} /></span>
                        <div>
                            <h1>Buyback Completed!</h1>
                            <p>Your offer has been accepted and confirmed successfully.</p>
                        </div>
                    </div>
                    <div className="bi-progress" aria-label="Completed">
                        <div className="bi-progress-bars">
                            {STEPS.map((item) => (
                                <span key={item.id} className="active" />
                            ))}
                        </div>
                        <span className="bi-progress-text">{STEPS.length} / {STEPS.length}</span>
                    </div>
                </div>

                <div className="bi-done-grid">
                    <div className="bi-done-col">
                        <section className="bi-final-card">
                            <h3 className="bi-done-title">Device Details</h3>
                            <div className="bi-done-device">
                                <div className="bi-done-device-img">
                                    <Image
                                        src="/images/iphone131.jpg"
                                        alt={`${details.brand} ${details.model}`}
                                        width={1000}
                                        height={1000}
                                    />
                                </div>
                                <div className="bi-done-device-info">
                                    <h4>
                                        {details.brand === 'Apple' && <FaApple size={15} />}
                                        {details.brand} {details.model}
                                    </h4>
                                    <p>{details.storage} | {details.color}</p>
                                    <p>
                                        IMEI 1: {details.imei}
                                        <button type="button" className="bi-copy" aria-label="Copy IMEI 1" onClick={() => copyText(details.imei)}>
                                            <FiCopy size={13} />
                                        </button>
                                    </p>
                                    <p>
                                        IMEI 2: {details.imei2 || '--'}
                                        <button type="button" className="bi-copy" aria-label="Copy IMEI 2" onClick={() => copyText(details.imei2)}>
                                            <FiCopy size={13} />
                                        </button>
                                    </p>
                                </div>
                            </div>
                            <div className="bi-done-assess">
                                <span>Assessment Number</span>
                                <strong>
                                    REF-BB-20261231-OIQHHN
                                    <button
                                        type="button"
                                        className="bi-copy"
                                        aria-label="Copy assessment number"
                                        onClick={() => copyText('REF-BB-20261231-OIQHHN')}
                                    >
                                        <FiCopy size={13} />
                                    </button>
                                </strong>
                            </div>
                        </section>

                        <section className="bi-final-card">
                            <h3 className="bi-done-title">
                                <FiShield size={16} />
                                Deduction Reasons
                            </h3>
                            <ul className="bi-done-reasons">
                                {DONE_REASONS.map((reason) => (
                                    <li key={reason.label}>
                                        <div>
                                            <strong>{reason.label}</strong>
                                            <span>{reason.desc}</span>
                                        </div>
                                        <div className="bi-done-reason-right">
                                            {reason.points !== undefined && (
                                                <span className="bi-done-points">{reason.points}</span>
                                            )}
                                            <strong>{reason.amount}</strong>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    </div>

                    <div className="bi-done-col">
                        <section className="bi-final-card">
                            <h3 className="bi-done-title">
                                <FiClipboard size={16} />
                                What Happens Next?
                            </h3>
                            <ol className="bi-done-next">
                                {NEXT_STEPS.map((item, index) => (
                                    <li key={item.title}>
                                        <span className="bi-done-next-num">{index + 1}.</span>
                                        <div>
                                            <strong>{item.title}</strong>
                                            <p>{item.desc}</p>
                                        </div>
                                    </li>
                                ))}
                            </ol>
                        </section>

                        <section className="bi-final-card">
                            <h3 className="bi-done-title">Price Breakdown</h3>
                            <div className="bi-done-price-row">
                                <span>Base Price</span>
                                <strong>₹57200</strong>
                            </div>
                            <div className="bi-done-price-row bi-done-price-row--deduct">
                                <span>Total Deduction</span>
                                <strong>-₹13,156 <em>(23.00%)</em></strong>
                            </div>
                            <div className="bi-done-price-row bi-done-price-row--deduct">
                                <span>Model Region (global)</span>
                                <strong>-₹1,000 <em>(1.75%)</em></strong>
                            </div>
                            <div className="bi-done-accepted">
                                <div className="bi-done-accepted-left">
                                    <span>Final Accepted Price</span>
                                    <em>
                                        <FaCheck size={10} />
                                        Offer Accepted &amp; Confirmed
                                    </em>
                                </div>
                                <strong>₹43,044</strong>
                            </div>
                        </section>
                    </div>
                </div>

                <div className="bi-done-footer">
                    <button type="button" className="bi-btn-back" onClick={() => router.push('/my-account')}>
                        Back to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className={`bi-wrapper${step > 1 ? ' bi-wrapper--steps' : ''}`}>
            {/* Left stepper */}
            <aside className="bi-stepper">
                <h2>Buyback Inspection</h2>
                <ol>
                    {STEPS.map((item) => (
                        <li
                            key={item.id}
                            className={`bi-step ${step === item.id ? 'active' : ''} ${step > item.id ? 'done' : ''}`}
                            onClick={() => setStep(item.id)}
                        >
                            <span className="bi-step-num">
                                {step > item.id ? <FaCheck size={12} /> : item.id}
                            </span>
                            <div>
                                <h4>{item.title}</h4>
                                <p>{step > item.id ? 'Completed' : item.subtitle}</p>
                            </div>
                        </li>
                    ))}
                </ol>
            </aside>

            {/* Center */}
            <main className={`bi-main${step === 1 ? ' bi-main--flat' : ''}`}>
                <div className="bi-top">
                    <div>
                        <span className="bi-step-label">STEP {step} OF {STEPS.length}</span>
                        <h1>{STEPS[step - 1].title}</h1>
                        <p>{step === 1 ? 'Confirm the device details and verify that it matches the physical device.' : step === 2 ? 'Check the overall condition of the display. Please answer the following 3 questions.' : step === 3 ? 'Check the physical condition of the device body, frame, back glass and external parts.' : step === 4 ? 'Check the battery health and verify if the device has been repaired or opened previously.' : step === 5 ? 'Check if major components have been replaced or are working with original parts.' : 'Review inspection summary, deductions, and confirm final buyback offer.'}</p>
                    </div>
                    {step === 1 ? (
                        <button type="button" className="bi-btn-help">
                            <FiHelpCircle size={15} />
                            Need help?
                        </button>
                    ) : (
                        <div className="bi-progress" aria-label={`Step ${step} of ${STEPS.length}`}>
                            <div className="bi-progress-bars">
                                {STEPS.map((item) => (
                                    <span
                                        key={item.id}
                                        className={item.id === step || step === STEPS.length ? 'active' : ''}
                                    />
                                ))}
                            </div>
                            <span className="bi-progress-text">{step} / {STEPS.length}</span>
                        </div>
                    )}
                </div>

                {renderStepContent()}

                <div className={`bi-footer${step === 6 ? ' bi-footer--final' : ''}`}>
                    <button
                        type="button"
                        className="bi-btn-back"
                        onClick={() => setStep((s) => Math.max(1, s - 1))}
                        disabled={step === 1}
                    >
                        <FiChevronLeft size={16} />
                        Back
                    </button>
                    <button
                        type="button"
                        className="bi-btn-next"
                        onClick={() => {
                            if (step === STEPS.length) {
                                setCompleted(true);
                            } else {
                                setStep((s) => Math.min(STEPS.length, s + 1));
                            }
                        }}
                    >
                        {step === STEPS.length ? 'Accept & Complete Buyback' : 'Next: ' + STEPS[step].title}
                        <FiChevronRight size={16} />
                    </button>
                </div>
            </main>

            {/* Right summary */}
            {step === 1 && (
            <aside className="bi-summary">
                <div className="bi-detected">
                    <span className="bi-detected-icon"><FaCheck size={12} /></span>
                    <div>
                        <h4>Device Detected</h4>
                        <p>Device information has been successfully read.</p>
                    </div>
                </div>

                <div className="bi-summary-card">
                    <div className="bi-summary-head">
                        <h3>Device Summary</h3>
                        <button
                            type="button"
                            className="bi-btn-edit"
                            onClick={() => {
                                const field = document.getElementById('bi-model-select');
                                field?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                field?.focus();
                            }}
                        >
                            <FiEdit2 size={12} />
                            Edit
                        </button>
                    </div>
                    <ul>
                        <li>
                            <span className="bi-sum-icon"><FiSmartphone size={16} /></span>
                            <div><small>Model</small><strong>{details.model}</strong></div>
                        </li>
                        <li>
                            <span className="bi-sum-icon"><FiHardDrive size={16} /></span>
                            <div><small>Storage</small><strong>{details.storage}</strong></div>
                        </li>
                        <li>
                            <span className="bi-sum-icon"><span className="bi-color-dot" /></span>
                            <div><small>Color</small><strong>{details.color}</strong></div>
                        </li>
                        <li>
                            <span className="bi-sum-icon"><FiHash size={16} /></span>
                            <div><small>Serial Number</small><strong>{details.serial}</strong></div>
                        </li>
                        <li>
                            <span className="bi-sum-icon"><FiHash size={16} /></span>
                            <div><small>IMEI</small><strong>{details.imei}</strong></div>
                        </li>
                        <li>
                            <span className="bi-sum-icon"><FiHash size={16} /></span>
                            <div><small>IMEI 2 (eSIM)</small><strong>{details.imei2}</strong></div>
                        </li>
                        <li>
                            <span className="bi-sum-icon"><FiCalendar size={16} /></span>
                            <div><small>Device Age</small><strong>{details.deviceAge}</strong></div>
                        </li>
                    </ul>
                </div>
            </aside>
            )}
        </div>
    );
};

export default BuybackInspection;
