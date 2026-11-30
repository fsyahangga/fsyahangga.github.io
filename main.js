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
    initBgParallax();
    initArchitecture();
    initWorkflow();
    initProjects();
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
    if (!bar) return;
    let ticking = false;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(window.scrollY / max, 1) : 0})`;
      ticking = false;
    };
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
            autoAlpha: 1, y: 0, rotateX: 0, duration: 0.95, stagger: 0.09, ease: "power3.out",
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
    };
    const hide = () => {
      hideT = setTimeout(() => {
        tiles.forEach((o) => o.classList.remove("is-hot"));
        lines.forEach((l) => l.classList.remove("is-hot"));
        tip.classList.remove("is-visible");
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

    // mouse-based perspective (desktop, fine pointer only)
    if (finePointer && !reduceMotion) {
      let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
      const loop = () => {
        cx += (tx - cx) * 0.07; cy += (ty - cy) * 0.07;
        visual.style.setProperty("--rx", `${cy.toFixed(2)}deg`);
        visual.style.setProperty("--ry", `${cx.toFixed(2)}deg`);
        raf = Math.abs(tx - cx) > 0.01 || Math.abs(ty - cy) > 0.01 ? requestAnimationFrame(loop) : 0;
      };
      const hero = visual.closest(".hero");
      hero.addEventListener("pointermove", (e) => {
        if (!isDesktop()) return;
        const r = visual.getBoundingClientRect();
        tx = ((e.clientX - (r.left + r.width / 2)) / r.width) * 7;
        ty = -((e.clientY - (r.top + r.height / 2)) / r.height) * 5;
        if (!raf) raf = requestAnimationFrame(loop);
      });
      hero.addEventListener("pointerleave", () => { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(loop); });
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
        gsap.fromTo(bg, { yPercent: -3 }, {
          yPercent: 3, ease: "none",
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

    const setHot = (n) => {
      stack.classList.toggle("has-hot", n != null);
      layers.forEach((l) => l.classList.toggle("is-hot", l.dataset.layer === n));
      items.forEach((i) => i.classList.toggle("is-hot", i.dataset.layer === n));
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

    const describe = (i) => {
      const n = nodes[i];
      desc.innerHTML = "";
      const s = document.createElement("strong");
      s.textContent = `${i + 1}. ${n.querySelector(".wf-label").textContent} — `;
      desc.append(s, document.createTextNode(n.dataset.desc));
    };
    const select = (i) => {
      nodes.forEach((n, j) => n.classList.toggle("is-selected", j === i));
      describe(i);
    };
    nodes.forEach((n, i) => {
      n.addEventListener("mouseenter", () => describe(i));
      n.addEventListener("focus", () => describe(i));
      n.addEventListener("click", () => select(i));
    });

    const setState = (step) => {
      // step: index of the active node (−1 = none)
      nodes.forEach((n, j) => {
        n.classList.toggle("is-on", j === step);
        n.classList.toggle("is-done", j < step);
      });
    };
    const showFinal = () => {
      nodes.forEach((n) => { n.classList.add("is-done"); n.classList.remove("is-on"); });
      nodes[nodes.length - 1].classList.add("is-on");
      links.forEach((l) => { l.style.setProperty("--fill", "1"); l.style.setProperty("--dot", "0"); });
    };

    if (reduceMotion) { showFinal(); toggle.hidden = true; replay.hidden = true; return; }

    let tl = null, built = false, paused = false, inView = false;

    const build = () => {
      const g = window.gsap;
      tl = g.timeline({ paused: true, repeat: -1, repeatDelay: 1.6, onRepeat: reset });
      tl.call(() => setState(0), null, 0);
      links.forEach((l, i) => {
        const at = 0.7 + i * 1.25;
        tl.set(l, { "--dot": 1, "--pos": "0%" }, at)
          .to(l, { "--pos": "100%", "--fill": 1, duration: 0.75, ease: "power1.inOut" }, at)
          .set(l, { "--dot": 0 }, at + 0.75)
          .call(() => setState(i + 1), null, at + 0.75);
      });
      tl.call(() => { nodes.forEach((n) => n.classList.add("is-done")); }, null, "+=1.2");
      built = true;
    };
    function reset() {
      setState(-1);
      links.forEach((l) => { l.style.setProperty("--fill", "0"); l.style.setProperty("--dot", "0"); l.style.setProperty("--pos", "0%"); });
    }
    const setPaused = (p) => {
      paused = p;
      toggle.setAttribute("aria-pressed", String(p));
      toggle.querySelector("span").textContent = p ? "Resume" : "Pause";
      toggle.querySelector("use").setAttribute("href", p ? "#i-play" : "#i-pause");
      if (!tl) return;
      if (p || !inView) tl.pause(); else tl.resume();
    };

    toggle.addEventListener("click", () => setPaused(!paused));
    replay.addEventListener("click", () => {
      if (!tl) return;
      reset();
      tl.restart();
      setPaused(false);
    });

    whenGsap(() => {
      build();
      reset();
      // run only while visible
      new IntersectionObserver(([en]) => {
        inView = en.isIntersecting;
        if (!tl) return;
        if (inView && !paused) tl.play(); else tl.pause();
      }, { threshold: 0.35 }).observe(wf);
    }, () => { showFinal(); toggle.hidden = true; replay.hidden = true; });
  }

  /* ---------------- Projects ---------------- */
  function initProjects() {
    document.querySelectorAll(".proj-toggle").forEach((btn) => {
      const panel = document.getElementById(btn.getAttribute("aria-controls"));
      btn.addEventListener("click", () => {
        const open = btn.getAttribute("aria-expanded") !== "true";
        btn.setAttribute("aria-expanded", String(open));
        panel.hidden = !open;
        btn.firstChild.textContent = open ? "Hide details " : "Case details ";
      });
    });
  }

  function initClientMarquee() {
    const list = document.querySelector(".clients-list");
    if (!list || reduceMotion) return;
    // duplicate once for a seamless loop; copies are hidden from assistive tech
    [...list.children].forEach((li) => {
      const c = li.cloneNode(true);
      c.setAttribute("aria-hidden", "true");
      c.querySelector("img").alt = "";
      list.appendChild(c);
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
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from(".hero-intro", { y: 16, autoAlpha: 0, duration: 0.6 })
        .from(words, { yPercent: 110, duration: 0.9, stagger: 0.07 }, "-=0.3")
        .from(".hero-lead, .hero-cta .btn, .hero-facts > div, .hero-focus", { y: 18, autoAlpha: 0, duration: 0.6, stagger: 0.06 }, "-=0.45")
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
      const words = title ? splitWords(title) : [];
      const rest = head.querySelectorAll(".sec-lead, .hint, .jour-stats, .orb");
      gsap.set(words, { yPercent: 110 });
      gsap.set(rest, { y: 22, autoAlpha: 0 });
      ScrollTrigger.create({
        trigger: head, start: "top 82%", once: true,
        onEnter: () => {
          head.classList.add("is-in");
          head.closest(".section").classList.add("is-sweep");
          gsap.to(words, { yPercent: 0, duration: 0.9, stagger: 0.05, ease: "power3.out" });
          gsap.to(rest, { y: 0, autoAlpha: 1, duration: 0.8, stagger: 0.1, delay: 0.25, ease: "power2.out" });
        }
      });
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
        tl.from(card.querySelector(".proj-num"), { y: 24, autoAlpha: 0, duration: 0.7, ease: "power3.out" })
          .from(card.querySelector(".proj-logo"), { y: 18, autoAlpha: 0, scale: 0.85, duration: 0.6, ease: "back.out(1.8)" }, "-=0.45")
          .from(card.querySelector(".proj-badge"), { scale: 0, autoAlpha: 0, duration: 0.5, ease: "back.out(2)" }, "-=0.4")
          .from(card.querySelectorAll(".proj-body h3, .proj-body > p"), { y: 14, autoAlpha: 0, duration: 0.5, stagger: 0.08 }, "-=0.3")
          .from(card.querySelectorAll(".tags li"), { y: 10, autoAlpha: 0, duration: 0.4, stagger: 0.06 }, "-=0.25");
      });
    });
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
