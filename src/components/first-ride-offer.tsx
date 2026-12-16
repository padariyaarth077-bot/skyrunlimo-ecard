import { Crown, ScanLine, Ticket, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import logo from "@/assets/skyrun-limo-logo.png.asset.json";
import { firstRideBookingUrl, firstRideOffer, liveFirstRideOffer } from "@/lib/business";
import { playConfetti } from "@/lib/first-ride-celebration";
import "@/first-ride-offer.css";

const rides = [1, 2, 3, 4, 5, 6] as const;
const reducedMotionPreference = "(prefers-reduced-motion: reduce)";

export function FirstRideOffer({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const card = useRef<HTMLElement>(null);
  const emoji = useRef<HTMLSpanElement>(null);
  const ticket = useRef<HTMLDivElement>(null);
  const celebration = useRef<HTMLCanvasElement>(null);
  const stop = useRef<() => void>(undefined);
  const [copyStatus, setCopyStatus] = useState("");

  const playCelebration = useCallback(() => {
    const modal = dialog.current;
    if (!modal?.open || window.matchMedia(reducedMotionPreference).matches) return;
    if (!card.current || !emoji.current || !ticket.current || !celebration.current) return;

    modal.classList.add("playing");
    const easing = "cubic-bezier(.18,.75,.25,1)";
    const animations = [
      card.current.animate(
        [
          { opacity: 0, transform: "translateY(18px) scale(.98)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 535, easing, fill: "backwards" },
      ),
      emoji.current.animate(
        [
          { opacity: 0, transform: "scale(.56) rotate(-22deg)" },
          { opacity: 1, transform: "scale(1.15) rotate(7deg)", offset: 0.62 },
          { opacity: 1, transform: "none" },
        ],
        { delay: 120, duration: 540, easing: "ease-out", fill: "backwards" },
      ),
      ticket.current.animate(
        [
          { opacity: 0, transform: "translateY(12px) scale(.98)" },
          { opacity: 1, transform: "none" },
        ],
        { delay: 330, duration: 460, easing, fill: "backwards" },
      ),
    ];
    const stopConfetti = playConfetti(celebration.current);
    stop.current = () => {
      modal.classList.remove("playing");
      for (const animation of animations) animation.cancel();
      stopConfetti?.();
    };
  }, []);

  useEffect(() => {
    const preference = window.matchMedia(reducedMotionPreference);
    const handleMotionChange = () => {
      if (preference.matches) stop.current?.();
    };
    preference.addEventListener("change", handleMotionChange);
    const reveal = window.setTimeout(
      () => {
        dialog.current?.showModal();
        title.current?.focus({ preventScroll: true });
        playCelebration();
      },
      preference.matches ? 0 : 650,
    );
    return () => {
      window.clearTimeout(reveal);
      preference.removeEventListener("change", handleMotionChange);
      stop.current?.();
    };
  }, [playCelebration]);

  async function copyCoupon() {
    try {
      await navigator.clipboard.writeText(firstRideOffer.coupon);
      setCopyStatus("Copied");
    } catch {
      setCopyStatus("Select the code to copy it");
    }
  }

  return (
    <dialog
      ref={dialog}
      className="first-ride-dialog"
      aria-labelledby="first-ride-title"
      onClose={() => {
        stop.current?.();
        onClose();
      }}
    >
      <canvas ref={celebration} className="celebration" aria-hidden="true" />
      <div className="offer-stack">
        <section className="offer" ref={card}>
          <header className="offer-header">
            <img
              className="offer-logo"
              src={logo.url}
              alt="SkyRun Limo official logo"
              width={120}
              height={120}
            />
            <button
              type="button"
              className="close"
              aria-label="Close offer"
              onClick={() => dialog.current?.close()}
            >
              <X className="icon" aria-hidden="true" />
            </button>
            <p className="eyebrow">
              <ScanLine className="icon" aria-hidden="true" />
              New customer QR offer
            </p>
            <h2 ref={title} id="first-ride-title" tabIndex={-1}>
              Congratulations!
              <span ref={emoji} className="title-emoji" aria-hidden="true">
                🎉
              </span>
            </h2>
          </header>
          <div className="offer-content">
            <div ref={ticket} className="reward">
              <strong className="amount">
                {firstRideOffer.discountPercent}% <span>off</span>
              </strong>
              <span className="ride">
                <Ticket className="icon" aria-hidden="true" />
                Your first ride
              </span>
            </div>
            <div className="coupon-pass">
              <div>
                <span className="coupon-pass-label">
                  {liveFirstRideOffer ? "First-ride coupon" : "Sample first-ride coupon"}
                </span>
                <code>{firstRideOffer.coupon}</code>
              </div>
              <button type="button" onClick={copyCoupon}>
                {copyStatus === "Copied" ? "Copied" : "Copy code"}
              </button>
              <span className="sr-only" role="status">
                {copyStatus}
              </span>
            </div>
            {liveFirstRideOffer ? (
              <div className="membership">
                <p className="membership-note">
                  For eligible new SkyRun customers. One offer per customer. SkyRun confirms
                  eligibility, availability and the final fare before booking.
                </p>
              </div>
            ) : (
              <section className="membership" aria-labelledby="first-ride-membership">
                <header className="membership-header">
                  <span className="membership-icon">
                    <Crown className="icon" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 id="first-ride-membership">SkyRun Limo Membership</h3>
                    <p className="membership-note">Your membership starts after your first ride.</p>
                  </div>
                </header>
                <ol className="milestones" aria-label="Ride rewards progress" role="list">
                  {rides.map((ride) => (
                    <li
                      key={ride}
                      className={ride === 1 ? "current" : ride === 6 ? "finish" : undefined}
                      aria-current={ride === 1 ? "step" : undefined}
                    >
                      <span className="milestone-node" aria-hidden="true">
                        {ride}
                      </span>
                      <span className="milestone-label">Ride {ride}</span>
                    </li>
                  ))}
                </ol>
                <p className="free-ride">
                  <span className="emoji" aria-hidden="true">
                    🏆
                  </span>{" "}
                  Complete 5 rides. <strong>Your 6th ride is free.</strong>
                </p>
              </section>
            )}
            <div className="actions">
              <a className="primary" href={firstRideBookingUrl()}>
                <Ticket className="icon" aria-hidden="true" />
                Claim offer
              </a>
            </div>
          </div>
        </section>
        {!liveFirstRideOffer && <p className="demo-note">Local preview · Sample offer</p>}
      </div>
    </dialog>
  );
}
