import { useEffect, useRef } from "react";

export function WhatsAppHelp({
  phone,
  label,
}: {
  phone: string;
  label: string;
}) {
  const link = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const button = link.current!;
    const main = document.querySelector("main")!;
    let frame = 0;

    // Find the lowest free space on the logical end edge, including above
    // the purchase bar when its contents wrap on narrow screens.
    function place() {
      frame = 0;
      const { left, right, height } = button.getBoundingClientRect();
      if (!height) return;
      const base = innerHeight - parseFloat(getComputedStyle(button).bottom);
      let bottom = base;
      const obstacles = document.querySelectorAll(
        "main :is(button, input, textarea, label, h1, h2, h3, p, bdi, [data-slot=badge], [data-purchase]), main a:not(:has(img)), footer a",
      );
      const boxes = Array.from(obstacles, (el) => {
        // Headings and labels can span the row even when their text is short.
        if (el.matches("h1, h2, label")) {
          const text = document.createRange();
          text.selectNodeContents(el);
          return text.getBoundingClientRect();
        }
        return el.getBoundingClientRect();
      })
        .filter(
          (r) => r.width && r.left < right && r.right > left && r.top < base,
        )
        .sort((a, b) => b.bottom - a.bottom);
      for (const box of boxes) {
        if (box.bottom + 8 <= bottom - height) break;
        if (box.top < bottom) bottom = box.top - 8;
      }
      button.style.translate = `0 ${bottom - base}px`;
      button.style.visibility = bottom - height < 96 ? "hidden" : "visible";
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(place);
    }
    const resize = new ResizeObserver(schedule);
    resize.observe(main);
    resize.observe(button);
    const purchase = main.querySelector("[data-purchase]");
    if (purchase) resize.observe(purchase, { box: "border-box" });
    document.addEventListener("scroll", schedule, true);
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      document.removeEventListener("scroll", schedule, true);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <a
      ref={link}
      href={"https://wa.me/" + phone}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className="whatsapp-help invisible fixed end-4 z-10 grid size-12 place-items-center rounded-full shadow-md ring-2 ring-background md:end-6 md:size-14"
    />
  );
}
