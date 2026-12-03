import { useRef, useState } from "react"
import { Play } from "lucide-react"

const POSTER_SRC = "/kraken-campaign-poster.jpg?v=20261204"
const MP4_SRC = "/kraken-campaign.mp4?v=20261204"
const WEBM_SRC = "/kraken-campaign.webm?v=20261204"

type KrakenVideoPlayerProps = {
  /** Extra classes for the outer frame (border, shadow, sizing). */
  className?: string
  /** Maximum width in CSS units. The player also never grows taller than 80vh. */
  maxWidth?: string
}

/**
 * 9:16 click-to-play player for the Kraken campaign film.
 * No autoplay, nothing is downloaded until the visitor presses play.
 */
const KrakenVideoPlayer = ({ className = "", maxWidth = "100%" }: KrakenVideoPlayerProps) => {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)

  const play = () => {
    const video = videoRef.current
    if (!video) return
    setPlaying(true)
    void video.play().catch(() => {
      // Native controls stay available if this gesture cannot start playback.
    })
  }

  return (
    <div
      className={`relative mx-auto w-full overflow-hidden bg-[#211044] ${className}`}
      style={{ maxWidth: `min(${maxWidth}, calc(80vh * 9 / 16))` }}
    >
      <video
        ref={videoRef}
        className="aspect-[9/16] w-full bg-[#211044] object-contain"
        poster={POSTER_SRC}
        preload="none"
        playsInline
        controls
        aria-label="Kraken campaign film, 39 seconds"
        onPlay={() => setPlaying(true)}
        onEnded={() => setPlaying(false)}
      >
        <source src={MP4_SRC} type="video/mp4" />
        <source src={WEBM_SRC} type="video/webm" />
      </video>
      {!playing && (
        <button
          type="button"
          onClick={play}
          className="group absolute inset-0 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-accent"
          aria-label="Play the Kraken campaign film, 39 seconds"
        >
          <span className="absolute inset-0 bg-foreground/0 transition group-hover:bg-foreground/10" />
          <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-foreground bg-accent text-foreground shadow-elegant transition group-hover:scale-105 sm:h-20 sm:w-20">
            <Play className="ml-1 h-7 w-7 fill-current sm:h-8 sm:w-8" aria-hidden="true" />
          </span>
        </button>
      )}
    </div>
  )
}

export default KrakenVideoPlayer
