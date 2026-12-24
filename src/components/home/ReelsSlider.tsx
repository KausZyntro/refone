"use client";

import React, { useRef, useState, useCallback, useEffect } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, FreeMode } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "@/styles/ReelsSection.css";
import { InstagramReel, formatCount } from "@/services/instagramService";
import {
  FaPlay,
  FaPause,
  FaVolumeMute,
  FaVolumeUp,
  FaInstagram,
} from "react-icons/fa";
import { HiOutlineExternalLink } from "react-icons/hi";

interface ReelsSliderProps {
  reels: InstagramReel[];
}

interface ReelCardProps {
  reel: InstagramReel;
}

const ReelCard: React.FC<ReelCardProps> = ({ reel }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true); // Always muted by default
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  // The video source is attached only after the user asks to play it, so the
  // 2-5 MB MP4s are never fetched during the initial page load.
  const [src, setSrc] = useState<string | undefined>(undefined);
  const playOnLoadRef = useRef(false);

  const playVideo = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    setIsLoading(true);

    // Pause all other videos on the page
    document.querySelectorAll("video").forEach((v) => {
      if (v !== video && !v.paused) {
        v.pause();
      }
    });

    video.muted = false; // Unmute when user explicitly plays
    setIsMuted(false);

    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          setIsLoading(false);
          setIsPlaying(true);
        })
        .catch((err) => {
          console.warn("Video play failed:", err);
          // Fallback: If iOS blocks unmuted autoplay/play without proper gesture, try muted
          video.muted = true;
          setIsMuted(true);
          video.play()
            .then(() => {
              setIsLoading(false);
              setIsPlaying(true);
            })
            .catch((e) => {
              console.error("Muted play also failed", e);
              setIsLoading(false);
              setIsPlaying(false);
              setHasError(true);
            });
        });
    } else {
      setIsLoading(false);
      setIsPlaying(true);
    }
  }, []);

  const handlePlayPause = useCallback((e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const video = videoRef.current;
    if (!video) return;

    if (!src) {
      playOnLoadRef.current = true;
      setIsLoading(true);
      setSrc(`${reel.media_url}#t=0.001`);
      return;
    }

    if (!video.paused) {
      video.pause();
      setIsPlaying(false);
    } else {
      playVideo();
    }
  }, [src, reel.media_url, playVideo]);

  // Start playback as soon as the lazily attached source can play.
  useEffect(() => {
    if (!src || !playOnLoadRef.current) return;
    const video = videoRef.current;
    if (!video) return;

    playOnLoadRef.current = false;
    const onReady = () => playVideo();

    if (video.readyState >= 2) {
      onReady();
    } else {
      video.addEventListener("loadeddata", onReady, { once: true });
    }

    return () => video.removeEventListener("loadeddata", onReady);
  }, [src, playVideo]);

  const handleMuteToggle = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setIsMuted(video.muted);
  }, []);

  const handleVideoEnd = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const handleError = useCallback(() => {
    setHasError(true);
    setIsLoading(false);
    setIsPlaying(false);
  }, []);

  const viewCount = reel.play_count ?? reel.like_count ?? 0;
  return (
    <div className="reel-card" onClick={handlePlayPause}>
      {/* Video */}
      <video
        ref={videoRef}
        className="reel-video"
        src={src}
        poster={reel.poster_url || reel.thumbnail_url || undefined}
        preload="none"
        playsInline
        muted
        loop={false}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={handleVideoEnd}
        onClick={(e) => e.preventDefault()} // Let parent div handle click
        onError={() => {console.log("Video error:", reel.media_url);}}
      />

      {/* Gradient overlay */}
      <div className="reel-overlay" />

      {/* Top: Instagram badge */}
      {/* <div className="reel-top">
        <span className="reel-insta-badge">
          <FaInstagram />
        </span>
      </div> */}

      {/* Center: Play / Pause / Loading */}
      <div className="reel-center-controls">
        {isLoading ? (
          <div className="reel-spinner" />
        ) : hasError ? (
          <a
            href={reel.permalink}
            target="_blank"
            rel="noopener noreferrer"
            className="reel-external-link"
            onClick={(e) => e.stopPropagation()}
            aria-label="View on Instagram"
          >
            <HiOutlineExternalLink />
          </a>
        ) : isPlaying ? (
          <div className="reel-play-btn reel-play-btn--hover">
            <FaPause />
          </div>
        ) : (
          <div className="reel-play-btn reel-play-btn--visible">
            <FaPlay />
          </div>
        )}
      </div>

      {/* Bottom: Title + views + mute */}
      <div className="reel-bottom">
        <div className="reel-meta">
          <p className="reel-title">{reel.title}</p>
          <span className="reel-views">
            <FaPlay className="reel-views-icon" />
            {formatCount(viewCount)} views
          </span>
        </div>
        {isPlaying && (
          <button
            className="reel-mute-btn"
            onClick={handleMuteToggle}
            aria-label={isMuted ? "Unmute" : "Mute"}
          >
            {isMuted ? <FaVolumeMute /> : <FaVolumeUp />}
          </button>
        )}
      </div>
    </div>
  );
};

const ReelsSlider: React.FC<ReelsSliderProps> = ({ reels }) => {
  // The desktop grid and the mobile Swiper used to mount the same reel list at
  // the same time. Both are kept for the first render (so SSR matches CSS and
  // there is no layout shift), then the non-matching one is unmounted.
  // Video sources are only attached on click, so this costs no media requests.
  const [device, setDevice] = useState<"both" | "desktop" | "mobile">("both");

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1023px)");
    const update = () => setDevice(mq.matches ? "mobile" : "desktop");
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return (
    <section className="reels-section">
      <div className="container">
        {/* Section Header */}
        <div className="reels-header">
          <div className="reels-header-left">
            <span className="reels-header-icon">
              <FaInstagram />
            </span>
            <div>
              <h2 className="reels-title">Trending Reels</h2>
              <p className="reels-subtitle">Watch our latest reels on Instagram</p>
            </div>
          </div>
          <a
            href="https://www.instagram.com/refoneindia/"
            target="_blank"
            rel="noopener noreferrer"
            className="reels-view-all"
            id="reels-view-all-btn"
          >
            View All Reels&nbsp;›
          </a>
        </div>

        {/* Grid (desktop) / Swiper (mobile) */}
        {device !== "mobile" && (
          <div className="reels-grid-desktop">
            {reels.map((reel) => (
              <ReelCard key={reel.id} reel={reel} />
            ))}
          </div>
        )}

        {device !== "desktop" && (
        <div className="reels-slider-mobile">
          <Swiper
            modules={[Navigation, FreeMode]}
            spaceBetween={12}
            slidesPerView={2.15}
            centeredSlides={false}
            freeMode
            grabCursor
            preventClicks={false}
            preventClicksPropagation={false}
            touchStartPreventDefault={false}
            breakpoints={{
              360: { slidesPerView: 2.2, spaceBetween: 12 },
              480: { slidesPerView: 2.5, spaceBetween: 12 },
              640: { slidesPerView: 3.2, spaceBetween: 14 },
              768: { slidesPerView: 3.8, spaceBetween: 14 },
              900: { slidesPerView: 4.5, spaceBetween: 14 },
            }}
          >
            {reels.map((reel) => (
              <SwiperSlide key={reel.id}>
                <ReelCard reel={reel} />
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
        )}
      </div>
    </section>
  );
};

export default ReelsSlider;
