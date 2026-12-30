"use client";

import Image from "next/image";
import { Play } from "lucide-react";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";

const reels = [
  {
    slug: "new-year-2027",
    title: "New Year 2027 Reel",
    campaign: "Seasonal campaign",
    duration: "0:59",
    description:
      "A Hindi New Year campaign that uses a showroom reveal, festive visuals and a closing call to visit or enquire.",
  },
  {
    slug: "showroom-reveal",
    title: "Showroom Reveal Reel",
    campaign: "Launch campaign",
    duration: "0:32",
    description:
      "A red-curtain reveal introduces the showroom, then highlights Honda bikes, genuine parts and the grand opening.",
  },
] as const;

function ReelPlayer({ reel }: { reel: (typeof reels)[number] }) {
  const [started, setStarted] = useState(false);
  const player = useRef<HTMLVideoElement>(null);

  if (!started) {
    return (
      <button
        type="button"
        className="reel-poster"
        aria-label={`Play ${reel.title}`}
        onClick={() => {
          flushSync(() => setStarted(true));
          player.current?.focus({ preventScroll: true });
          void player.current?.play().catch(() => {});
        }}
      >
        <Image
          src={`/reels/${reel.slug}.webp`}
          width={450}
          height={800}
          unoptimized
          alt=""
        />
        <span>
          <Play size={20} aria-hidden="true" /> Play
        </span>
      </button>
    );
  }

  return (
    <video
      ref={player}
      aria-labelledby={reel.slug + "-title"}
      aria-describedby={reel.slug + "-description"}
      controls
      playsInline
      preload="none"
      poster={`/reels/${reel.slug}.webp`}
      width={720}
      height={1280}
    >
      <source src={`/reels/${reel.slug}.mp4`} type="video/mp4" />
    </video>
  );
}

export function MarketingReels() {
  return (
    <section
      className="wrap section workflow-section"
      id="marketing-reels"
      aria-labelledby="reels-title"
    >
      <div className="workflow-heading">
        <h2 id="reels-title">
          Watch our <em>campaign reels</em>
        </h2>
        <p>
          Two examples for Shukla Honda, one for New Year and one for a showroom
          launch.
        </p>
      </div>
      <div
        className="marketing-reels"
        onPlayCapture={(event) => {
          for (const player of event.currentTarget.querySelectorAll("video")) {
            if (player !== event.target) player.pause();
          }
        }}
      >
        {reels.map((reel) => (
          <figure className="marketing-reel" key={reel.slug}>
            <ReelPlayer reel={reel} />
            <figcaption>
              <h3 id={reel.slug + "-title"}>{reel.title}</h3>
              <p className="reel-details">
                {reel.campaign} · {reel.duration}
              </p>
              <p id={reel.slug + "-description"}>{reel.description}</p>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
