/**
 * Sunlit Monolith direction: light editorial architecture, an ascending HOTEL landmark,
 * pale mineral surfaces, copperline details, and deliberate cinematic scroll motion.
 */
import { ArrowDownRight, ArrowUpRight, ChevronDown, Menu, MoveRight, X } from "lucide-react";
import { FormEvent, useEffect, useRef, useState } from "react";

const assets = {
  heroVideo: "/assets/hero-scrub.mp4",
  heroMask: "/assets/hero-mask.png",
  skyline: "/assets/room-skyline.png",
  garden: "/assets/room-garden.png",
  penthouse: "/assets/room-penthouse.png",
  exterior: "/assets/hotel-exterior-day.jpg",
  dining: "/assets/hotel-dining-light.jpg",
  terrace: "/assets/hotel-terrace-light.jpg",
  mark: "/assets/hotel-window-mark.png",
};

const rooms = [
  {
    image: assets.garden,
    label: "Garden level · 48 m²",
    name: "Garden Suite",
    copy: "A private, planted outlook with warm timber, a rain shower, and morning light across the bed.",
  },
  {
    image: assets.skyline,
    label: "Level 08 · 72 m²",
    name: "Skyline Loft",
    copy: "Double-height space, a mezzanine lounge, and a city horizon framed in glass after dusk.",
  },
  {
    image: assets.penthouse,
    label: "Top floor · 110 m²",
    name: "The Penthouse",
    copy: "A copper bath, private terrace, and a slower way to arrive above the city.",
  },
];

const experiences = [
  ["01", "The rooftop", "A waterline, a long view, and a quietly lit place to let the day go."],
  ["02", "Table at dusk", "A seasonal dining room shaped by the same material discipline as the rest of the hotel."],
  ["03", "Wellness rooms", "Stone, steam, and softened light arranged for recovery rather than performance."],
  ["04", "The library", "A small, all-day salon for reading, working, and an unhurried evening drink."],
];

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function BrandMark({ inverse = false }: { inverse?: boolean }) {
  return (
    <a className={`brand ${inverse ? "brand-inverse" : ""}`} href="#top" aria-label="Maison home">
      <img src={assets.mark} alt="" />
      <span>Maison</span>
    </a>
  );
}

