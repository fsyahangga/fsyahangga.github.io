// main.js — fsyahangga portfolio
// Vanilla JS. GSAP + ScrollTrigger (loaded from CDN with `defer`) drive scroll
// storytelling; everything degrades to a static, fully readable page without them.

(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const isDesktop = () => window.innerWidth > 960;
  const isMobile = () => window.innerWidth <= 680;
  const hasGsap = () => typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";

  /* ---------------- Motion system: tokens + reusable helpers ---------------- */
  // One source of truth for timing and easing (mirrored by --t-* tokens in style.css).
  const MOTION = {
    pageEntrance: 0.6,   // 500–700ms
    cardHover: 0.25,     // 200–300ms
    sectionReveal: 0.7,  // 500–800ms
    floating: 5.5,       // 4–7s cycle
    stagger: 0.08,
    ease: { standard: "power2.out", smooth: "power3.out", inOut: "power3.inOut", linear: "none" }
  };
  const motion = {
    fadeUp(targets, o = {}) {
      return gsap.from(targets, { y: o.y ?? 18, autoAlpha: 0, duration: o.duration ?? MOTION.sectionReveal, ease: MOTION.ease.smooth, stagger: o.stagger ?? 0, delay: o.delay ?? 0, scrollTrigger: o.trigger ? { trigger: o.trigger, start: o.start ?? "top 85%", once: true } : undefined });
    },
    stagger(targets, o = {}) {
      return motion.fadeUp(targets, { ...o, stagger: o.stagger ?? MOTION.stagger });
    },
    imageReveal(el, o = {}) {
      return gsap.fromTo(el, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: o.duration ?? MOTION.sectionReveal + 0.2, ease: MOTION.ease.inOut, clearProps: "clipPath" });
    },
    drawLine(el, prop, trigger, o = {}) {
      return gsap.fromTo(el, { [prop]: 0 }, { [prop]: 1, ease: MOTION.ease.linear, scrollTrigger: { trigger, start: o.start ?? "top 75%", end: o.end ?? "bottom 65%", scrub: 0.5 } });
    },
    parallax(el, dist, o = {}) {
      return gsap.fromTo(el, { y: dist }, { y: -dist, ease: MOTION.ease.linear, scrollTrigger: { trigger: o.trigger ?? el, start: "top bottom", end: "bottom top", scrub: o.scrub ?? 0.6 } });
    }
  };

  document.addEventListener("DOMContentLoaded", () => {
    initFooterYear();
    initHeader();
    initMobileNav();
    initScrollSpy();
    initScrollProgress();
    initLazyBackgrounds();
    initReveal();
    initHeroStage();
    initIntro();
    initSectionTransitions();
    initSpotlight();
    initClickRipple();
    initCopyEmail();
    initBrand();
    initProjectMotion();
    initParallax();
    initBgParallax();
    initArchitecture();
    initWorkflow();
    initPlatforms();
    initTimeline();
    initOffscreenPause();
    initHeroParallax();
    initAmbientParticles();
    initMagnetic();
    initSectionSpotlight();
    initProjects();
    initInquiry();
    initTracking();
    initClientMarquee();
    initAdSlot();
  });

  /* ---------------- Basics ---------------- */
  function initFooterYear() {
    const el = document.getElementById("footerYear");
    if (el) el.textContent = String(new Date().getFullYear());
  }

  function initHeader() {
    const header = document.getElementById("siteHeader");
    if (!header) return;
    const update = () => header.classList.toggle("is-scrolled", window.scrollY > 12);
    window.addEventListener("scroll", update, { passive: true });
    update();
  }

  function initMobileNav() {
    const btn = document.getElementById("navToggle");
    const menu = document.getElementById("navMenu");
    const header = document.getElementById("siteHeader");
    if (!btn || !menu) return;

    const setOpen = (open) => {
      btn.setAttribute("aria-expanded", String(open));
      btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      menu.classList.toggle("is-open", open);
      header.classList.toggle("menu-open", open);
    };
    btn.addEventListener("click", () => setOpen(btn.getAttribute("aria-expanded") !== "true"));
    menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setOpen(false)));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && menu.classList.contains("is-open")) { setOpen(false); btn.focus(); }
    });
    document.addEventListener("click", (e) => {
      if (menu.classList.contains("is-open") && !menu.contains(e.target) && !btn.contains(e.target)) setOpen(false);
    });
    window.addEventListener("resize", () => { if (window.innerWidth > 1100) setOpen(false); });
  }

  function initScrollSpy() {
    const links = [...document.querySelectorAll(".nav-links a")];
    const map = new Map(links.map((a) => [a.getAttribute("href").slice(1), a]));
    const sections = [...map.keys()].map((id) => document.getElementById(id)).filter(Boolean);
    if (!sections.length) return;

    let current = null;
    const setActive = (id) => {
      if (id === current) return;
      current = id;
      links.forEach((a) => {
        const on = a.getAttribute("href") === "#" + id;
        a.classList.toggle("is-active", on);
        if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
      });
    };
    const update = () => {
      const probe = window.innerHeight * 0.35;
      let id = sections[0].id;
      for (const s of sections) if (s.getBoundingClientRect().top <= probe) id = s.id;
      // the last section may never reach the probe line on tall screens
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) id = sections[sections.length - 1].id;
      setActive(id);
    };
    let ticking = false;
    window.addEventListener("scroll", () => {
      if (!ticking) { ticking = true; requestAnimationFrame(() => { update(); ticking = false; }); }
    }, { passive: true });
    update();
  }

  function initScrollProgress() {
    const bar = document.getElementById("scrollProgressBar");
    const toTop = document.getElementById("toTop");
    if (!bar) return;
    let ticking = false;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
      bar.style.transform = `scaleX(${ratio})`;
      if (toTop) {
        toTop.style.setProperty("--p", ratio.toFixed(3));
        toTop.classList.toggle("is-visible", window.scrollY > window.innerHeight * 0.6);
      }
      ticking = false;
    };
    if (toTop) {
      toTop.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
        // move keyboard focus back to the start of the page too
        const brand = document.querySelector(".site-header .brand");
        if (brand) brand.focus({ preventScroll: true });
        if (window.dataLayer) window.dataLayer.push({ event: "back_to_top" });
      });
    }
    window.addEventListener("scroll", () => {
      if (!ticking) { requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
    update();
  }

  // Section background images below the fold are attached shortly before they scroll into view.
  function initLazyBackgrounds() {
    const bgs = document.querySelectorAll(".sec-bg:not(.sec-bg--01)");
    if (!("IntersectionObserver" in window)) { bgs.forEach((b) => b.classList.add("is-loaded")); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("is-loaded"); io.unobserve(en.target); }
      });
    }, { rootMargin: "600px 0px" });
    bgs.forEach((b) => io.observe(b));
  }

  function initReveal() {
    const els = document.querySelectorAll(".reveal");
    if (reduceMotion || !("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("is-in")); return; }
    if (hasGsap()) {
      // cards rise in with a slight 3D tilt, staggered per batch
      gsap.registerPlugin(ScrollTrigger);
      ScrollTrigger.batch(els, {
        start: "top 90%", once: true,
        onEnter: (batch) => gsap.fromTo(batch,
          { autoAlpha: 0, y: 46, rotateX: -12, transformPerspective: 900, transformOrigin: "50% 100%", transition: "none" },
          {
            autoAlpha: 1, y: 0, rotateX: 0, duration: MOTION.sectionReveal, stagger: MOTION.stagger, ease: MOTION.ease.smooth,
            onComplete() {
              this.targets().forEach((t) => { t.classList.add("is-in"); gsap.set(t, { clearProps: "transform,opacity,visibility,transition" }); });
            }
          })
      });
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const el = en.target;
        // small stagger for siblings revealed together
        const idx = [...el.parentElement.children].indexOf(el) % 5;
        el.style.transitionDelay = `${idx * 60}ms`;
        el.classList.add("is-in");
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    els.forEach((e) => io.observe(e));
  }

  /* ---------------- Hero: 3D ERP dashboard scene ---------------- */
  function initHeroStage() {
    const visual = document.getElementById("heroVisual");
    const scene = document.getElementById("heroScene");
    const svg = document.getElementById("sceneLines");
    const tip = document.getElementById("sceneTip");
    const frame = scene && scene.querySelector(".monitor-frame");
    if (!visual || !scene || !svg || !frame) return;

    const NS = "http://www.w3.org/2000/svg";
    const tiles = [...scene.querySelectorAll(".tile")];
    let lines = [];

    // Right-angle connector with a rounded corner.
    const orth = (P, A, horizontalFirst) => {
      const sx = Math.sign(A.x - P.x) || 1, sy = Math.sign(A.y - P.y) || 1;
      const r = Math.min(16, Math.abs(A.x - P.x) / 2, Math.abs(A.y - P.y) / 2);
      return horizontalFirst
        ? `M${P.x} ${P.y} H${A.x - r * sx} Q${A.x} ${P.y} ${A.x} ${P.y + r * sy} V${A.y}`
        : `M${P.x} ${P.y} V${A.y - r * sy} Q${P.x} ${A.y} ${P.x + r * sx} ${A.y} H${A.x}`;
    };

    const draw = (animate) => {
      svg.textContent = "";
      const W = scene.offsetWidth, H = scene.offsetHeight;
      if (!W) return;
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      const sr = scene.getBoundingClientRect();
      const kx = W / sr.width, ky = H / sr.height;
      const local = (x, y) => ({ x: (x - sr.left) * kx, y: (y - sr.top) * ky });
      const fr = frame.getBoundingClientRect();
      const f = { l: local(fr.left, fr.top), r: local(fr.right, fr.bottom) };

      lines = tiles.map((t, i) => {
        const tr = t.getBoundingClientRect();
        const P = local(tr.left + tr.width / 2, tr.top + tr.height / 2);
        const at = parseFloat(t.dataset.at || "0.5");
        const side = t.dataset.anchor;
        let A;
        if (side === "top") A = { x: f.l.x + (f.r.x - f.l.x) * at, y: f.l.y + 6 };
        else if (side === "right") A = { x: f.r.x - 6, y: f.l.y + (f.r.y - f.l.y) * at };
        else A = { x: f.l.x + 6, y: f.l.y + (f.r.y - f.l.y) * at };

        const p = document.createElementNS(NS, "path");
        p.setAttribute("d", orth(P, A, side === "top"));
        p.setAttribute("class", "ln");
        p.id = "ln-" + i;
        svg.appendChild(p);

        const ring = document.createElementNS(NS, "circle");
        ring.setAttribute("cx", A.x); ring.setAttribute("cy", A.y); ring.setAttribute("r", 7);
        ring.setAttribute("class", "node-ring");
        const dot = document.createElementNS(NS, "circle");
        dot.setAttribute("cx", A.x); dot.setAttribute("cy", A.y); dot.setAttribute("r", 3.2);
        dot.setAttribute("class", "node");
        svg.append(ring, dot);
        if (!reduceMotion) {
          // integration pulse radiating from where each module plugs into the dashboard
          [["r", "6;16"], ["opacity", "0.9;0"]].forEach(([attr, values]) => {
            const a = document.createElementNS(NS, "animate");
            a.setAttribute("attributeName", attr);
            a.setAttribute("values", values);
            a.setAttribute("dur", "2.6s");
            a.setAttribute("begin", `${1.2 + i * 0.65}s`);
            a.setAttribute("repeatCount", "indefinite");
            ring.appendChild(a);
          });
        }

        const len = p.getTotalLength();
        p.style.strokeDasharray = String(len);
        if (animate && !reduceMotion) {
          p.style.strokeDashoffset = String(len);
          p.style.transition = `stroke-dashoffset 1.3s cubic-bezier(.22,.61,.36,1) ${0.4 + i * 0.18}s`;
          requestAnimationFrame(() => requestAnimationFrame(() => (p.style.strokeDashoffset = "0")));
        }

        // a small data packet travelling toward the dashboard
        if (!reduceMotion) {
          const c = document.createElementNS(NS, "circle");
          c.setAttribute("r", "2.8");
          c.setAttribute("class", "pt");
          const anim = document.createElementNS(NS, "animateMotion");
          anim.setAttribute("dur", `${2.8 + i * 0.5}s`);
          anim.setAttribute("begin", `${1.8 + i * 0.6}s`);
          anim.setAttribute("repeatCount", "indefinite");
          const mp = document.createElementNS(NS, "mpath");
          mp.setAttribute("href", "#ln-" + i);
          anim.appendChild(mp);
          c.appendChild(anim);
          svg.appendChild(c);
        }
        return p;
      });
    };

    // measure with the scene at rest so connectors line up with the monitor
    const measure = (animate) => {
      const prev = scene.style.transform;
      const popped = [...scene.querySelectorAll(".monitor, .tile")].map((el) => [el, el.style.getPropertyValue("--pop")]);
      scene.style.transform = "none";
      popped.forEach(([el]) => el.style.setProperty("--pop", "1"));
      draw(animate);
      popped.forEach(([el, v]) => (v ? el.style.setProperty("--pop", v) : el.style.removeProperty("--pop")));
      scene.style.transform = prev;
    };
    measure(true);
    let rT;
    window.addEventListener("resize", () => { clearTimeout(rT); rT = setTimeout(() => measure(false), 150); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => measure(false));

    // hover / focus descriptions
    let hideT;
    const show = (t, i) => {
      clearTimeout(hideT);
      tiles.forEach((o) => o.classList.toggle("is-hot", o === t));
      lines.forEach((l, j) => l.classList.toggle("is-hot", j === i));
      tip.textContent = t.dataset.tip;
      tip.classList.add("is-visible");
      scene.querySelectorAll(".is-linked").forEach((el) => el.classList.remove("is-linked"));
      if (t.dataset.link) scene.querySelectorAll("." + t.dataset.link).forEach((el) => el.classList.add("is-linked"));
    };
    const hide = () => {
      hideT = setTimeout(() => {
        tiles.forEach((o) => o.classList.remove("is-hot"));
        lines.forEach((l) => l.classList.remove("is-hot"));
        tip.classList.remove("is-visible");
        scene.querySelectorAll(".is-linked").forEach((el) => el.classList.remove("is-linked"));
      }, 120);
    };
    tiles.forEach((t, i) => {
      t.setAttribute("aria-label", t.dataset.tip);
      t.addEventListener("mouseenter", () => show(t, i));
      t.addEventListener("focus", () => show(t, i));
      t.addEventListener("click", () => show(t, i));
      t.addEventListener("mouseleave", hide);
      t.addEventListener("blur", hide);
    });

    // pause decorative animation work while the hero is off-screen
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([en]) => {
        const state = en.isIntersecting ? "running" : "paused";
        scene.querySelectorAll(".tile, .monitor, .bars i, .scene-light, .int-list .run").forEach((el) => (el.style.animationPlayState = state));
        if (svg.pauseAnimations) en.isIntersecting ? svg.unpauseAnimations() : svg.pauseAnimations();
      }).observe(visual);
    }

    // scroll tilts the scene back slightly
    whenGsap(() => {
      if (reduceMotion || isMobile()) return;
      gsap.to(visual, {
        "--sp": 1, ease: "none",
        scrollTrigger: { trigger: visual, start: "top 20%", end: "bottom top", scrub: true }
      });
    });
  }

  /* ---------------- Section background parallax ---------------- */
  function initBgParallax() {
    if (reduceMotion || isMobile()) return;
    whenGsap(() => {
      document.querySelectorAll(".section .sec-bg").forEach((bg) => {
        gsap.fromTo(bg, { yPercent: -8 }, {
          yPercent: 8, ease: "none",
          scrollTrigger: { trigger: bg.parentElement, start: "top bottom", end: "bottom top", scrub: true }
        });
      });
    });
  }

  /* ---------------- Architecture: five layers ---------------- */
  function initArchitecture() {
    const stack = document.getElementById("archStack");
    const list = document.getElementById("archList");
    if (!stack || !list) return;
    const layers = [...stack.querySelectorAll(".layer")];
    const items = [...list.querySelectorAll(".arch-item")];
    const byLayer = (n) => ({
      layer: layers.find((l) => l.dataset.layer === n),
      item: items.find((i) => i.dataset.layer === n)
    });

    const caption = document.getElementById("archCaption");
    const captionDefault = caption ? caption.textContent : "";
    const describeLayer = (n) => {
      if (!caption) return;
      if (n == null) { caption.textContent = captionDefault; caption.classList.remove("is-live"); return; }
      const item = items.find((i) => i.dataset.layer === n);
      caption.innerHTML = "";
      const s = document.createElement("strong");
      s.textContent = `${item.querySelector("strong").textContent} — `;
      caption.append(s, document.createTextNode(item.querySelector(".arch-more p").textContent));
      caption.classList.add("is-live");
    };
    const isNear = (a, b) => b != null && Math.abs(Number(a) - Number(b)) === 1;
    const setHot = (n) => {
      stack.classList.toggle("has-hot", n != null);
      layers.forEach((l) => { l.classList.toggle("is-hot", l.dataset.layer === n); l.classList.toggle("is-near", isNear(l.dataset.layer, n)); });
      items.forEach((i) => { i.classList.toggle("is-hot", i.dataset.layer === n); i.classList.toggle("is-near", isNear(i.dataset.layer, n)); });
      if (!autoTl) describeLayer(n);
    };
    const setActive = (n) => {
      layers.forEach((l) => l.classList.toggle("is-active", l.dataset.layer === n));
      items.forEach((i) => i.classList.toggle("is-active", i.dataset.layer === n));
    };

    items.forEach((item) => {
      const n = item.dataset.layer;
      const btn = item.querySelector(".arch-btn");
      const more = item.querySelector(".arch-more");
      item.addEventListener("mouseenter", () => setHot(n));
      item.addEventListener("mouseleave", () => setHot(null));
      btn.addEventListener("focus", () => setHot(n));
      btn.addEventListener("blur", () => setHot(null));
      btn.addEventListener("click", () => {
        const open = btn.getAttribute("aria-expanded") !== "true";
        items.forEach((other) => {
          const b = other.querySelector(".arch-btn");
          b.setAttribute("aria-expanded", "false");
          other.querySelector(".arch-more").hidden = true;
        });
        btn.setAttribute("aria-expanded", String(open));
        more.hidden = !open;
        setActive(open ? n : null);
        describeLayer(open ? n : null);
        userPicked = open;
      });
    });
    layers.forEach((l) => {
      l.addEventListener("mouseenter", () => setHot(l.dataset.layer));
      l.addEventListener("mouseleave", () => setHot(null));
      l.addEventListener("click", () => byLayer(l.dataset.layer).item.querySelector(".arch-btn").click());
    });

    let userPicked = false;

    const fallback = () => { stack.style.setProperty("--sep", "1"); list.style.setProperty("--spine", "1"); };

    // Exploded / assembled / auto demo — once used, the user's choice wins over scroll.
    let scrollTl = null;
    let autoTl = null;
    const viewBtns = [...document.querySelectorAll(".arch-view button:not([data-view=auto])")];
    const autoBtn = document.querySelector('.arch-view [data-view="auto"]');
    const killScroll = () => { if (scrollTl) { scrollTl.progress(1); if (scrollTl.scrollTrigger) scrollTl.scrollTrigger.kill(); scrollTl = null; } list.style.setProperty("--spine", "1"); };
    const stopAuto = () => {
      if (!autoTl) return;
      autoTl.kill(); autoTl = null;
      autoBtn.setAttribute("aria-pressed", "false");
      setActive(null); describeLayer(null);
    };
    if (autoBtn) {
      if (!hasGsap()) autoBtn.hidden = true;
      autoBtn.addEventListener("click", () => {
        if (autoTl) { stopAuto(); return; }
        killScroll();
        autoBtn.setAttribute("aria-pressed", "true");
        const d = reduceMotion ? 0 : 1;
        // assemble → separate → walk each layer bottom-up → complete architecture
        autoTl = gsap.timeline({ onComplete: () => {
          autoTl = null;
          autoBtn.setAttribute("aria-pressed", "false");
          viewBtns.forEach((o) => o.setAttribute("aria-pressed", String(o.dataset.view === "exploded")));
        } });
        autoTl.call(() => { setActive(null); stack.classList.add("is-assembled"); caption.innerHTML = "<strong>Assembled</strong> — five layers working as one enterprise platform."; caption.classList.add("is-live"); })
          .to(stack, { "--sep": 0, duration: 0.6 * d, ease: MOTION.ease.inOut })
          .call(() => stack.classList.remove("is-assembled"), null, "+=0.9")
          .to(stack, { "--sep": 1, duration: 1.3 * d, ease: MOTION.ease.inOut });
        ["0", "1", "2", "3", "4"].forEach((n) => {
          autoTl.call(() => { setActive(n); describeLayer(n); }, null, "+=0.3").to({}, { duration: 2.2 });
        });
        autoTl.call(() => { setActive(null); caption.innerHTML = "<strong>Complete architecture</strong> — business needs flow up through applications, integration and security to intelligence."; });
      });
    }
    viewBtns.forEach((b) => b.addEventListener("click", () => {
      stopAuto();
      const exploded = b.dataset.view === "exploded";
      viewBtns.forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
      stack.classList.toggle("is-assembled", !exploded);
      killScroll();
      if (hasGsap() && !reduceMotion) gsap.to(stack, { "--sep": exploded ? 1 : 0, duration: MOTION.sectionReveal + 0.2, ease: MOTION.ease.inOut });
      else stack.style.setProperty("--sep", exploded ? "1" : "0");
    }));

    if (reduceMotion) { fallback(); return; }

    // Without GSAP, still show the separated (final) state.
    whenGsap(() => {
      list.style.setProperty("--spine", "0");
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stack.closest(".arch-grid"),
          start: "top 85%",
          end: "center 45%",
          scrub: 0.6,
          onUpdate: (self) => {
            if (userPicked) return;
            // bottom (Business) to top (Intelligence) as the story builds
            const idx = Math.min(4, Math.floor(self.progress * 5));
            setActive(self.progress > 0.02 ? String(idx) : null);
          }
        }
      });
      scrollTl = tl;
      tl.fromTo(stack, { "--sep": 0 }, { "--sep": 1, ease: "none", duration: 1 }, 0)
        .fromTo(list, { "--spine": 0 }, { "--spine": 1, ease: "none", duration: 1 }, 0)
        .fromTo(items, { opacity: 0.25, x: 14 }, { opacity: 1, x: 0, stagger: { each: 0.12, from: "end" }, duration: 0.4, ease: "power1.out" }, 0);
    }, fallback);
  }

  /* ---------------- AI workflow: sequential activation ---------------- */
  function initWorkflow() {
    const wf = document.getElementById("workflow");
    if (!wf) return;
    const nodes = [...wf.querySelectorAll(".wf-node")];
    const links = [...wf.querySelectorAll(".wf-link")];
    const desc = document.getElementById("wfDesc");
    const toggle = document.getElementById("wfToggle");
    const replay = document.getElementById("wfReplay");
    const bar = document.getElementById("wfBar");
    const count = document.getElementById("wfCount");
    const N = nodes.length;

    const describe = (i) => {
      const n = nodes[i];
      desc.innerHTML = "";
      const s = document.createElement("strong");
      s.textContent = `${i + 1}. ${n.querySelector(".wf-label").textContent} — `;
      desc.append(s, document.createTextNode(n.dataset.desc));
    };
    const progress = (i) => {
      bar.style.setProperty("--p", `${i < 0 ? 0 : ((i + 1) / N) * 100}%`);
      count.textContent = `Step ${Math.max(i, 0) + 1} of ${N}`;
    };
    const STATUS_ON = ["Incoming request", "Processing", "Evaluating rules", "Syncing to ERP", "Executing", "Building insights"];
    const STATUS_DONE = ["Received", "Processed ✓", "Approved ✓", "Synced ✓", "Executed ✓", "Insights ready ✓"];
    const setState = (step) => {
      nodes.forEach((n, k) => {
        n.classList.toggle("is-on", k === step);
        n.classList.toggle("is-done", k < step);
        const st = n.querySelector(".wf-status");
        if (st) st.textContent = k === step ? STATUS_ON[k] : k < step ? STATUS_DONE[k] : "";
      });
      wf.classList.remove("is-complete");
      progress(step);
      if (step >= 0) describe(step);
    };
    const complete = () => {
      nodes.forEach((n, k) => {
        n.classList.add("is-done"); n.classList.remove("is-on");
        const st = n.querySelector(".wf-status");
        if (st) st.textContent = STATUS_DONE[k];
      });
      wf.classList.add("is-complete");
      bar.style.setProperty("--p", "100%");
      count.textContent = "Workflow complete ✓";
    };
    const fillTo = (step) => links.forEach((l, k) => {
      l.style.setProperty("--fill", k < step ? "1" : "0");
      l.style.setProperty("--dot", "0");
    });

    let tl = null, paused = false, inView = false;
    const stepAt = [0];

    const setPaused = (p) => {
      paused = p;
      toggle.setAttribute("aria-pressed", String(p));
      toggle.querySelector("span").textContent = p ? "Resume" : "Pause";
      toggle.querySelector("use").setAttribute("href", p ? "#i-play" : "#i-pause");
      if (!tl) return;
      if (p || !inView) tl.pause(); else tl.resume();
    };

    // manual step selection: jump there and hold until Resume
    const select = (i) => {
      nodes.forEach((n, k) => n.classList.toggle("is-selected", k === i));
      if (tl) tl.pause().seek(stepAt[i] + 0.01, true);
      fillTo(i);
      setState(i);
      if (tl) setPaused(true);
    };
    nodes.forEach((n, i) => {
      n.addEventListener("click", () => select(i));
      n.addEventListener("mouseenter", () => { if (!tl || paused) describe(i); });
    });

    function reset() {
      setState(-1);
      fillTo(0);
      links.forEach((l) => l.style.setProperty("--pos", "0%"));
      nodes.forEach((n) => n.classList.remove("is-selected"));
    }
    const showFinal = () => { fillTo(N); complete(); };

    if (reduceMotion) { showFinal(); toggle.hidden = true; replay.hidden = true; return; }

    toggle.addEventListener("click", () => setPaused(!paused));
    replay.addEventListener("click", () => {
      if (!tl) return;
      reset();
      tl.restart();
      setPaused(false);
    });

    whenGsap(() => {
      tl = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 0.6, onRepeat: reset });
      tl.call(() => setState(0), null, 0);
      links.forEach((l, i) => {
        // ~2.2s per stage so each step can be read
        const at = 1.4 + i * 2.2;
        stepAt[i + 1] = at + 0.9;
        tl.set(l, { "--dot": 1, "--pos": "0%" }, at)
          .to(l, { "--pos": "100%", "--fill": 1, duration: 0.9, ease: "power1.inOut" }, at)
          .set(l, { "--dot": 0 }, at + 0.9)
          .call(() => setState(i + 1), null, at + 0.9);
      });
      tl.call(complete, null, "+=2.2").to({}, { duration: 2 });
      reset();
      // run only while visible
      new IntersectionObserver(([en]) => {
        inView = en.isIntersecting;
        if (inView && !paused) tl.play(); else tl.pause();
      }, { threshold: 0.35 }).observe(wf);
    }, () => { showFinal(); toggle.hidden = true; replay.hidden = true; });
  }

  /* ---------------- Projects ---------------- */
  function initProjects() {
    // case studies open in native modal dialogs (focus trap, Esc and focus return are built in)
    document.querySelectorAll(".proj-toggle[data-dialog]").forEach((btn) => {
      const dlg = document.getElementById(btn.dataset.dialog);
      if (!dlg || typeof dlg.showModal !== "function") return;
      dlg.addEventListener("close", () => btn.focus({ preventScroll: true }));
      btn.addEventListener("click", () => {
        dlg.showModal();
        dlg.scrollTop = 0;
        if (hasGsap() && !reduceMotion) motion.stagger(dlg.querySelectorAll(".cs-sec"), { y: 14, duration: MOTION.pageEntrance });
      });
    });
    document.querySelectorAll("dialog.cs").forEach((dlg) => {
      dlg.querySelector(".cs-close").addEventListener("click", () => dlg.close());
      // click on the backdrop (outside the content box) closes
      dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
    });
  }

  // Project inquiry: composes an email or WhatsApp message; nothing is sent to a server.
  function initInquiry() {
    const form = document.getElementById("inquiry");
    if (!form) return;
    const err = document.getElementById("inqError");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const f = new FormData(form);
      const name = (f.get("name") || "").toString().trim();
      const msg = (f.get("message") || "").toString().trim();
      form.name.setAttribute("aria-invalid", String(!name));
      form.message.setAttribute("aria-invalid", String(!msg));
      if (!name || !msg) { err.hidden = false; (name ? form.message : form.name).focus(); return; }
      err.hidden = true;
      const company = (f.get("company") || "").toString().trim();
      const subject = `Project inquiry — ${f.get("topic")} (${f.get("platform")})`;
      const body = [`Name: ${name}`, company ? `Company: ${company}` : null, `ERP platform: ${f.get("platform")}`, `Topic: ${f.get("topic")}`, "", msg].filter((x) => x !== null).join("\n");
      const via = e.submitter ? e.submitter.value : "email";
      if (via === "whatsapp") {
        window.open(`https://wa.me/6285707726256?text=${encodeURIComponent(subject + "\n\n" + body)}`, "_blank", "noopener");
      } else {
        window.location.href = `mailto:firmansyah.angga@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      }
    });
  }

  function initClientMarquee() {
    if (reduceMotion) return;
    // duplicate each row once for a seamless loop; copies are hidden from assistive tech
    document.querySelectorAll(".clients-list").forEach((list) => {
      [...list.children].forEach((li) => {
        const c = li.cloneNode(true);
        c.setAttribute("aria-hidden", "true");
        c.querySelectorAll("img").forEach((img) => (img.alt = ""));
        list.appendChild(c);
      });
    });
  }

  /* ---------------- AdSense: hide the slot when nothing is filled ---------------- */
  function initAdSlot() {
    const slot = document.getElementById("adSlot");
    if (!slot) return;
    const ins = slot.querySelector("ins.adsbygoogle");
    if (!ins) { slot.classList.add("is-empty"); return; }
    const apply = () => {
      const s = ins.getAttribute("data-ad-status");
      if (s === "filled") slot.classList.remove("is-empty");
      if (s === "unfilled") slot.classList.add("is-empty");
    };
    apply();
    new MutationObserver(apply).observe(ins, { attributes: true, attributeFilter: ["data-ad-status"] });
    setTimeout(() => { if (ins.getAttribute("data-ad-status") !== "filled") slot.classList.add("is-empty"); }, 6000);
  }

  /* ---------------- Motion layer ---------------- */
  // Wrap each word of a heading in a masked span so it can rise into view.
  function splitWords(el) {
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
            const w = document.createElement("span");
            w.className = "w";
            const inner = document.createElement("span");
            inner.textContent = part;
            w.appendChild(inner);
            frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && !n.classList.contains("w")) {
          walk(n);
        }
      });
    };
    walk(el);
    return el.querySelectorAll(".w > span");
  }

  // Hero entrance on first load.
  function initIntro() {
    if (reduceMotion) return;
    whenGsap(() => {
      const hero = document.querySelector(".hero");
      const words = splitWords(hero.querySelector(".hero-title"));
      const tl = gsap.timeline({ defaults: { ease: MOTION.ease.smooth, duration: MOTION.pageEntrance } });
      tl.from(".hero-intro", { y: 16, autoAlpha: 0, duration: 0.6 })
        .from(words, { yPercent: 110, duration: 0.9, stagger: 0.07 }, "-=0.3")
        .from(".hero-lead, .hero-cta, .hero-facts > div, .hero-focus", { y: 18, autoAlpha: 0, duration: 0.6, stagger: 0.06 }, "-=0.45")
        .from(".hero-visual .monitor", { "--pop": 0.9, autoAlpha: 0, duration: 1.1 }, 0.2)
        .from(".hero-visual .tile", { "--pop": 0.4, autoAlpha: 0, duration: 0.7, stagger: 0.12, ease: "back.out(1.8)" }, 0.7)
        .from(".hero .scene-ripple", { autoAlpha: 0, duration: 1.2 }, 0.9);
      hero.classList.add("is-sweep");
    });
  }

  // Each section: light sweep along its top edge, heading words rise, supporting text follows.
  function initSectionTransitions() {
    const heads = document.querySelectorAll(".section:not(.hero) .sec-head");
    if (reduceMotion || !hasGsap()) { heads.forEach((h) => h.classList.add("is-in")); return; }
    gsap.registerPlugin(ScrollTrigger);
    document.documentElement.classList.add("gsap");

    heads.forEach((head) => {
      const title = head.querySelector(".sec-title");
      const eyebrow = head.querySelector(".eyebrow");
      const rest = head.querySelectorAll(".sec-lead, .hint, .jour-stats, .orb");
      if (title) gsap.set(title, { autoAlpha: 0, y: 18 });
      gsap.set(rest, { y: 22, autoAlpha: 0 });
      ScrollTrigger.create({
        trigger: head, start: "top 82%", once: true,
        onEnter: () => {
          head.classList.add("is-in");
          head.closest(".section").classList.add("is-sweep");
          if (eyebrow) scramble(eyebrow, 700);
          if (title) {
            gsap.to(title, { autoAlpha: 1, y: 0, duration: MOTION.pageEntrance, ease: MOTION.ease.smooth });
            scramble(title, 1100);
          }
          gsap.to(rest, { y: 0, autoAlpha: 1, duration: MOTION.sectionReveal, stagger: MOTION.stagger, delay: 0.35, ease: MOTION.ease.standard });
        }
      });
      // re-decode the title when hovered
      if (title && finePointer) title.addEventListener("mouseenter", () => scramble(title, 700));
    });

    // logo marquee labels decode as they come into view
    document.querySelectorAll(".clients-label").forEach((label) => {
      ScrollTrigger.create({ trigger: label, start: "top 90%", once: true, onEnter: () => scramble(label, 800) });
      if (finePointer) label.addEventListener("mouseenter", () => scramble(label, 600));
    });

    // replay the sweep on the section you jump to from the navigation
    document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener("click", () => {
      const target = document.querySelector(a.getAttribute("href"));
      if (!target) return;
      const sec = target.closest(".section") || target;
      sec.classList.remove("is-sweep");
      setTimeout(() => sec.classList.add("is-sweep"), 500);
    }));

    // depth: project photos drift inside their frames while scrolling
    if (!isMobile()) {
      document.querySelectorAll(".proj-photo").forEach((img) => {
        gsap.fromTo(img, { yPercent: -6, scale: 1.14 }, {
          yPercent: 6, scale: 1.14, ease: "none",
          scrollTrigger: { trigger: img.closest(".proj"), start: "top bottom", end: "bottom top", scrub: true }
        });
      });
    }
  }

  // Soft light that follows the cursor across cards.
  function initSpotlight() {
    if (!finePointer) return;
    document.querySelectorAll(".cap, .plat, .proj, .tl-body, .contact-card").forEach((el) => {
      const glow = document.createElement("span");
      glow.className = "spot-glow";
      glow.setAttribute("aria-hidden", "true");
      el.prepend(glow);
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--my", `${e.clientY - r.top}px`);
      });
    });
  }

  // Ripple from the press point on buttons and contact tiles.
  function initClickRipple() {
    if (reduceMotion) return;
    document.addEventListener("pointerdown", (e) => {
      const el = e.target.closest(".btn, .connect-link");
      if (!el) return;
      const r = el.getBoundingClientRect();
      const dot = document.createElement("span");
      dot.className = "click-ripple";
      dot.style.left = `${e.clientX - r.left}px`;
      dot.style.top = `${e.clientY - r.top}px`;
      el.appendChild(dot);
      dot.addEventListener("animationend", () => dot.remove());
    });
  }

  // Copy-to-clipboard for the email card.
  function initCopyEmail() {
    const btn = document.querySelector(".mail-copy");
    const status = document.getElementById("copyStatus");
    if (!btn) return;
    let t;
    btn.addEventListener("click", async () => {
      const text = btn.dataset.copy;
      let ok = false;
      try { await navigator.clipboard.writeText(text); ok = true; } catch (e) {
        const ta = document.createElement("textarea");
        ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select();
        try { ok = document.execCommand("copy"); } catch (e2) { ok = false; }
        ta.remove();
      }
      btn.classList.toggle("is-copied", ok);
      if (!ok) {
        // fall back to selecting the address so it can be copied manually
        const sel = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(document.querySelector(".mail-txt b"));
        sel.removeAllRanges();
        sel.addRange(range);
      }
      btn.querySelector("span").textContent = ok ? "Copied!" : "Selected — press Ctrl+C";
      btn.querySelector("use").setAttribute("href", ok ? "#i-check" : "#i-copy");
      status.textContent = ok ? "Email address copied to clipboard" : "Email address selected, press Control C to copy";
      clearTimeout(t);
      t = setTimeout(() => {
        btn.classList.remove("is-copied");
        btn.querySelector("span").textContent = "Copy email address";
        btn.querySelector("use").setAttribute("href", "#i-copy");
      }, 2200);
    });
  }

  // Header logo types itself in like code: <fsyahangga./>
  function initBrand() {
    const brand = document.querySelector(".site-header .brand");
    if (!brand) return;
    const name = brand.querySelector(".b-name");
    if (reduceMotion) return;
    const full = name.textContent;
    name.textContent = "";
    brand.classList.add("is-typing");
    let i = 0;
    const step = () => {
      i += 1;
      name.textContent = full.slice(0, i);
      if (i < full.length) {
        setTimeout(step, 70 + Math.random() * 50);
      } else {
        brand.classList.remove("is-typing");
        brand.classList.add("is-typed");
      }
    };
    setTimeout(step, 500);
  }

  // Projects: cursor tilt + staggered entrance of logo, number and tags.
  function initProjectMotion() {
    const cards = document.querySelectorAll(".proj");
    if (!cards.length || reduceMotion) return;
    if (finePointer) {
      cards.forEach((card) => {
        card.addEventListener("pointermove", (e) => {
          const r = card.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5;
          const py = (e.clientY - r.top) / r.height - 0.5;
          card.style.setProperty("--tx", `${(px * 7).toFixed(2)}deg`);
          card.style.setProperty("--ty", `${(-py * 7).toFixed(2)}deg`);
        });
        card.addEventListener("pointerleave", () => {
          card.style.setProperty("--tx", "0deg");
          card.style.setProperty("--ty", "0deg");
        });
      });
    }
    whenGsap(() => {
      cards.forEach((card) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: card, start: "top 88%", once: true }, delay: 0.25 });
        tl.add(motion.imageReveal(card.querySelector(".proj-media")))
          .from(card.querySelector(".proj-num"), { y: 24, autoAlpha: 0, duration: 0.7, ease: "power3.out" }, "-=0.35")
          .from(card.querySelector(".proj-logo"), { y: 18, autoAlpha: 0, scale: 0.85, duration: 0.6, ease: "back.out(1.8)" }, "-=0.45")
          .from(card.querySelector(".proj-badge"), { scale: 0, autoAlpha: 0, duration: 0.5, ease: "back.out(2)" }, "-=0.4")
          .from(card.querySelectorAll(".proj-body h3, .proj-body > p"), { y: 14, autoAlpha: 0, duration: 0.5, stagger: 0.08 }, "-=0.3")
          .from(card.querySelectorAll(".tags li"), { y: 10, autoAlpha: 0, duration: 0.4, stagger: 0.06 }, "-=0.25");
      });
    });
  }

  // Text scramble: characters cycle through random glyphs, then settle left-to-right.
  const GLYPHS_UP = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#<>/+*=";
  const GLYPHS_LO = "abcdefghijklmnopqrstuvwxyz0123456789#<>/+*=";
  function scramble(el, duration = 900) {
    if (reduceMotion || el._scrambling) return;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) if (walker.currentNode.nodeValue.trim()) nodes.push(walker.currentNode);
    if (!nodes.length) return;
    if (/^H\d$/.test(el.tagName) && !el.hasAttribute("aria-label")) {
      el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());
    }
    const originals = el._scrambleText || (el._scrambleText = nodes.map((n) => n.nodeValue));
    const total = originals.join("").length;
    const reveal = [];
    let k = 0;
    originals.forEach((s) => { for (let i = 0; i < s.length; i++) reveal.push((k++ / total) * 0.7 + Math.random() * 0.3); });
    el._scrambling = true;
    el.classList.add("is-scrambling");
    const lockH = el.offsetHeight;
    el.style.minHeight = `${lockH}px`;
    const start = performance.now();
    const frame = (now) => {
      const p = Math.min(1, (now - start) / duration);
      let idx = 0;
      nodes.forEach((n, ni) => {
        const src = originals[ni];
        let out = "";
        for (let i = 0; i < src.length; i++, idx++) {
          const ch = src[i];
          if (p >= reveal[idx] || /\s/.test(ch)) { out += ch; continue; }
          const set = ch === ch.toLowerCase() && ch !== ch.toUpperCase() ? GLYPHS_LO : GLYPHS_UP;
          out += set[(Math.random() * set.length) | 0];
        }
        n.nodeValue = out;
      });
      if (p < 1) requestAnimationFrame(frame);
      else {
        nodes.forEach((n, ni) => (n.nodeValue = originals[ni]));
        el.style.minHeight = "";
        el.classList.remove("is-scrambling");
        el._scrambling = false;
      }
    };
    requestAnimationFrame(frame);
  }

  // Layered parallax: content planes drift at different speeds while scrolling.
  function initParallax() {
    if (reduceMotion || isMobile()) return;
    whenGsap(() => {
      const hero = document.querySelector(".hero");
      if (hero) {
        gsap.to(".hero-visual", { y: 110, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
        gsap.to(".hero-copy", { y: -50, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
        gsap.to(".about-strip", { y: -30, ease: "none", scrollTrigger: { trigger: ".about-strip", start: "top bottom", end: "bottom top", scrub: true } });
      }
      const planes = [
        [".section:not(.hero) .sec-head:not(.journey-head)", 34],
        [".arch-stack", 70],
        [".contact-card > .orb", 60],
        [".platforms", 26]
      ];
      planes.forEach(([sel, dist]) => {
        document.querySelectorAll(sel).forEach((el) => {
          gsap.fromTo(el, { y: dist }, {
            y: -dist, ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.6 }
          });
        });
      });
      // logo rows slide sideways against each other while scrolling
      document.querySelectorAll(".clients-track").forEach((track, i) => {
        gsap.fromTo(track, { x: i % 2 ? -80 : 80 }, {
          x: i % 2 ? 80 : -80, ease: "none",
          scrollTrigger: { trigger: track, start: "top bottom", end: "bottom top", scrub: 0.8 }
        });
      });
    });
  }

  /* ---------------- ERP platform explorer ---------------- */
  // Roles come from the experience section; projects are taken verbatim
  // (shortened) from the LinkedIn projects list. Nothing here is invented.
  const PLATFORM_ROLES = {
    fo: [["PT. Kano Andalan Nusantara Otomasi", "Nov 2025 – present", "Customizing Dynamics 365 Finance & Operations / AX, developing APIs and integrations for retail & logistics clients."]],
    bc: [
      ["PT. Kano Andalan Nusantara Otomasi", "Nov 2025 – present", "Customizing Dynamics 365 Business Central as part of end-to-end ERP delivery."],
      ["PT. Kano Solution", "Jul 2019 – Nov 2025", "Customizing Dynamics 365 BC, developing APIs and integrations for retail & logistics clients."],
      ["Freelance", "2014 – present", "Implementation, technical troubleshooting and go-live support."]
    ],
    ax: [
      ["PT. Kano Andalan Nusantara Otomasi", "Nov 2025 – present", "Dynamics 365 F&O / AX customization and integrations."],
      ["PT. Kano Solution", "Jul 2019 – Nov 2025", "Dynamics AX customization and API development."],
      ["PT. Wahana Cipta Sinathria", "May 2017 – Jun 2019", "AX customization, SSRS reporting and ERP migrations for manufacturing clients."]
    ],
    odoo: [
      ["PT. Kano Andalan Nusantara Otomasi", "Nov 2025 – present", "Customizing Odoo as part of end-to-end ERP delivery."],
      ["Freelance", "2014 – present", "Odoo implementation and technical troubleshooting."]
    ],
    epc: [["PT. Kano Andalan Nusantara Otomasi", "Nov 2025 – present", "Customizing Epicor ERP and integrating it with other systems."]]
  };
  // [client, project, period, what was done, result]
  const PLATFORM_PROJECTS = {
    fo: [],
    bc: [
      ["Wabi Systems (Australia)", "ERP Implementation", "Jan 2025 – Apr 2025", "Business Central with Trade, Projects and Australian Tax, custom SSRS reports and Dataverse integration with D365 Sales.", "Reduced manual reporting tasks by 60%"],
      ["Andifa Group", "ERP Support & Enhancement", "Aug 2023 – present", "Enhanced Project and Finance modules and integrated mobile workflows with the ERP.", "Improved cross-platform project visibility"],
      ["PT. Dinamika Megatama Citra", "ERP Implementation", "Apr 2020 – Jun 2021", "Trade, Finance and Indonesian Tax modules with a third-party weighbridge integration.", "Improved inventory accuracy by 30%"],
      ["PT. Wirapetro Plastindo", "ERP Implementation", "Oct 2019 – Mar 2020", "Customized Customs, Trade and Finance modules with advanced financial reports.", "Reduced manual reporting by 60%"],
      ["PT. Hasil Fastindo (KA-KOOL)", "Sales Visit App Integration", "Oct 2019 – Dec 2019", "Mobile sales-visit app integrated via API with Dynamics NAV 2015 and Odoo.", "Accelerated sales order processing by 50%"],
      ["PT. Longhi Group International", "ERP Implementation", "Aug 2019 – Dec 2019", "Customized Trade, Logistics and Finance modules and adjusted workflows.", "Delivered 10+ custom reports; reduced manual entry tasks by 30%"]
    ],
    ax: [
      ["PT. Pemuka Sakti Manis Indah", "Chart of Accounts Restructuring", "Nov 2023 – Jan 2024", "Restructured the chart of accounts and customized SSRS reports.", "Better budget control and audit trail"],
      ["PT. Gunung Madu Plantations", "Chart of Accounts Restructuring", "Nov 2023 – Jan 2024", "Rebuilt the account structure and SSRS reports across all modules.", "Reduced month-end close time by 30%"],
      ["Terminal Petikemas Surabaya", "Employee Self Service System", "Jan 2020 – Dec 2021", "Self-service portal with position-based approval routing via AIF.", "Reduced HR request processing time by 70%"],
      ["PT. E-T-A Indonesia", "Customs Portal Integration", "Feb 2020 – May 2021", "Web customs dashboard with real-time AIF integration.", "Reduced customs report turnaround time by 50%"],
      ["PT. Madhani Talatah Nusantara", "HR & Payroll System", "Nov 2019 – Apr 2020", "HRM, Payroll and Absence modules with schedule and leave tracking.", "Reduced payroll processing time by 40%"],
      ["PT. E-T-A Indonesia", "ERP Support & Enhancement", "Jun 2019 – Feb 2024", "Long-term support and enhancements across HRM, Payroll and Production.", "Deployed 15+ custom SSRS reports"],
      ["PT. Indo Asia Tirta Manunggal", "ERP Implementation & Migration", "Dec 2018 – Jun 2019", "Upgraded Accounting, Trade and Indonesian Tax modules with SSRS financial reports.", "Reduced reporting errors by 40%"],
      ["PT. E-T-A Indonesia", "ERP Implementation", "Mar 2018 – May 2018", "HRM, Payroll and Production modules with custom SSRS reports.", "Improved payroll accuracy by 30%"],
      ["PT. Mitra Pinasthika Mustika (MPM) Rent", "ERP Implementation", "Feb 2018 – Apr 2018", "Accounting, Logistics, Fleet Management and Travel Expense with SSRS dashboards.", "Reduced operational data entry time by 45%"],
      ["Sarulla Operation Ltd.", "ERP for Budgeting", "Jan 2018 – Feb 2018", "Customized Budgeting module with dynamic SSRS budget reports.", "Reduced budgeting cycle time by 35%"],
      ["PT. Wiharta Prametal", "ERP Support & Re-Go Live", "Jul 2017 – Jan 2019", "Re-implemented and stabilized the Trade & Logistics module.", "Reduced system errors by 70% post re-launch"]
    ],
    odoo: [
      ["Koperasi Jasa Gunung Madu", "ERP Implementation", "Oct 2024 – Jan 2025", "Odoo 13 Trade, Finance, Point of Sales, Savings & Loans, Assets and Indonesian Tax.", "Reduced financial closing time by 40%; go-live within 4 months"],
      ["PT. Multisari Indoprima", "ERP Implementation & Migration", "Sep 2021 – May 2023", "Odoo 13 Trade, Accounting, Asset and Indonesian Tax with customized workflows.", "Reduced financial closing time by 40%"],
      ["PT. Driyorejo Kencana Permai", "ERP Implementation", "Aug 2021 – Dec 2021", "Odoo 13 Trade, Accounting, Asset and Indonesian Tax modules.", "Reduced financial closing time by 40%"],
      ["PT. Hasil Fastindo (KA-KOOL)", "Sales Visit App Integration", "Oct 2019 – Dec 2019", "Mobile sales-visit app integrated via API with Odoo and Dynamics NAV 2015.", "Accelerated sales order processing by 50%"]
    ],
    epc: []
  };

  function initPlatforms() {
    const grid = document.querySelector(".plat-grid");
    const panel = document.getElementById("platPanel");
    if (!grid || !panel) return;
    const cards = [...grid.querySelectorAll(".plat")];
    const body = panel.querySelector(".plat-panel-body");
    const countEl = document.getElementById("platCount");
    const filterBtns = document.querySelectorAll(".plat-filter button");
    let openKey = null;
    cards.forEach((card) => {
      const n = (PLATFORM_PROJECTS[card.dataset.key] || []).length;
      if (n) card.querySelector(".plat-more").firstChild.textContent = `Where I've used it · ${n} projects `;
    });

    const close = (focusBack) => {
      if (!openKey) return;
      const card = cards.find((c) => c.dataset.key === openKey);
      card.classList.remove("is-open");
      card.querySelector(".plat-more").setAttribute("aria-expanded", "false");
      panel.hidden = true;
      openKey = null;
      if (focusBack) card.querySelector(".plat-more").focus();
    };
    const open = (card) => {
      const key = card.dataset.key;
      if (openKey === key) { close(true); return; }
      close(false);
      openKey = key;
      card.classList.add("is-open");
      card.querySelector(".plat-more").setAttribute("aria-expanded", "true");
      body.textContent = "";
      const h = document.createElement("h4");
      h.textContent = card.querySelector("h4").textContent;
      const d = document.createElement("p");
      d.className = "pp-desc";
      d.textContent = card.querySelector("p:not(.plat-tech)").textContent;
      const mk = (tag, cls, text) => {
        const el = document.createElement(tag);
        if (cls) el.className = cls;
        if (text != null) el.textContent = text;
        return el;
      };
      const roleLabel = mk("p", "arch-tech-label", "Roles");
      const ul = mk("ul", "pp-used");
      (PLATFORM_ROLES[key] || []).forEach(([who, when, what]) => {
        const li = mk("li");
        li.append(mk("b", null, who), document.createTextNode(` · ${when} — ${what}`));
        ul.appendChild(li);
      });
      body.append(h, d, roleLabel, ul);
      const projects = PLATFORM_PROJECTS[key] || [];
      if (projects.length) {
        body.append(mk("p", "arch-tech-label", `Projects (${projects.length})`));
        const grid = mk("ul", "pp-projects");
        projects.forEach(([client, name, period, what, result]) => {
          const li = mk("li");
          const top = mk("div", "pp-top");
          top.append(mk("b", null, client), mk("span", "pp-period", period));
          li.append(top, mk("p", "pp-name", name), mk("p", "pp-what", what), mk("p", "pp-result", result));
          grid.appendChild(li);
        });
        body.append(grid);
      }
      body.append(mk("p", "pp-source", "Project details from my LinkedIn profile."));
      panel.hidden = false;
      if (hasGsap() && !reduceMotion) {
        gsap.fromTo(panel, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power3.out" });
        gsap.from(body.querySelectorAll("li"), { y: 10, autoAlpha: 0, duration: 0.4, stagger: 0.04, delay: 0.15 });
      }
      panel.scrollIntoView({ block: "nearest", behavior: reduceMotion ? "auto" : "smooth" });
      panel.focus({ preventScroll: true });
    };

    cards.forEach((card) => {
      card.querySelector(".plat-more").addEventListener("click", (e) => { e.stopPropagation(); open(card); });
      card.addEventListener("click", () => { if (!card.classList.contains("is-dim")) open(card); });
    });
    panel.querySelector(".plat-panel-close").addEventListener("click", () => close(true));
    panel.addEventListener("keydown", (e) => { if (e.key === "Escape") close(true); });

    filterBtns.forEach((btn) => btn.addEventListener("click", () => {
      const f = btn.dataset.filter;
      filterBtns.forEach((o) => o.setAttribute("aria-pressed", String(o === btn)));
      let shown = 0;
      cards.forEach((card) => {
        const match = f === "all" || card.dataset.cat.split(" ").includes(f);
        if (match) shown += 1;
        card.classList.toggle("is-dim", !match);
        card.classList.toggle("is-match", match && f !== "all");
        card.querySelector(".plat-more").disabled = !match;
        if (!match && openKey === card.dataset.key) close(false);
      });
      countEl.textContent = f === "all" ? `Showing all ${cards.length} platforms` : `Showing ${shown} of ${cards.length} platforms · ${btn.textContent}`;
    }));
  }

  /* ---------------- Professional timeline ---------------- */
  function initTimeline() {
    const list = document.querySelector(".timeline");
    if (!list) return;
    list.querySelectorAll(".tl-toggle").forEach((btn) => {
      const panel = document.getElementById(btn.getAttribute("aria-controls"));
      btn.addEventListener("click", () => {
        const open = btn.getAttribute("aria-expanded") !== "true";
        btn.setAttribute("aria-expanded", String(open));
        panel.hidden = !open;
        btn.firstChild.textContent = open ? "Hide details " : "Show details ";
        if (open && hasGsap() && !reduceMotion) gsap.from(panel.children, { y: 8, autoAlpha: 0, duration: 0.4, stagger: 0.06 });
      });
    });
    if (reduceMotion) return;
    whenGsap(() => {
      // the timeline line draws itself as you scroll through the journey
      motion.drawLine(list, "--tl", list);
      list.querySelectorAll(".tl-item").forEach((item) => {
        ScrollTrigger.create({
          trigger: item, start: "top 65%",
          onEnter: () => item.classList.add("is-reached"),
          onLeaveBack: () => item.classList.remove("is-reached")
        });
        motion.stagger(item.querySelectorAll(".tl-period, .tl-body h3, .tl-role, .tl-note, .tl-toggle"), { trigger: item, y: 10, delay: 0.15 });
      });
      list.querySelectorAll(".tl-logo").forEach((logo) => {
        gsap.from(logo, { scale: 0.5, rotate: -14, autoAlpha: 0, duration: 0.7, ease: "back.out(1.8)", scrollTrigger: { trigger: logo, start: "top 88%", once: true } });
      });
    });
  }

  /* ---------------- Performance: pause CSS loops off-screen ---------------- */
  function initOffscreenPause() {
    if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => e.target.classList.toggle("is-offscreen", !e.isIntersecting));
    }, { rootMargin: "120px 0px" });
    document.querySelectorAll(".section, .footer").forEach((s) => io.observe(s));
  }

  /* ---------------- 01 Hero multi-layer mouse parallax ---------------- */
  // Background ~4px, ambient light ~16px, modules 6–10px each, dashboard ≤4°/6°.
  // One rAF loop runs only while values are still easing.
  function initHeroParallax() {
    const hero = document.querySelector(".hero");
    const visual = document.getElementById("heroVisual");
    if (!hero || !visual || !finePointer || reduceMotion) return;
    [8, 6, 10, 7].forEach((dz, i) => { const t = visual.querySelectorAll(".tile")[i]; if (t) t.style.setProperty("--dz", dz); });
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    const clamp = (v) => Math.max(-1, Math.min(1, v));
    // the background already has a GSAP scroll tween (yPercent), so its mouse offset uses GSAP x/y too
    const bg = hero.querySelector(".sec-bg");
    const bgX = hasGsap() ? gsap.quickSetter(bg, "x", "px") : null;
    const bgY = hasGsap() ? gsap.quickSetter(bg, "y", "px") : null;
    const loop = () => {
      cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
      hero.style.setProperty("--nx", cx.toFixed(3));
      hero.style.setProperty("--ny", cy.toFixed(3));
      visual.style.setProperty("--ry", `${(cx * 6).toFixed(2)}deg`);
      visual.style.setProperty("--rx", `${(-cy * 4).toFixed(2)}deg`);
      if (bgX) { bgX(-cx * 4); bgY(-cy * 3); }
      raf = Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001 ? requestAnimationFrame(loop) : 0;
    };
    hero.addEventListener("pointermove", (e) => {
      if (!isDesktop()) return;
      const r = hero.getBoundingClientRect();
      tx = clamp(((e.clientX - r.left) / r.width) * 2 - 1);
      ty = clamp(((e.clientY - r.top) / Math.min(r.height, window.innerHeight)) * 2 - 1);
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
    hero.addEventListener("pointerleave", () => { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(loop); });
  }

  /* ---------------- 08 Ambient particles ---------------- */
  // A handful of CSS-animated points; none on phones, fewer on tablets.
  function initAmbientParticles() {
    if (reduceMotion || isMobile()) return;
    const count = window.innerWidth <= 1100 ? 7 : 14;
    const rnd = (a, b) => a + Math.random() * (b - a);
    ["#about", "#ai-integration"].forEach((sel) => {
      const sec = document.querySelector(sel);
      if (!sec) return;
      const box = document.createElement("div");
      box.className = "amb";
      box.setAttribute("aria-hidden", "true");
      for (let i = 0; i < count; i++) {
        const p = document.createElement("i");
        const s = rnd(1.5, 3.5);
        p.style.cssText = `--l:${rnd(2, 98)}%;--t:${rnd(4, 90)}%;--s:${s}px;--o:${rnd(0.2, 0.55).toFixed(2)};--pz:${(s * 4).toFixed(1)};` +
          `--dur:${rnd(MOTION.floating - 1.5, MOTION.floating + 1.5).toFixed(1)}s;--delay:${(-rnd(0, 6)).toFixed(1)}s;--fx:${rnd(-14, 14).toFixed(0)}px;--fy:${rnd(-18, 8).toFixed(0)}px`;
        box.appendChild(p);
      }
      sec.querySelector(".sec-bg").after(box);
    });
  }

  /* ---------------- 06 Magnetic CTAs ---------------- */
  function initMagnetic() {
    if (!finePointer || reduceMotion || !hasGsap()) return;
    const targets = document.querySelectorAll(".btn-primary, .nav-cta, .hero-cta .btn, .proj-toggle");
    targets.forEach((el) => {
      const max = el.classList.contains("proj-toggle") ? 4 : 8;
      const to = (x, y, i) => gsap.to(el, { "--mgx": `${x}px`, "--mgy": `${y}px`, "--mgi": `${i}px`, duration: MOTION.cardHover + 0.1, ease: MOTION.ease.standard, overwrite: "auto" });
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
        const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
        to((dx * max).toFixed(1), (dy * max * 0.6).toFixed(1), (3 + dx * 2).toFixed(1));
      });
      el.addEventListener("pointerleave", () => to(0, 0, 0));
    });
  }

  /* ---------------- 07 Section cursor spotlight ---------------- */
  function initSectionSpotlight() {
    if (!finePointer || reduceMotion) return;
    ["#about", "#architecture", "#expertise", "#ai-integration"].forEach((sel) => {
      const sec = document.querySelector(sel);
      if (!sec) return;
      const spot = document.createElement("div");
      spot.className = "sec-spot";
      spot.setAttribute("aria-hidden", "true");
      sec.querySelector(".sec-bg").after(spot);
      let raf = 0, x = 0, y = 0;
      sec.addEventListener("pointermove", (e) => {
        const r = sec.getBoundingClientRect();
        x = e.clientX - r.left; y = e.clientY - r.top;
        if (!raf) raf = requestAnimationFrame(() => { sec.style.setProperty("--sx", `${x}px`); sec.style.setProperty("--sy", `${y}px`); raf = 0; });
      }, { passive: true });
      sec.addEventListener("pointerenter", () => sec.classList.add("is-spot"));
      sec.addEventListener("pointerleave", () => sec.classList.remove("is-spot"));
    });
  }

  /* ---------------- Analytics: GTM dataLayer events ---------------- */
  // Pushes conversion events for GTM. Never includes visitor-entered data (name, message).
  function track(event, params) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(Object.assign({ event }, params));
  }
  function initTracking() {
    const where = (el) => {
      const s = el.closest("section, header, footer, dialog, form");
      return s ? (s.id || s.className.split(" ")[0]) : "page";
    };
    const label = (el) => (el.getAttribute("aria-label") || el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 60);
    document.addEventListener("click", (e) => {
      const el = e.target.closest("a, button");
      if (!el) return;
      const href = el.getAttribute("href") || "";
      const base = { cta_text: label(el), cta_location: where(el) };
      if (el.dataset.track === "book_call") return track("book_call", { ...base, channel: "whatsapp" });
      if (el.hasAttribute("download") || /\.pdf$/i.test(href)) return track("file_download", { ...base, file_name: href.split("/").pop() });
      if (href.startsWith("mailto:")) return track("contact_click", { ...base, channel: "email" });
      if (/wa\.me|whatsapp/.test(href)) return track("contact_click", { ...base, channel: "whatsapp" });
      if (/linkedin\.com/.test(href)) return track("contact_click", { ...base, channel: "linkedin" });
      if (/github\.com/.test(href)) return track("contact_click", { ...base, channel: "github" });
      if (/blogspot\.com/.test(href)) return track("contact_click", { ...base, channel: "blog" });
      if (el.matches(".proj-toggle[data-dialog]")) return track("case_study_open", { ...base, project: el.closest(".proj").querySelector("h3").textContent.trim() });
      if (el.matches(".plat-more")) return track("platform_explore", { ...base, platform: el.closest(".plat").dataset.key });
      if (el.matches(".mail-copy")) return track("copy_email", base);
      if (el.matches(".btn, .nav-cta") && href.startsWith("#")) return track("cta_click", { ...base, cta_target: href });
    }, true); // capture phase: still sees clicks whose handlers stop propagation
    const form = document.getElementById("inquiry");
    if (form) {
      form.addEventListener("submit", (e) => {
        if (!form.name.value.trim() || !form.message.value.trim()) return;
        track("generate_lead", {
          channel: e.submitter ? e.submitter.value : "email",
          erp_platform: form.platform.value,
          inquiry_topic: form.topic.value,
          cta_location: "contact"
        });
      });
    }
  }

  /* ---------------- helpers ---------------- */
  // GSAP scripts are deferred and come before main.js, so they're normally ready.
  // If the CDN fails, run the fallback instead.
  function whenGsap(fn, fallback) {
    if (hasGsap()) {
      gsap.registerPlugin(ScrollTrigger);
      fn();
    } else if (fallback) {
      fallback();
    }
  }
})();