export default function Home() {
  const videoScrollRef = useRef<HTMLElement>(null);
  const postHeroRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const handoffStartedRef = useRef(false);
  const [videoProgress, setVideoProgress] = useState(0);
  const [videoSource, setVideoSource] = useState("");
  const [videoComplete, setVideoComplete] = useState(false);
  const [postHeroActive, setPostHeroActive] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [formStatus, setFormStatus] = useState("");

  useEffect(() => {
    let objectUrl = "";
    const controller = new AbortController();
    const prepareVideo = async () => {
      try {
        const response = await fetch(assets.heroVideo, { signal: controller.signal });
        if (!response.ok) throw new Error("Hero video fetch failed");
        objectUrl = URL.createObjectURL(await response.blob());
        setVideoSource(objectUrl);
      } catch {
        if (!controller.signal.aborted) setVideoSource(assets.heroVideo);
      }
    };
    prepareVideo();
    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, []);

  useEffect(() => {
    let frame = 0;
    let revealTimer: number | undefined;
    let targetProgress = 0;
    let shownProgress = 0;
    let lastTick = 0;
    let loopRunning = false;
    let lastProgressState = -1;
    let seekBusy = false;
    let pendingTime: number | null = null;

    const measureProgress = () => {
      const videoScroll = videoScrollRef.current;
      if (!videoScroll) return;
      const rect = videoScroll.getBoundingClientRect();
      const travel = Math.max(1, videoScroll.offsetHeight - window.innerHeight);
      targetProgress = Math.max(0, Math.min(1, -rect.top / travel));
    };

    const requestSeek = (time: number) => {
      const video = videoRef.current;
      if (!video || video.readyState < 1 || !Number.isFinite(video.duration) || video.duration <= 0) return;
      if (seekBusy) {
        pendingTime = time;
        return;
      }
      if (Math.abs(video.currentTime - time) < 0.012) return;
      seekBusy = true;
      video.currentTime = time;
    };

    const updateVideo = (timestamp: number) => {
      const elapsed = Math.min(100, timestamp - (lastTick || timestamp));
      lastTick = timestamp;
      const smoothing = 1 - Math.pow(1 - 0.22, elapsed / 16.667);
      shownProgress += (targetProgress - shownProgress) * smoothing;
      if (Math.abs(targetProgress - shownProgress) < 0.00045) shownProgress = targetProgress;
      if (Math.abs(shownProgress - lastProgressState) >= 0.003) {
        lastProgressState = shownProgress;
        setVideoProgress(shownProgress);
      }
      const video = videoRef.current;
      if (video && Number.isFinite(video.duration) && video.duration > 0) {
        requestSeek(shownProgress * Math.max(0, video.duration - 0.04));
      }
      if (targetProgress >= 0.985 && shownProgress >= 0.978 && !handoffStartedRef.current) {
        handoffStartedRef.current = true;
        setVideoComplete(true);
        window.requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "auto" }));
        revealTimer = window.setTimeout(() => setPostHeroActive(true), 80);
      }
      if (Math.abs(targetProgress - shownProgress) >= 0.00045 && !handoffStartedRef.current) {
        frame = window.requestAnimationFrame(updateVideo);
      } else {
        loopRunning = false;
        lastTick = 0;
      }
    };
    const ensureLoop = () => {
      if (!loopRunning && !handoffStartedRef.current) {
        loopRunning = true;
        frame = window.requestAnimationFrame(updateVideo);
      }
    };
    const onScroll = () => {
      measureProgress();
      ensureLoop();
    };
    const onSeeked = () => {
      seekBusy = false;
      if (pendingTime !== null) {
        const time = pendingTime;
        pendingTime = null;
        requestSeek(time);
      }
    };
    const onVideoError = () => {
      seekBusy = false;
      pendingTime = null;
    };
    const onCanPlay = () => {
      measureProgress();
      ensureLoop();
    };
    const video = videoRef.current;
    video?.addEventListener("seeked", onSeeked);
    video?.addEventListener("error", onVideoError);
    video?.addEventListener("canplay", onCanPlay);
    measureProgress();
    ensureLoop();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      if (revealTimer) window.clearTimeout(revealTimer);
      video?.removeEventListener("seeked", onSeeked);
      video?.removeEventListener("error", onVideoError);
      video?.removeEventListener("canplay", onCanPlay);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [videoSource]);

  useEffect(() => {
    const targets = Array.from(document.querySelectorAll<HTMLElement>("[data-motion]"));
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      targets.forEach((target) => target.classList.add("motion-visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("motion-visible");
          observer.unobserve(entry.target);
        }
      }),
      { threshold: 0.16, rootMargin: "0px 0px -7% 0px" },
    );
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  const handleForm = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormStatus("Thank you. Your note is ready for the reservation team.");
  };

  const handleNav = (id: string) => {
    setMenuOpen(false);
    scrollToId(id);
  };

  return (
    <main id="top">
      {/* Top Floating Mobile Drawer */}
      <div className={`mobile-menu ${menuOpen ? "mobile-menu-open" : ""}`} aria-hidden={!menuOpen}>
        <button onClick={() => handleNav("top")}>Home <ArrowDownRight size={18} /></button>
        <button onClick={() => handleNav("about")}>Story <ArrowDownRight size={18} /></button>
        <button onClick={() => handleNav("gallery")}>Gallery <ArrowDownRight size={18} /></button>
        <button onClick={() => handleNav("suites")}>Suites <ArrowDownRight size={18} /></button>
        <button onClick={() => handleNav("experience")}>Spaces <ArrowDownRight size={18} /></button>
        <button onClick={() => handleNav("reserve")}>Reserve a stay <ArrowDownRight size={18} /></button>
      </div>

      {/* Fixed Reference Navigation (Top-level stacking context) */}
      <header className={`reference-nav ${postHeroActive ? "reference-nav-visible" : ""}`} aria-label="Hotel navigation">
        <nav className="reference-nav-center">
          <a className="reference-nav-active" href="#top">Home</a>
          <a href="#about">About</a>
          <a href="#gallery">Gallery</a>
          <a href="#suites">Rooms</a>
          <a href="#experience">Experience</a>
        </nav>
        <div className="reference-nav-end">
          <button className="reserve-action" type="button" onClick={() => scrollToId("reserve")}>Reserve a stay</button>
        </div>
      </header>

      {/* Floating Menu Button (Top-level stacking context, always on top) */}
      {videoComplete && (
        <button
          className={`floating-menu ${menuOpen ? "floating-menu-open" : ""}`}
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
        >
          {menuOpen ? <X size={18} strokeWidth={1.75} /> : <Menu size={18} strokeWidth={1.75} />}
        </button>
      )}

      {!videoComplete && (
        <section ref={videoScrollRef} className="video-scroll" aria-label="Cinematic descent toward Maison">
          <div className="video-stage">
            <video ref={videoRef} className="cinematic-video" src={videoSource || undefined} poster={assets.exterior} muted playsInline preload="metadata" aria-hidden="true" />
            <div className="cinematic-wash" />
            <p className={`scroll-prompt ${videoProgress > 0.12 ? "scroll-prompt-fade" : ""}`}><span>Scroll to descend</span><ChevronDown size={15} strokeWidth={1.2} /></p>
            <div className="video-progress" aria-hidden="true"><span style={{ transform: `scaleY(${Math.max(0.04, videoProgress)})` }} /></div>
          </div>
        </section>
      )}

      <section ref={postHeroRef} className={`arrival-hero ${postHeroActive ? "arrival-hero-active" : ""}`} aria-label="Maison hotel introduction">
        <div className="reference-copy reference-copy-left"><span>Dream big.</span><strong>Live simply.</strong></div>
        <div className="reference-copy reference-copy-right">Space to breathe.<br />Room to belong.</div>
        <h1 className="arrival-hotel-word">Hotel</h1>
        <img className="arrival-building-mask" src={assets.heroMask} alt="" aria-hidden="true" />
      </section>

      <section className="about-section" id="about">
        <div className="editorial-grid" data-motion>
          <div className="section-label"><span>01</span> The residence</div>
          <div className="about-statement">
            <p className="eyebrow">A new way to stay</p>
            <h2>Made for the hours<br /><em>between plans.</em></h2>
          </div>
          <div className="about-copy">
            <p>Maison brings the spatial calm of a considered residence to the rhythm of a hotel. The building is open to the weather, the changing light, and the life happening beyond the glass.</p>
            <p>Inside, every room is arranged around a clear view, honest materials, and enough space to settle into your own pace.</p>
            <a href="#experience">Explore the building <ArrowDownRight size={17} strokeWidth={1.5} /></a>
          </div>
        </div>
        <div className="stateline" aria-label="Project placeholders" data-motion>
          <div><strong>Glass</strong><span>Material study</span></div>
          <div><strong>Sky</strong><span>Borrowed view</span></div>
          <div><strong>2026</strong><span>First season</span></div>
          <div><strong>Slow</strong><span>Arrival rhythm</span></div>
        </div>
      </section>

      <section className="gallery-section" id="gallery">
        <div className="gallery-heading" data-motion>
          <p className="eyebrow">A study in light</p>
          <h2>Rooms that<br />hold a view.</h2>
        </div>
        <div className="gallery-grid">
          <figure className="gallery-card gallery-card-tall" data-motion>
            <img src={assets.garden} alt="Garden Suite facing a lush private landscape" loading="lazy" />
            <figcaption><span>01</span> Garden threshold</figcaption>
          </figure>
          <figure className="gallery-card gallery-card-wide" data-motion>
            <img src={assets.exterior} alt="Sunlit exterior of Maison hotel" loading="lazy" />
            <figcaption><span>02</span> The facade in daylight</figcaption>
          </figure>
          <figure className="gallery-card gallery-card-small" data-motion>
            <img src={assets.dining} alt="Refined dining room within the hotel" loading="lazy" />
            <figcaption><span>03</span> Table at dusk</figcaption>
          </figure>
          <figure className="gallery-card gallery-card-medium" data-motion>
            <img src={assets.terrace} alt="Open air hotel terrace with views" loading="lazy" />
            <figcaption><span>04</span> Rooftop horizon</figcaption>
          </figure>
        </div>
      </section>

      <section className="suites-section" id="suites">
        <div className="suites-head" data-motion>
          <div><p className="eyebrow">Rooms and suites</p><h2>Choose your<br /><em>altitude.</em></h2></div>
          <p>Three distinct ways to meet the same architectural horizon. Each one has a different relationship to the city, the garden, and the first light of the day.</p>
        </div>
        <div className="suite-list">
          {rooms.map((room, index) => <article className="suite-card" data-motion key={room.name}>
            <div className="suite-number">0{index + 1}</div>
            <div className="suite-image"><img src={room.image} alt={room.name} loading="lazy" /></div>
            <div className="suite-info"><span>{room.label}</span><h3>{room.name}</h3><p>{room.copy}</p><button onClick={() => scrollToId("reserve")}>Request this suite <ArrowUpRight size={16} strokeWidth={1.5} /></button></div>
          </article>)}
        </div>
      </section>

      <section className="experience-section" id="experience">
        <div className="experience-intro" data-motion><p className="eyebrow">After check-in</p><h2>The building<br />keeps opening.</h2></div>
        <div className="experience-list">{experiences.map(([number, title, text]) => <article className="experience-row" data-motion key={number}><span>{number}</span><h3>{title}</h3><p>{text}</p><ArrowUpRight size={19} strokeWidth={1.3} /></article>)}</div>
      </section>

      <section className="blueprint-section">
        <div className="blueprint-copy" data-motion><p className="eyebrow">Spatial index</p><h2>Precise by<br /><em>design.</em></h2><p className="blueprint-note">An architectural stay assembled around true materials, long sightlines, and a different tempo for every hour of the day.</p></div>
        <dl className="blueprint-list" data-motion><div><dt>Architecture</dt><dd>Contemporary luxury</dd></div><div><dt>Setting</dt><dd>Between city and horizon</dd></div><div><dt>Suites</dt><dd>Private release</dd></div><div><dt>First season</dt><dd>2026</dd></div><div><dt>Service</dt><dd>By considered request</dd></div></dl>
      </section>

      <section className="reserve-section" id="reserve">
        <div className="reserve-backdrop"><img src={assets.penthouse} alt="" aria-hidden="true" /></div>
        <div className="reserve-inner" data-motion><div><p className="eyebrow">Private booking office</p><h2>Plan your<br /><em>arrival.</em></h2><p>Tell us your preferred dates and room. A reservation note will be prepared for the Maison team.</p></div><form onSubmit={handleForm}><label>Arrival<input required type="date" /></label><label>Departure<input required type="date" /></label><label>Guests<select defaultValue="2"><option value="1">1 guest</option><option value="2">2 guests</option><option value="3">3 guests</option><option value="4">4 guests</option></select></label><label>Your email<input required type="email" placeholder="name@example.com" /></label><button type="submit">Prepare my enquiry <ArrowUpRight size={18} strokeWidth={1.4} /></button>{formStatus && <p className="form-status" role="status">{formStatus}</p>}</form></div>
      </section>

      <footer className="site-footer">
        <div className="footer-intro"><BrandMark /><p>Architecture, light, and a slower way to arrive.</p></div>
        <div className="footer-links"><span>Explore</span><a href="#about">The residence</a><a href="#gallery">Gallery</a><a href="#suites">Rooms and suites</a><a href="#experience">Spaces</a></div>
        <div className="footer-links"><span>Stay in touch</span><a href="#reserve">Private reservations</a><a href="#reserve">Plan an arrival</a><a href="#top">Back to top</a></div>
        <div className="footer-bottom"><span>© 2026 Maison</span><span>Designed around the horizon</span><span>All rights reserved</span></div>
      </footer>
    </main>
  );
}
