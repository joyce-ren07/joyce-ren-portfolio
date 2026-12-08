/**
 * Portfolio — shared interactions
 */

(function () {
  /* Custom glow cursor — stable amber halo; white core fades in on interactive hover */
  const mountSiteCursor = () => {
    if (document.querySelector(".site-cursor")) return;

    const finePointer = window.matchMedia("(any-pointer: fine)");
    const canHover = window.matchMedia("(any-hover: hover)");
    const prefersFineCursor = () => finePointer.matches && canHover.matches;

    const enableCursor = (seedEvent) => {
      if (document.querySelector(".site-cursor")) return;

      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const mobileLayout = window.matchMedia("(max-width: 768px)");
      const cursor = document.createElement("div");
      cursor.className = "site-cursor";
      cursor.setAttribute("aria-hidden", "true");
      cursor.innerHTML =
        '<span class="site-cursor__glow"></span><span class="site-cursor__core"></span><span class="site-cursor__pill"><span class="site-cursor__pill-label"></span><svg class="site-cursor__pill-arrow" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6.5 17.5 17.5 6.5M17.5 6.5H9.5M17.5 6.5V14.5" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
      const pillLabel = cursor.querySelector(".site-cursor__pill-label");
      document.body.appendChild(cursor);
      document.documentElement.classList.add("has-site-cursor");

      // Modal dialogs paint in the top layer, above this cursor, while the
      // native cursor stays hidden. Park the cursor inside the open painting
      // dialog so it remains visible there.
      const syncCursorLayer = () => {
        const openDialog = document.querySelector("dialog.canvas-plate-lightbox[open]");
        const parent = openDialog || document.body;
        if (cursor.parentElement !== parent) parent.appendChild(cursor);
      };
      const cursorLayerObserver = new MutationObserver(syncCursorLayer);
      cursorLayerObserver.observe(document.body, {
        subtree: true,
        attributes: true,
        attributeFilter: ["open"],
      });
      syncCursorLayer();

      const interactiveSelector = [
        "a",
        "button",
        "input",
        "textarea",
        "select",
        "summary",
        "label",
        "[role='button']",
        "[role='link']",
        "[role='menuitem']",
        "[tabindex]:not([tabindex='-1'])",
        ".work-card",
        ".edge-glow",
        ".back-to-top",
        ".case-topbar__logo",
        "[data-foreword-envelope]",
        "[data-canvas-plate]",
        "[data-canvas-piece]",
        "[data-canvas-dot]",
        "[data-canvas-prev]",
        "[data-canvas-next]",
        "[data-canvas-expand]",
        "[data-canvas-zoom-in]",
        "[data-canvas-zoom-out]",
        "[data-canvas-zoom-reset]",
        "[data-canvas-expand-stack]",
        "[data-canvas-collapse-stack]",
      ].join(",");

      const seedX = seedEvent ? seedEvent.clientX : window.innerWidth / 2;
      const seedY = seedEvent ? seedEvent.clientY : window.innerHeight / 2;

      const state = {
        x: seedX,
        y: seedY,
        targetX: seedX,
        targetY: seedY,
        visible: false,
        hot: false,
        hotOffTimer: 0,
        prototype: false,
        prototypeLabel: "",
        prototypeHost: null,
        raf: 0,
      };

      const setVisible = (visible) => {
        if (state.visible === visible) return;
        state.visible = visible;
        cursor.classList.toggle("is-visible", visible);
      };

      const setHot = (hot, immediate = false) => {
        if (hot) {
          if (state.hotOffTimer) {
            window.clearTimeout(state.hotOffTimer);
            state.hotOffTimer = 0;
          }
          if (state.hot) return;
          state.hot = true;
          cursor.classList.add("is-hot");
          return;
        }

        if (!state.hot) return;
        if (immediate) {
          if (state.hotOffTimer) {
            window.clearTimeout(state.hotOffTimer);
            state.hotOffTimer = 0;
          }
          state.hot = false;
          cursor.classList.remove("is-hot");
          return;
        }

        // Brief hold prevents flicker across gaps between interactive hit targets.
        if (state.hotOffTimer) return;
        state.hotOffTimer = window.setTimeout(() => {
          state.hotOffTimer = 0;
          state.hot = false;
          cursor.classList.remove("is-hot");
        }, 60);
      };

      const isInteractiveTarget = (target) => {
        if (!(target instanceof Element)) return false;
        return Boolean(target.closest(interactiveSelector));
      };

      const pointerInsideHost = (host, x, y) => {
        const rect = host.getBoundingClientRect();
        return x >= rect.left && x < rect.right && y >= rect.top && y < rect.bottom;
      };

      // The pill belongs to the card's border box. The caption hangs below that
      // box, so leaving the rounded rectangle drops the label even though the
      // caption is still inside the article.
      const prototypeHostFor = (target) => {
        if (!(target instanceof Element)) return null;
        const host = target.closest("[data-cursor-label]");
        if (!host || !pointerInsideHost(host, state.targetX, state.targetY)) return null;
        return host;
      };

      const clearPrototype = () => {
        if (!state.prototype) return;
        state.prototype = false;
        state.prototypeLabel = "";
        state.prototypeHost = null;
        cursor.classList.remove("is-prototype");
      };

      const setPrototype = (target) => {
        if (mobileLayout.matches) {
          clearPrototype();
          return;
        }
        const host = prototypeHostFor(target);
        const label = host ? host.getAttribute("data-cursor-label") || "" : "";
        if (!host || !label) {
          clearPrototype();
          return;
        }
        state.prototypeHost = host;
        if (state.prototypeLabel !== label) {
          state.prototypeLabel = label;
          pillLabel.textContent = label;
        }
        if (state.prototype) return;
        state.prototype = true;
        cursor.classList.add("is-prototype");
      };

      mobileLayout.addEventListener("change", () => {
        if (mobileLayout.matches) clearPrototype();
      });

      const placeCursor = (x, y) => {
        cursor.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      };

      const render = () => {
        // Scrolling moves the card under a stationary pointer and does not
        // always emit a pointermove. Shrink on the frame the pointer leaves.
        if (
          state.prototypeHost &&
          !pointerInsideHost(state.prototypeHost, state.targetX, state.targetY)
        ) {
          clearPrototype();
        }

        const ease = reducedMotion ? 1 : 0.55;
        state.x += (state.targetX - state.x) * ease;
        state.y += (state.targetY - state.y) * ease;
        placeCursor(state.x, state.y);
        state.raf = requestAnimationFrame(render);
      };

      const syncHoverFromPointer = () => {
        if (!state.visible) {
          clearPrototype();
          return;
        }
        const hit = document.elementFromPoint(state.targetX, state.targetY);
        const target = hit instanceof Element ? hit : null;
        // A null hit during a scroll frame is not proof the pointer left.
        if (
          !target &&
          state.prototypeHost &&
          pointerInsideHost(state.prototypeHost, state.targetX, state.targetY)
        ) {
          return;
        }
        setHot(isInteractiveTarget(target));
        setPrototype(target);
      };

      let hoverSyncRaf = 0;
      const scheduleHoverSync = () => {
        if (hoverSyncRaf) return;
        hoverSyncRaf = requestAnimationFrame(() => {
          hoverSyncRaf = 0;
          syncHoverFromPointer();
        });
      };

      const onPointerMove = (event) => {
        if (event.pointerType === "touch") return;
        state.targetX = event.clientX;
        state.targetY = event.clientY;
        if (reducedMotion) {
          state.x = state.targetX;
          state.y = state.targetY;
        }
        setVisible(true);
        setHot(isInteractiveTarget(event.target));
        setPrototype(event.target);
      };

      const onPointerOver = (event) => {
        if (event.pointerType === "touch") return;
        state.targetX = event.clientX;
        state.targetY = event.clientY;
        setHot(isInteractiveTarget(event.target));
        setPrototype(event.target);
      };

      const onPointerDown = (event) => {
        if (event.pointerType === "touch") return;
        state.targetX = event.clientX;
        state.targetY = event.clientY;
        setHot(isInteractiveTarget(event.target));
        setPrototype(event.target);
      };

      const onPointerLeave = () => {
        setVisible(false);
        setHot(false, true);
        setPrototype(null);
      };

      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("pointerover", onPointerOver, { passive: true });
      window.addEventListener("pointerdown", onPointerDown, { passive: true });
      document.documentElement.addEventListener("pointerleave", onPointerLeave, { passive: true });
      window.addEventListener("blur", onPointerLeave);
      window.addEventListener("scroll", scheduleHoverSync, { capture: true, passive: true });
      if (window.visualViewport) {
        window.visualViewport.addEventListener("scroll", scheduleHoverSync, { passive: true });
      }

      placeCursor(state.x, state.y);
      if (seedEvent) {
        setVisible(true);
        setHot(isInteractiveTarget(seedEvent.target));
        setPrototype(seedEvent.target);
      }

      state.raf = requestAnimationFrame(render);
    };

    if (prefersFineCursor()) {
      enableCursor();
      return;
    }

    // Fallback for environments that mis-report pointer media (e.g. remote desktops).
    const onFirstMouse = (event) => {
      if (event.pointerType === "touch") return;
      window.removeEventListener("pointermove", onFirstMouse, true);
      enableCursor(event);
    };
    window.addEventListener("pointermove", onFirstMouse, { passive: true, capture: true });
  };

  mountSiteCursor();

  /* Back to top — case study pages only */
  const mountBackToTop = () => {
    if (!document.body.classList.contains("case-study-page")) return;
    if (document.querySelector(".back-to-top")) return;

    const lastSection = document.querySelector(".case-block--last");
    if (!lastSection) return;

    const nav = document.createElement("nav");
    nav.className = "back-to-top";
    nav.setAttribute("aria-label", "Back to top");

    const link = document.createElement("a");
    link.href = "#top";
    link.textContent = "Back to the top ↑";
    nav.appendChild(link);
    lastSection.appendChild(nav);

    link.addEventListener("click", (event) => {
      event.preventDefault();
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
    });
  };

  mountBackToTop();

  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".site-nav") || document.querySelector(".case-topbar__nav");

  if (toggle && nav) {
    const setMenuOpen = (isOpen) => {
      nav.classList.toggle("is-open", isOpen);
      toggle.setAttribute("aria-expanded", String(isOpen));
      toggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
      toggle.textContent = isOpen ? "Close" : "Menu";
      document.documentElement.classList.toggle("is-nav-open", isOpen);
      const topbarEl = document.querySelector(".case-topbar");
      if (topbarEl && isOpen) topbarEl.classList.remove("is-hidden");
    };

    setMenuOpen(false);

    toggle.addEventListener("click", () => {
      setMenuOpen(!nav.classList.contains("is-open"));
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        if (nav.classList.contains("is-open")) setMenuOpen(false);
      });
    });

    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || !nav.classList.contains("is-open")) return;
      setMenuOpen(false);
      toggle.focus();
    });

    document.addEventListener("click", (event) => {
      if (!nav.classList.contains("is-open")) return;
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (nav.contains(target) || toggle.contains(target)) return;
      setMenuOpen(false);
    });
  }

  /* Sticky top/bottom liquid-glass blur edges */
  ["viewport-top-blur", "viewport-bottom-blur"].forEach((className) => {
    if (document.querySelector(`.${className}`)) return;
    const edge = document.createElement("div");
    edge.className = className;
    edge.setAttribute("aria-hidden", "true");
    document.body.appendChild(edge);
  });

  /* Topbar — hide on scroll down, reveal on scroll up (skip homepage) */
  const topbar = document.querySelector(".case-topbar");
  if (
    topbar &&
    !document.body.classList.contains("portfolio-page") &&
    !document.body.classList.contains("about-page") &&
    !document.body.classList.contains("canvas-page")
  ) {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let lastY = window.scrollY || 0;
    let hidden = false;
    let raf = 0;

    const setHidden = (next) => {
      if (hidden === next) return;
      hidden = next;
      topbar.classList.toggle("is-hidden", hidden);
    };

    const menuOpen = () => {
      const openNav =
        document.querySelector(".case-topbar__nav.is-open") ||
        document.querySelector(".site-nav.is-open");
      return Boolean(openNav);
    };

    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const y = window.scrollY || 0;
        const delta = y - lastY;

        const stickySectionNav = window.matchMedia("(max-width: 1150px)").matches;

        if (stickySectionNav || menuOpen() || y < 24) {
          setHidden(false);
        } else if (delta > 6 && y > 64) {
          setHidden(true);
        } else if (delta < -6) {
          setHidden(false);
        }

        lastY = y;
      });
    };

    if (!reducedMotion) {
      window.addEventListener("scroll", onScroll, { passive: true });
    }
  }

  /* Top bar — sliding glow from logo to active nav item */
  const topNav = document.querySelector(".case-topbar__nav");
  if (topNav) {
    const logo = document.querySelector(".case-topbar__logo");
    const links = Array.from(topNav.querySelectorAll("a"));
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const light = document.createElement("span");
    light.className = "case-topbar__nav-light";
    light.setAttribute("aria-hidden", "true");
    topNav.prepend(light);

    let activeLink = null;
    let travelTimer = null;

    const hashSections = links
      .map((link) => {
        const href = link.getAttribute("href") || "";
        const hashIndex = href.indexOf("#");
        if (hashIndex === -1) return null;
        const id = href.slice(hashIndex + 1);
        const section = document.getElementById(id);
        return section ? { link, section, id } : null;
      })
      .filter(Boolean);

    const isHomePage = hashSections.length > 0;
    const travelDuration = reducedMotion ? 0 : 920;
    const hero = document.querySelector(".portfolio-page .hero");
    const NAV_LIGHT_FROM_KEY = "portfolio-nav-light-from";
    const NAV_LIGHT_TO_KEY = "portfolio-nav-light-to";
    const NAV_ITEM_IDS = ["work", "canvas", "about"];
    let suppressObserver = false;

    const getNavItemId = (link) => {
      if (!link) return "main";
      const index = links.indexOf(link);
      return index >= 0 ? NAV_ITEM_IDS[index] || "main" : "main";
    };

    const findLinkByNavId = (id) => {
      if (!id || id === "main") return null;
      const index = NAV_ITEM_IDS.indexOf(id);
      return index >= 0 ? links[index] || null : null;
    };

    const getLitLink = () => {
      if (activeLink) return activeLink;
      return links.find((item) => item.classList.contains("is-active")) || null;
    };

    const rememberNavTransition = (toLink) => {
      try {
        sessionStorage.setItem(NAV_LIGHT_FROM_KEY, getNavItemId(getLitLink()));
        sessionStorage.setItem(NAV_LIGHT_TO_KEY, toLink ? getNavItemId(toLink) : "main");
      } catch (_) {
        /* ignore storage errors */
      }
    };

    const consumeNavTransition = () => {
      try {
        const fromId = sessionStorage.getItem(NAV_LIGHT_FROM_KEY);
        const toId = sessionStorage.getItem(NAV_LIGHT_TO_KEY);
        sessionStorage.removeItem(NAV_LIGHT_FROM_KEY);
        sessionStorage.removeItem(NAV_LIGHT_TO_KEY);
        return { fromId, toId };
      } catch (_) {
        return { fromId: null, toId: null };
      }
    };

    const leavesCurrentPage = (href) => {
      try {
        const nextUrl = new URL(href, window.location.href);
        const normalize = (path) => {
          const cleaned = path.replace(/\/index\.html$/i, "").replace(/\/$/, "");
          return cleaned || "/";
        };
        return normalize(nextUrl.pathname) !== normalize(window.location.pathname);
      } catch (_) {
        return Boolean(href) && !href.startsWith("#");
      }
    };

    const isAtMain = () => {
      if (!isHomePage) return false;
      if (window.scrollY < 48) return true;
      if (!hero) return window.scrollY < 120;
      const rect = hero.getBoundingClientRect();
      // Stay on "main" while the lamp hero still owns most of the viewport.
      return rect.bottom >= window.innerHeight * 0.55;
    };

    const getWorkLink = () => links.find((link) => getNavItemId(link) === "work") || links[0] || null;
    const getCanvasLink = () => links.find((link) => getNavItemId(link) === "canvas") || null;
    const getAboutLink = () => links.find((link) => getNavItemId(link) === "about") || links[links.length - 1] || null;

    const findBestHashSectionLink = () => {
      if (!hashSections.length) return null;

      const focusY = window.innerHeight * 0.32;
      let best = null;
      let bestDistance = Infinity;

      hashSections.forEach(({ section, link }) => {
        const rect = section.getBoundingClientRect();
        const inView = rect.top < window.innerHeight * 0.72 && rect.bottom > window.innerHeight * 0.18;
        if (!inView) return;

        const anchor = Math.min(Math.max(rect.top, 0), window.innerHeight);
        const distance = Math.abs(anchor - focusY);
        if (distance < bestDistance) {
          bestDistance = distance;
          best = link;
        }
      });

      return best;
    };

    const syncHomeNavFromScroll = ({ animate = true } = {}) => {
      if (!isHomePage || suppressObserver) return;

      if (isAtMain()) {
        if (activeLink) clearActive({ animate });
        return;
      }

      const bestLink = findBestHashSectionLink() || getWorkLink();
      if (bestLink && bestLink !== activeLink) {
        setActiveLink(bestLink, { animate });
      }
    };

    const finishTravel = () => {
      light.classList.remove("is-traveling");
      logo?.classList.remove("is-pulsing");
    };

    const scheduleTravelEnd = () => {
      clearTimeout(travelTimer);
      travelTimer = setTimeout(finishTravel, travelDuration);
    };

    const getLinkRect = (link) => {
      const navRect = topNav.getBoundingClientRect();
      const linkRect = link.getBoundingClientRect();
      const padX = 10;
      const padY = 6;
      return {
        left: linkRect.left - navRect.left - padX,
        top: linkRect.top - navRect.top - padY,
        width: linkRect.width + padX * 2,
        height: linkRect.height + padY * 2,
      };
    };

    const getLogoRect = () => {
      if (!logo) return null;
      const navRect = topNav.getBoundingClientRect();
      const logoRect = logo.getBoundingClientRect();
      const size = logoRect.width;

      return {
        left: logoRect.left - navRect.left + logoRect.width / 2 - size / 2,
        top: logoRect.top - navRect.top + logoRect.height / 2 - size / 2,
        width: size,
        height: size,
      };
    };

    const placeLight = (rect, { animate = true, traveling = false } = {}) => {
      if (!rect) return;

      if (!animate || reducedMotion) {
        light.style.transition = "none";
      } else {
        light.style.transition = "";
      }

      light.classList.toggle("is-traveling", traveling);
      light.style.left = `${rect.left}px`;
      light.style.top = `${rect.top}px`;
      light.style.width = `${rect.width}px`;
      light.style.height = `${rect.height}px`;
      light.classList.add("is-visible");

      if (!animate || reducedMotion) {
        requestAnimationFrame(() => {
          light.style.transition = "";
        });
      }
    };

    const slideBetweenRects = (fromRect, toRect, { hideAfter = false } = {}) => {
      if (!fromRect || !toRect) return;

      if (reducedMotion) {
        if (hideAfter) {
          parkLightAtLogo();
          hideLight({ animate: false });
        } else {
          placeLight(toRect, { animate: false });
        }
        return;
      }

      clearTimeout(travelTimer);
      finishTravel();
      light.style.transition = "none";
      placeLight(fromRect, { animate: false });
      light.classList.add("is-visible");
      void light.offsetWidth;
      light.style.transition = "";
      placeLight(toRect, { animate: true, traveling: true });
      scheduleTravelEnd();

      if (hideAfter) {
        clearTimeout(travelTimer);
        travelTimer = setTimeout(() => {
          finishTravel();
          hideLight({ animate: true });
          parkLightAtLogo();
        }, travelDuration);
      }
    };

    const applyLinkState = (link) => {
      links.forEach((item) => {
        const isActive = item === link;
        item.classList.toggle("is-active", isActive);
        if (isActive) item.setAttribute("aria-current", "page");
        else item.removeAttribute("aria-current");
      });
    };

    const parkLightAtLogo = () => {
      const logoRect = getLogoRect();
      if (!logoRect) return;
      light.style.transition = "none";
      light.style.left = `${logoRect.left}px`;
      light.style.top = `${logoRect.top}px`;
      light.style.width = `${logoRect.width}px`;
      light.style.height = `${logoRect.height}px`;
      requestAnimationFrame(() => {
        light.style.transition = "";
      });
    };

    const hideLight = ({ animate = true } = {}) => {
      clearTimeout(travelTimer);
      finishTravel();

      if (!animate || reducedMotion) {
        light.style.transition = "none";
      }

      light.classList.remove("is-visible");

      if (!animate || reducedMotion) {
        requestAnimationFrame(() => {
          light.style.transition = "";
        });
      }
    };

    const clearActive = ({ animate = true } = {}) => {
      const lit = getLitLink();
      const fromRect = lit ? getLinkRect(lit) : null;

      links.forEach((item) => {
        item.classList.remove("is-active");
        item.removeAttribute("aria-current");
      });
      activeLink = null;

      const logoRect = getLogoRect();
      if (!logoRect) {
        hideLight({ animate });
        return;
      }

      const wasVisible = light.classList.contains("is-visible");

      if (animate && !reducedMotion && wasVisible && fromRect) {
        logo.classList.add("is-pulsing");
        slideBetweenRects(fromRect, logoRect, { hideAfter: true });
      } else {
        parkLightAtLogo();
        hideLight({ animate: false });
      }
    };

    const setActiveLink = (link, { animate = true, fromLink = null } = {}) => {
      if (!link || !links.includes(link)) return;

      // Same link: keep styles/glow geometry in sync (e.g. on resize).
      if (link === activeLink) {
        applyLinkState(link);
        placeLight(getLinkRect(link), { animate: false });
        return;
      }

      const previousActive = activeLink;
      const wasVisible = light.classList.contains("is-visible");
      const shouldAnimate = animate && !reducedMotion;
      const targetRect = getLinkRect(link);
      const originLink = fromLink && links.includes(fromLink) ? fromLink : null;

      applyLinkState(link);
      activeLink = link;
      clearTimeout(travelTimer);

      if (wasVisible && previousActive && shouldAnimate) {
        finishTravel();
        slideBetweenRects(getLinkRect(previousActive), targetRect);
        return;
      }

      if (!wasVisible) {
        if (originLink && originLink !== link && shouldAnimate) {
          finishTravel();
          slideBetweenRects(getLinkRect(originLink), targetRect);
          return;
        }

        const logoRect = getLogoRect();
        if (logoRect && shouldAnimate && !originLink) {
          logo.classList.add("is-pulsing");
          slideBetweenRects(logoRect, targetRect);
          return;
        }

        finishTravel();
        placeLight(targetRect, { animate: false });
        return;
      }

      finishTravel();
      placeLight(targetRect, { animate: shouldAnimate, traveling: shouldAnimate });
      if (shouldAnimate) scheduleTravelEnd();
    };

    const resolveLinkFromLocation = () => {
      const path = window.location.pathname.replace(/\/$/, "") || "/";
      const hash = window.location.hash;

      if (/\/about(\/|$)/.test(path)) {
        return getAboutLink();
      }

      if (/\/canvas(\/|$)/.test(path)) {
        return getCanvasLink() || links.find((link) => link.hasAttribute("aria-current")) || null;
      }

      // Case studies and other work detail pages always illuminate Work.
      if (/\/case-studies(\/|$)/.test(path)) {
        return getWorkLink();
      }

      if (hash) {
        const hashLink = links.find((link) => {
          const href = link.getAttribute("href") || "";
          return href.includes(hash);
        });
        if (hashLink) return hashLink;
      }

      if (isHomePage) {
        if (isAtMain()) return null;
        return findBestHashSectionLink() || getWorkLink();
      }

      return (
        links.find((link) => link.hasAttribute("aria-current")) ||
        getWorkLink()
      );
    };

    links.forEach((link) => {
      link.addEventListener("click", (event) => {
        const href = link.getAttribute("href") || "";
        const isHashOnly = href.startsWith("#");
        const hashIndex = href.indexOf("#");
        const isSamePageHash = hashIndex !== -1 && !href.startsWith("http");
        const navigatesAway = leavesCurrentPage(href);

        // The canvas page is served at /canvas (no trailing slash). A same-folder
        // link such as "index.html" then resolves to the site root and sends
        // the visitor home. Clicking Canvas while already here should load the
        // canvas page again, the same way arriving from another page does.
        if (
          document.body.classList.contains("canvas-page") &&
          getNavItemId(link) === "canvas"
        ) {
          event.preventDefault();
          try {
            sessionStorage.setItem("canvas-nav-reset", "1");
          } catch (_) {
            /* ignore storage errors */
          }
          // Set before the reload so the next document does not restore the
          // expanded gallery's scroll position.
          if ("scrollRestoration" in history) history.scrollRestoration = "manual";
          window.location.reload();
          return;
        }

        if (navigatesAway) {
          rememberNavTransition(link);
        }

        if (isHashOnly || (isSamePageHash && !href.includes("about"))) {
          const id = isHashOnly ? href.slice(1) : href.slice(hashIndex + 1);
          const target = document.getElementById(id);
          if (target) {
            event.preventDefault();
            target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
            history.replaceState(null, "", `#${id}`);
          }
        }

        if (activeLink === link || navigatesAway) return;

        setActiveLink(link, { animate: true });
      });
    });

    window.addEventListener("resize", () => {
      if (activeLink) {
        setActiveLink(activeLink, { animate: false });
      } else {
        parkLightAtLogo();
      }
    });

    if (logo) {
      logo.addEventListener("click", (event) => {
        const lit = getLitLink();
        const hasGlow = Boolean(lit) || light.classList.contains("is-visible");
        if (!hasGlow) return;

        const homeHref = logo.getAttribute("href");
        if (!homeHref) return;

        event.preventDefault();

        // Any non-home page with an active glow (Canvas, About, case studies, …)
        // should clear the glow, then actually go home.
        if (!isHomePage) {
          rememberNavTransition(null);
          clearActive({ animate: true });
          window.setTimeout(() => {
            window.location.href = homeHref;
          }, reducedMotion ? 0 : travelDuration);
          return;
        }

        suppressObserver = true;
        clearActive({ animate: true });
        if (hero) {
          hero.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
        } else {
          window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
        }
        history.replaceState(null, "", window.location.pathname + window.location.search);
        window.setTimeout(() => {
          suppressObserver = false;
        }, reducedMotion ? 0 : travelDuration + 250);
      });
    }

    const bootstrapNavLight = () => {
      parkLightAtLogo();

      const initial = resolveLinkFromLocation();
      const { fromId, toId } = consumeNavTransition();
      const previousLink = fromId && fromId !== "main" ? findLinkByNavId(fromId) : null;
      const destinationMatches =
        !toId || toId === "main" || (initial && getNavItemId(initial) === toId);

      if (
        initial &&
        previousLink &&
        previousLink !== initial &&
        destinationMatches &&
        !reducedMotion
      ) {
        applyLinkState(initial);
        activeLink = initial;
        slideBetweenRects(getLinkRect(previousLink), getLinkRect(initial));
      } else if (!initial && previousLink && toId === "main" && !reducedMotion) {
        const logoRect = getLogoRect();
        if (logoRect) {
          slideBetweenRects(getLinkRect(previousLink), logoRect, { hideAfter: true });
        } else {
          clearActive({ animate: false });
        }
      } else if (initial) {
        setActiveLink(initial, { animate: false });
      } else {
        clearActive({ animate: false });
      }
    };

    requestAnimationFrame(() => {
      requestAnimationFrame(bootstrapNavLight);
    });

    // Home page: keep the moving glow locked to the section in view.
    // Scroll-based detection is used because tall sections make IntersectionObserver
    // ratios too small to cross a fixed threshold reliably.
    if (isHomePage && hashSections.length) {
      let scrollRaf = 0;
      const onScrollOrResize = () => {
        if (scrollRaf) return;
        scrollRaf = requestAnimationFrame(() => {
          scrollRaf = 0;
          syncHomeNavFromScroll({ animate: true });
        });
      };

      window.addEventListener("scroll", onScrollOrResize, { passive: true });
      window.addEventListener("resize", onScrollOrResize);

      if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(
          () => syncHomeNavFromScroll({ animate: true }),
          {
            rootMargin: "-18% 0px -45% 0px",
            threshold: [0, 0.01, 0.05, 0.1, 0.2, 0.35, 0.5, 0.75, 1],
          }
        );
        hashSections.forEach(({ section }) => observer.observe(section));
        if (hero) observer.observe(hero);
      }

      // Reconcile once after layout settles (images/fonts can shift scroll position).
      window.setTimeout(() => syncHomeNavFromScroll({ animate: false }), 120);
    }
  }

  /* Case study — sticky side nav highlights section in view */
  const sidebar = document.querySelector(".case-sidebar");
  if (sidebar) {
    const links = Array.from(sidebar.querySelectorAll(".case-sidebar__link"));
    const sections = links
      .map((link) => {
        const id = link.getAttribute("href")?.slice(1);
        const section = id ? document.getElementById(id) : null;
        return section ? { link, section } : null;
      })
      .filter(Boolean);

    let currentId = "";

    const setActive = (id) => {
      if (currentId === id) return;
      currentId = id;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      links.forEach((link) => {
        const isActive = link.getAttribute("href") === `#${id}`;
        link.classList.toggle("is-active", isActive);
        if (isActive) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");

        if (isActive && sidebar.scrollWidth > sidebar.clientWidth + 1) {
          const targetLeft = link.offsetLeft - (sidebar.clientWidth - link.offsetWidth) / 2;
          sidebar.scrollTo({
            left: Math.max(0, targetLeft),
            behavior: reduceMotion ? "auto" : "smooth",
          });
        }
      });
    };

    let scrollLock = false;
    let scrollGen = 0;

    const sectionAtMarker = () => {
      const sticky = window.matchMedia("(max-width: 1150px)").matches;
      const line = sticky
        ? sidebar.getBoundingClientRect().bottom + 12
        : window.innerHeight * 0.33;
      let current = sections[0].section.id;
      sections.forEach(({ section }) => {
        if (section.getBoundingClientRect().top <= line) current = section.id;
      });
      return current;
    };

    const syncFromScroll = () => {
      if (scrollLock || !sections.length) return;
      setActive(sectionAtMarker());
    };

    if (sections.length && window.matchMedia("(max-width: 1150px)").matches) {
      window.addEventListener("scroll", syncFromScroll, { passive: true });
      syncFromScroll();
    } else if (sections.length && "IntersectionObserver" in window) {
      const visible = new Map();

      const observer = new IntersectionObserver(
        (entries) => {
          if (scrollLock) return;
          entries.forEach((entry) => {
            visible.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
          });

          let bestId = sections[0].section.id;
          let bestRatio = -1;

          sections.forEach(({ section }) => {
            const ratio = visible.get(section.id) ?? 0;
            if (ratio > bestRatio) {
              bestRatio = ratio;
              bestId = section.id;
            }
          });

          setActive(bestId);
        },
        {
          rootMargin: "-20% 0px -55% 0px",
          threshold: [0, 0.1, 0.25, 0.5, 0.75, 1],
        }
      );

      sections.forEach(({ section }) => observer.observe(section));
    }

    links.forEach((link) => {
      link.addEventListener("click", (e) => {
        const id = link.getAttribute("href")?.slice(1);
        const target = id ? document.getElementById(id) : null;
        if (!target) return;
        e.preventDefault();
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const gen = ++scrollGen;
        scrollLock = true;
        currentId = "";
        setActive(id);
        target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });

        let releaseTimer = 0;
        const release = () => {
          if (gen !== scrollGen || !scrollLock) return;
          scrollLock = false;
          window.clearTimeout(releaseTimer);
          syncFromScroll();
        };
        if ("onscrollend" in window) {
          window.addEventListener("scrollend", release, { once: true });
        }
        releaseTimer = window.setTimeout(release, reduceMotion ? 80 : 1200);
      });
    });
  }

  /* Case studies — reveal direct section children as quick, grouped views */
  const caseStudyPages = document.querySelectorAll(".case-study-page");
  caseStudyPages.forEach((caseStudyPage) => {
    const revealItems = [];

    caseStudyPage.querySelectorAll(".case-block").forEach((section) => {
      Array.from(section.children).forEach((item, index) => {
        if (item.matches("script, style")) return;

        item.classList.add("case-reveal-item");
        item.style.setProperty(
          "--case-reveal-delay",
          `${Math.min(index * 45, 180)}ms`
        );
        revealItems.push(item);
      });
    });

    if (!revealItems.length) return;
    caseStudyPage.classList.add("has-case-reveals");

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const revealAll = () => revealItems.forEach((item) => item.classList.add("is-inview"));

    if (reducedMotion || !("IntersectionObserver" in window)) {
      revealAll();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-inview");
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.05,
        rootMargin: "0px 0px -10% 0px",
      }
    );

    revealItems.forEach((item) => observer.observe(item));
  });

  /* CueTurn narrowing visual — dim countdown form only once explicitness is fully in view */
  document.querySelectorAll(".cueturn-narrow").forEach((block) => {
    const bottomRow = block.querySelector(".cueturn-ds__card:last-child");
    if (!bottomRow) return;

    const update = () => {
      const rect = bottomRow.getBoundingClientRect();
      const vh = window.innerHeight;
      const fullyInView =
        rect.height > 0 && rect.top >= -1 && rect.bottom <= vh + 1;
      block.classList.toggle("is-bottom-active", fullyInView);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
  });

  /* CueTurn design-space tabs */
  document.querySelectorAll("[data-cueturn-ds]").forEach((root) => {
    const tabs = Array.from(root.querySelectorAll("[data-tab]"));
    const panels = Array.from(root.querySelectorAll("[data-panel]"));
    const clock = root.querySelector("#cueturn-ds-clock");
    const keys = tabs.map((tab) => tab.dataset.tab);
    const DUR = 7000;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let auto = !reduceMotion;
    let timer = null;
    let inView = true;
    let index = Math.max(0, keys.indexOf("notif"));

    const restartClock = () => {
      if (!clock) return;
      clock.innerHTML = "";
      if (!auto || reduceMotion) return;
      const fill = document.createElement("div");
      fill.className = "cueturn-am__clock-fill";
      fill.style.background = "rgb(30, 30, 30)";
      fill.style.animationDuration = DUR + "ms";
      clock.appendChild(fill);
    };

    const show = (key) => {
      index = Math.max(0, keys.indexOf(key));
      tabs.forEach((tab) => {
        const on = tab.dataset.tab === key;
        tab.setAttribute("aria-selected", on ? "true" : "false");
        tab.tabIndex = on ? 0 : -1;
      });
      panels.forEach((panel) => {
        const on = panel.dataset.panel === key;
        panel.hidden = !on;
      });
      restartClock();
    };

    const schedule = () => {
      clearTimeout(timer);
      if (!auto || !inView || reduceMotion || !keys.length) return;
      timer = setTimeout(() => {
        show(keys[(index + 1) % keys.length]);
        schedule();
      }, DUR);
    };

    const jump = (key) => {
      inView = true;
      show(key);
      schedule();
    };

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => jump(tab.dataset.tab));
    });

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        inView = entries.some((entry) => entry.isIntersecting);
        if (inView) {
          restartClock();
          schedule();
        } else {
          clearTimeout(timer);
        }
      }, { threshold: 0, rootMargin: "80px" });
      io.observe(root);
    }

    show(keys[index] || "notif");
    schedule();
  });

  /* Scroll-triggered videos — replay from start each time they enter view */
  const scrollVideos = document.querySelectorAll(".case-scroll-video__media");
  if (scrollVideos.length && "IntersectionObserver" in window) {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!reducedMotion) {
      scrollVideos.forEach((video) => {
        const observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                video.currentTime = 0;
                video.play().catch(() => {});
              } else {
                video.pause();
                video.currentTime = 0;
              }
            });
          },
          { threshold: 0.35 }
        );

        observer.observe(video);
      });
    }
  }

  /* AutoInvent insight cards — fade in one by one when the stack enters view */
  const insightStacks = document.querySelectorAll(".ps-structure__insights--staggered");
  if (insightStacks.length) {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    insightStacks.forEach((stack) => {
      const reveal = () => stack.classList.add("is-inview");

      if (reducedMotion || !("IntersectionObserver" in window)) {
        reveal();
        return;
      }

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            reveal();
            observer.unobserve(stack);
          });
        },
        { threshold: 0.2, rootMargin: "0px 0px -8% 0px" }
      );

      observer.observe(stack);
    });
  }

  /* Project cover videos — muted autoplay/replay without controls */
  const coverVideos = Array.from(
    document.querySelectorAll(
      ".portfolio-page .work-card__image video, .case-hero-image--video"
    )
  ).filter((video) => !video.closest(".woven-cover"));

  if (coverVideos.length) {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mobileQuery = window.matchMedia("(max-width: 768px), (hover: none) and (pointer: coarse)");
    const isMobile = () => mobileQuery.matches;

    const isCueTurnCover = (video) =>
      video.classList.contains("work-card__cover-video--cueturn") ||
      video.classList.contains("case-hero-image--cueturn-cover");

    const getLoopStart = (video) => {
      const start = Number(video.getAttribute("data-loop-start"));
      return Number.isFinite(start) && start > 0 ? start : 0;
    };

    const setCurrentTime = (video, time) => {
      try {
        video.currentTime = time;
      } catch {
        /* Ignore seek failures while media is loading. */
      }
    };

    const tryPlay = (video) => {
      // CueTurn covers are intentionally continuous demos, including when the
      // user's reduced-motion preference is enabled.
      if (reducedMotion && !isCueTurnCover(video)) {
        video.pause();
        return;
      }

      const playAttempt = video.play();
      if (playAttempt && typeof playAttempt.catch === "function") {
        playAttempt.catch(() => {});
      }
    };

    const replayCover = (video) => {
      setCurrentTime(video, getLoopStart(video));
      tryPlay(video);
    };

    const prepareCover = (video) => {
      video.autoplay = true;
      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;
      video.setAttribute("autoplay", "");
      video.setAttribute("muted", "");
      video.setAttribute("playsinline", "");
      video.setAttribute("webkit-playsinline", "");
      video.removeAttribute("controls");
      video.controls = false;
      // CueTurn starts at its countdown frame and therefore uses the
      // explicit replay handler below instead of native looping to time 0.
      video.loop = getLoopStart(video) === 0;
    };

    coverVideos.forEach((video) => {
      prepareCover(video);

      const loopStart = getLoopStart(video);
      if (loopStart > 0) {
        const seekToLoopStart = () => {
          if (!Number.isFinite(video.duration) || video.duration <= loopStart) return;
          setCurrentTime(video, loopStart);
        };

        if (video.readyState >= 1) {
          seekToLoopStart();
        } else {
          video.addEventListener("loadedmetadata", seekToLoopStart, { once: true });
        }

        // Catch the boundary before browsers that skip the ended event.
        video.addEventListener(
          "timeupdate",
          () => {
            if (!Number.isFinite(video.duration)) return;
            if (video.currentTime >= video.duration - 0.2) replayCover(video);
          },
          { passive: true }
        );
      }

      video.addEventListener(
        "ended",
        () => {
          if (reducedMotion && !isCueTurnCover(video)) return;
          replayCover(video);
        },
        { passive: true }
      );

      const requestPlay = () => {
        if (video.ended) {
          replayCover(video);
        } else {
          tryPlay(video);
        }
      };

      // Kick playback once media can play (helps iOS after first paint), and
      // keep retrying if the first autoplay attempt races media loading.
      if (video.readyState >= 2) {
        requestPlay();
      } else {
        video.addEventListener("loadeddata", requestPlay);
        video.addEventListener("canplay", requestPlay);
      }
    });

    // On mobile, retry visible covers after browser pauses them. Do not
    // intentionally pause offscreen covers: every homepage cover should keep
    // its autoplay/replay behavior available as the user moves through Work.
    if ("IntersectionObserver" in window) {
      const coverObserver = new IntersectionObserver(
        (entries) => {
          if (!isMobile()) return;
          entries.forEach((entry) => {
            const video = entry.target;
            if (reducedMotion && !isCueTurnCover(video)) return;
            if (entry.isIntersecting) {
              if (video.paused || video.ended) {
                replayCover(video);
              } else {
                tryPlay(video);
              }
            }
          });
        },
        { threshold: 0.2 }
      );

      coverVideos.forEach((video) => coverObserver.observe(video));
    }

    // Resume after tab visibility / bfcache restores (common mobile pause).
    const resumeVisibleCovers = () => {
      if (document.hidden) return;
      coverVideos.forEach((video) => {
        if (reducedMotion && !isCueTurnCover(video)) return;
        const rect = video.getBoundingClientRect();
        const inView =
          rect.bottom > 0 &&
          rect.top < (window.innerHeight || document.documentElement.clientHeight);
        if (inView) {
          if (video.ended) replayCover(video);
          else tryPlay(video);
        }
      });
    };

    document.addEventListener("visibilitychange", resumeVisibleCovers);
    window.addEventListener("pageshow", resumeVisibleCovers);
  }

  /* Woven cover — the logo draws in over the side gradients, fades to white,
     then the existing flow recording takes over and loops. */
  document.querySelectorAll(".woven-cover").forEach((cover) => {
    const logo = cover.querySelector(".woven-cover__logo");
    const flow = cover.querySelector(".woven-cover__video");
    if (!logo || !flow) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const prepare = (video) => {
      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;
      video.autoplay = false;
      video.removeAttribute("autoplay");
      video.setAttribute("muted", "");
      video.setAttribute("playsinline", "");
      video.setAttribute("webkit-playsinline", "");
      video.removeAttribute("controls");
      video.controls = false;
      video.loop = false;
    };

    prepare(logo);
    prepare(flow);
    flow.loop = true;
    logo.playbackRate = 1;

    const demoRate = Number(flow.getAttribute("data-playback-rate"));
    // Optional faster window in source seconds, "start-end@rate".
    // 4.85–9.35s is the "Why this book…" textbox being typed.
    const playbackBurst = (() => {
      const raw = flow.getAttribute("data-playback-burst");
      if (!raw) return null;
      const match = raw.trim().match(
        /^(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)@(\d+(?:\.\d+)?)$/
      );
      if (!match) return null;
      const start = Number(match[1]);
      const end = Number(match[2]);
      const rate = Number(match[3]);
      if (!(end > start) || !(rate > 0)) return null;
      return { start, end, rate };
    })();

    const rateForTime = (time) => {
      if (
        playbackBurst &&
        time >= playbackBurst.start &&
        time < playbackBurst.end
      ) {
        return playbackBurst.rate;
      }
      return demoRate;
    };

    const applyDemoRate = () => {
      const next = rateForTime(flow.currentTime || 0);
      if (!Number.isFinite(next) || next <= 0) return;
      if (Math.abs(flow.playbackRate - next) > 0.01) flow.playbackRate = next;
    };

    let burstWatchArmed = false;
    const armBurstWatch = () => {
      if (burstWatchArmed || typeof flow.requestVideoFrameCallback !== "function") return;
      burstWatchArmed = true;
      flow.requestVideoFrameCallback(() => {
        burstWatchArmed = false;
        applyDemoRate();
        if (!flow.paused && !flow.ended) armBurstWatch();
      });
    };

    applyDemoRate();
    flow.addEventListener("loadedmetadata", applyDemoRate);
    flow.addEventListener("seeked", applyDemoRate);
    flow.addEventListener("timeupdate", applyDemoRate);
    flow.addEventListener("play", () => {
      applyDemoRate();
      armBurstWatch();
    });
    armBurstWatch();

    const play = (video) => {
      if (video === flow) applyDemoRate();
      const attempt = video.play();
      if (attempt && typeof attempt.catch === "function") attempt.catch(() => {});
    };

    if (reducedMotion) {
      cover.classList.add("is-flow");
      try {
        flow.currentTime = 0;
      } catch {
        /* Media may still be loading. */
      }
      flow.pause();
      return;
    }

    let phase = "logo";

    const fadeMs = () => {
      const seconds = Number.parseFloat(
        getComputedStyle(cover).getPropertyValue("--woven-fade")
      );
      return Number.isFinite(seconds) ? seconds * 1000 + 40 : 890;
    };

    const showFlow = () => {
      if (phase === "flow") return;
      phase = "flow";
      try {
        flow.currentTime = 0;
      } catch {
        /* Ignore seek failures while media is loading. */
      }
      play(flow);
      cover.classList.add("is-flow");
      cover.classList.remove("is-washing");
    };

    const fadeToWhite = () => {
      if (phase !== "logo") return;
      phase = "washing";
      cover.classList.add("is-washing");
      window.setTimeout(showFlow, fadeMs());
    };

    logo.addEventListener("ended", fadeToWhite);
    logo.addEventListener("error", fadeToWhite);

    const inView = () => {
      const rect = cover.getBoundingClientRect();
      const viewport = window.innerHeight || document.documentElement.clientHeight;
      const visible = Math.min(rect.bottom, viewport) - Math.max(rect.top, 0);
      return visible > Math.min(rect.height, viewport) * 0.35;
    };

    const syncPlayback = () => {
      if (document.hidden) return;
      if (phase === "flow") {
        if (flow.paused || flow.ended) play(flow);
        return;
      }
      if (phase !== "logo") return;
      if (inView()) play(logo);
      else logo.pause();
    };

    logo.addEventListener("canplay", syncPlayback);
    flow.addEventListener("canplay", syncPlayback);

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(syncPlayback, {
        threshold: [0, 0.35, 0.6],
      });
      observer.observe(cover);
    }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden && phase === "logo") {
        logo.pause();
        return;
      }
      syncPlayback();
    });
    window.addEventListener("pageshow", syncPlayback);
    syncPlayback();
  });

  /* About page — blur-fade like the home work grid. The photo row sharpens left to right. */
  const aboutRoot = document.querySelector(".about-page");
  if (aboutRoot) {
    const aboutItems = Array.from(
      aboutRoot.querySelectorAll(".about-greeting, .about-bio, .about-media, .about-carousel")
    );
    const aboutReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (aboutItems.length && !aboutReducedMotion && document.documentElement.classList.contains("about-reveal")) {
      const reveal = (item) => {
        if (item.classList.contains("about-carousel")) {
          item.querySelectorAll(".about-carousel__card").forEach((card, index) => {
            card.style.setProperty("--about-card-index", String(index));
          });
        }
        item.classList.add("is-in");
      };
      if ("IntersectionObserver" in window) {
        const aboutObserver = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            aboutObserver.unobserve(entry.target);
            /* Paint the blurred state before the transition starts. */
            requestAnimationFrame(() => {
              requestAnimationFrame(() => reveal(entry.target));
            });
          });
        }, { threshold: 0.08, rootMargin: "0px 0px -72px 0px" });
        aboutItems.forEach((item) => aboutObserver.observe(item));
      } else {
        aboutItems.forEach(reveal);
      }
    }
  }

  /* About intro video — loop continuously (still freeze for reduced motion) */
  const aboutVideo = document.querySelector(".about-media__video");
  if (aboutVideo) {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    aboutVideo.muted = true;
    aboutVideo.defaultMuted = true;
    aboutVideo.playsInline = true;
    aboutVideo.playbackRate = 1;
    aboutVideo.loop = !reducedMotion;
    if (reducedMotion) {
      aboutVideo.removeAttribute("loop");
    } else {
      aboutVideo.setAttribute("loop", "");
    }

    const tryPlay = () => {
      const playAttempt = aboutVideo.play();
      if (playAttempt && typeof playAttempt.catch === "function") {
        playAttempt.catch(() => {});
      }
    };

    const freezeOnLastFrame = () => {
      aboutVideo.pause();
      if (!Number.isFinite(aboutVideo.duration) || aboutVideo.duration <= 0) return;
      try {
        aboutVideo.currentTime = Math.max(0, aboutVideo.duration - 0.05);
      } catch (_) {
        /* ignore seek errors before metadata is ready */
      }
    };

    if (reducedMotion) {
      const holdStill = () => freezeOnLastFrame();
      if (aboutVideo.readyState >= 1) holdStill();
      else aboutVideo.addEventListener("loadedmetadata", holdStill, { once: true });
    } else {
      tryPlay();
    }
  }

  /* About photo carousel — infinite drift with viewport-relative arc */
  const aboutCarousel = document.querySelector("[data-about-carousel]");
  if (aboutCarousel) {
    const track = aboutCarousel.querySelector(".about-carousel__track");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const originals = Array.from(track.children);

    originals.forEach((card) => {
      track.appendChild(card.cloneNode(true));
    });

    const applyArc = () => {
      const cards = track.querySelectorAll(".about-carousel__card");
      const centerX = window.innerWidth / 2;
      const radius = Math.max(720, window.innerWidth * 0.72);

      cards.forEach((card) => {
        const rect = card.getBoundingClientRect();
        const dx = rect.left + rect.width / 2 - centerX;
        const angle = Math.max(-0.62, Math.min(0.62, dx / radius));
        const drop = (1 - Math.cos(angle)) * Math.min(168, window.innerWidth * 0.12);
        const tilt = angle * 38;
        card.style.transform = `translateY(${drop}px) rotate(${tilt}deg)`;
      });
    };

    applyArc();

    const measureLoop = () => {
      const styles = window.getComputedStyle(track);
      const gap = Number.parseFloat(styles.columnGap || styles.gap) || 0;
      return originals.reduce((sum, card, index) => {
        return sum + card.getBoundingClientRect().width + (index < originals.length - 1 ? gap : 0);
      }, 0) + gap;
    };

    window.addEventListener("resize", applyArc);
    track.querySelectorAll("img").forEach((img) => {
      if (!img.complete) img.addEventListener("load", applyArc, { once: true });
    });

    if (!reducedMotion) {
      let offset = 0;
      let lastTime = performance.now();
      let loopWidth = measureLoop();

      const measure = () => {
        loopWidth = measureLoop();
      };

      measure();
      window.addEventListener("resize", measure);
      track.querySelectorAll("img").forEach((img) => {
        if (!img.complete) img.addEventListener("load", measure, { once: true });
      });

      const tick = (now) => {
        const delta = Math.min(48, now - lastTime);
        lastTime = now;
        if (loopWidth > 0) {
          offset += delta * 0.038;
          if (offset >= loopWidth) offset -= loopWidth;
          track.style.transform = `translate3d(${-offset}px, 0, 0)`;
        }
        applyArc();
        requestAnimationFrame(tick);
      };

      requestAnimationFrame(tick);
    }
  }

  /* Optional playback-rate overrides for cover / demo videos.
     The Woven cover sets its own rate, including a faster typing window. */
  document.querySelectorAll("video[data-playback-rate]").forEach((video) => {
    if (video.closest(".woven-cover")) return;
    const rate = Number(video.getAttribute("data-playback-rate"));
    if (!Number.isFinite(rate) || rate <= 0) return;
    const applyRate = () => {
      video.playbackRate = rate;
    };
    applyRate();
    video.addEventListener("loadedmetadata", applyRate);
    video.addEventListener("play", applyRate);
  });

  /* Social Listening notifications — staggered slide-fade on scroll */
  const notifStacks = document.querySelectorAll(".case-quotes--staggered");
  if (notifStacks.length) {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    notifStacks.forEach((stack) => {
      const reveal = () => stack.classList.add("is-inview");

      if (reducedMotion || !("IntersectionObserver" in window)) {
        reveal();
        return;
      }

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            reveal();
            observer.unobserve(stack);
          });
        },
        { threshold: 0.25, rootMargin: "0px 0px -6% 0px" }
      );

      observer.observe(stack);
    });
  }

  /* Scroll-triggered Lottie — slide in and play when entering view */
  const scrollLotties = document.querySelectorAll("[data-scroll-lottie]");
  if (scrollLotties.length) {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const loadLottie = () =>
      new Promise((resolve, reject) => {
        if (window.lottie) {
          resolve(window.lottie);
          return;
        }
        const script = document.createElement("script");
        script.src = "https://cdnjs.cloudflare.com/ajax/libs/lottie-web/5.12.2/lottie.min.js";
        script.async = true;
        script.onload = () => resolve(window.lottie);
        script.onerror = reject;
        document.head.appendChild(script);
      });

    loadLottie()
      .then((lottie) => {
        scrollLotties.forEach((host) => {
          const stage = host.querySelector(".case-lottie-break__stage");
          const src = host.getAttribute("data-lottie-src");
          if (!stage || !src) return;

          const animation = lottie.loadAnimation({
            container: stage,
            renderer: "svg",
            loop: true,
            autoplay: false,
            path: src,
          });

          const reveal = () => {
            host.classList.add("is-inview");
            animation.play();
          };

          if (reducedMotion || !("IntersectionObserver" in window)) {
            reveal();
            return;
          }

          const observer = new IntersectionObserver(
            (entries) => {
              entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                reveal();
                observer.unobserve(host);
              });
            },
            { threshold: 0.4, rootMargin: "0px 0px -8% 0px" }
          );

          observer.observe(host);
        });
      })
      .catch(() => {
        scrollLotties.forEach((host) => host.classList.add("is-inview"));
      });
  }

  /* Home landing — blur-fade the first view on arrival, before scroll or the lamp pull. */
  if (document.documentElement.classList.contains("landing-reveal")) {
    const landingReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const landingRoot = document.documentElement;
    if (landingReduced) {
      landingRoot.classList.remove("landing-reveal");
    } else {
      const stage = document.querySelector(".lamp-hero__stage");
      let settled = false;
      const settle = () => {
        if (settled) return;
        settled = true;
        landingRoot.classList.remove("landing-reveal", "is-landed");
      };

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          landingRoot.classList.add("is-landed");
          if (!stage) {
            window.setTimeout(settle, 1100);
            return;
          }
          const onEnd = (event) => {
            if (event.target !== stage || event.propertyName !== "filter") return;
            stage.removeEventListener("transitionend", onEnd);
            settle();
          };
          stage.addEventListener("transitionend", onEnd);
          window.setTimeout(settle, 1600);
        });
      });
    }
  }

  /* Home lamp hero — first scroll lights the room; the pull chain owns the reset. */
  const lampHero = document.querySelector(".lamp-hero");
  const lampPull = document.getElementById("lamp-pull");
  if (lampHero) {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = document.querySelector(".portfolio-page") || document.documentElement;
    const state = {
      target: 0,
      current: 0,
      /* "scroll" is the dark landing. "hold" keeps the lamp put. */
      mode: "scroll",
    };
    /* Scroll position when a pull started the trip home, so a downward flick can cancel it. */
    let resetAnchorY = null;

    /* Flip lit after a short scroll — no long progressive blend */
    const SCROLL_ON_PX = 32;
    const SCROLL_OFF_PX = 12;

    const getScrolledPx = () => Math.max(0, -lampHero.getBoundingClientRect().top);

    const getScrollPower = () => (getScrolledPx() > SCROLL_ON_PX ? 1 : 0);

    const taglineBlur = document.querySelector("#lamp-tagline-blur feGaussianBlur");
    const taglineBlurSoft = [18, 38];
    const taglineBlurSharp = [0, 0];
    let taglineBlurNow = taglineBlurSoft.slice();
    let taglineBlurLit = false;
    let taglineBlurFrame = 0;
    /* Matches the tagline's CSS ease so the vertical blur clears with the fade. */
    const taglineBlurEase = (() => {
      const x1 = 0.16;
      const y1 = 1;
      const x2 = 0.3;
      const y2 = 1;
      const cx = 3 * x1;
      const bx = 3 * (x2 - x1) - cx;
      const ax = 1 - cx - bx;
      const cy = 3 * y1;
      const by = 3 * (y2 - y1) - cy;
      const ay = 1 - cy - by;
      const sampleX = (t) => ((ax * t + bx) * t + cx) * t;
      const sampleY = (t) => ((ay * t + by) * t + cy) * t;
      const sampleDX = (t) => (3 * ax * t + 2 * bx) * t + cx;
      return (x) => {
        let t = x;
        for (let i = 0; i < 5; i += 1) {
          const dx = sampleX(t) - x;
          if (Math.abs(dx) < 1e-4) break;
          const slope = sampleDX(t);
          if (Math.abs(slope) < 1e-5) break;
          t = Math.min(1, Math.max(0, t - dx / slope));
        }
        return sampleY(Math.min(1, Math.max(0, t)));
      };
    })();

    const setTaglineBlur = (x, y) => {
      taglineBlurNow = [x, y];
      if (taglineBlur) {
        taglineBlur.setAttribute("stdDeviation", `${x.toFixed(2)} ${y.toFixed(2)}`);
      }
    };

    const animateTaglineBlur = (lit) => {
      if (!taglineBlur || reducedMotion || lit === taglineBlurLit) return;
      taglineBlurLit = lit;
      const from = taglineBlurNow.slice();
      const to = lit ? taglineBlurSharp : taglineBlurSoft;
      const duration = lit ? 680 : 320;
      const delay = lit ? 70 : 0;
      const ease = lit ? taglineBlurEase : (t) => t;
      const start = performance.now() + delay;
      window.cancelAnimationFrame(taglineBlurFrame);
      const step = (now) => {
        if (now < start) {
          taglineBlurFrame = window.requestAnimationFrame(step);
          return;
        }
        const t = Math.min(1, (now - start) / duration);
        const eased = ease(t);
        setTaglineBlur(
          from[0] + (to[0] - from[0]) * eased,
          from[1] + (to[1] - from[1]) * eased
        );
        if (t < 1) taglineBlurFrame = window.requestAnimationFrame(step);
      };
      taglineBlurFrame = window.requestAnimationFrame(step);
    };

    const applyPower = (power) => {
      root.style.setProperty("--lamp-power", power.toFixed(3));
      const lit = power > 0.5;
      root.classList.toggle("lamp-is-lit", lit);
      animateTaglineBlur(lit);
      if (lampPull) {
        lampPull.setAttribute("aria-pressed", lit ? "true" : "false");
        lampPull.setAttribute("aria-label", lit ? "Pull to return to the landing" : "Pull to light the lamp");
      }
    };

    const syncTarget = () => {
      if (state.mode === "hold") return;
      const next = getScrollPower();
      if (next > 0.5) {
        state.mode = "hold";
        state.target = 1;
        return;
      }
      state.target = next;
    };

    const tick = () => {
      syncTarget();
      const ease = reducedMotion ? 1 : 0.78;
      state.current += (state.target - state.current) * ease;
      if (Math.abs(state.target - state.current) < 0.01) {
        state.current = state.target;
      }
      applyPower(state.current);
      if (!reducedMotion) {
        requestAnimationFrame(tick);
      }
    };

    const onScrollOrResize = () => {
      if (state.mode === "hold" && state.target < 0.5 && resetAnchorY !== null) {
        const y = window.scrollY || 0;
        if (y > resetAnchorY + 48) {
          resetAnchorY = null;
          window.scrollTo({ top: y, behavior: "auto" });
          state.target = 1;
        } else if (y <= SCROLL_OFF_PX) {
          resetAnchorY = null;
          state.mode = "scroll";
          state.target = 0;
        }
      }
      syncTarget();
      if (reducedMotion) {
        state.current = state.target;
        applyPower(state.current);
      }
    };

    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize);

    /* Case studies fade and blur in the first time they scroll into view. */
    const workItems = Array.from(document.querySelectorAll(".work-grid > li"));
    if (workItems.length && !reducedMotion) {
      root.classList.add("work-reveal");
      if ("IntersectionObserver" in window) {
        const workObserver = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-in");
            workObserver.unobserve(entry.target);
          });
        }, { threshold: 0.08, rootMargin: "0px 0px -72px 0px" });
        workItems.forEach((item) => workObserver.observe(item));
      } else {
        workItems.forEach((item) => item.classList.add("is-in"));
      }
    }

    if (lampPull) {
      lampPull.addEventListener("click", () => {
        const lit = state.target > 0.5;
        lampPull.classList.add("is-pulled");
        window.setTimeout(() => lampPull.classList.remove("is-pulled"), reducedMotion ? 0 : 280);

        if (!lit) {
          if (resetAnchorY !== null) {
            window.scrollTo({ top: window.scrollY || 0, behavior: "auto" });
          }
          resetAnchorY = null;
          state.mode = "hold";
          state.target = 1;
        } else if ((window.scrollY || 0) > SCROLL_OFF_PX) {
          resetAnchorY = window.scrollY || 0;
          state.mode = "hold";
          state.target = 0;
          window.scrollTo({
            top: 0,
            behavior: reducedMotion ? "auto" : "smooth",
          });
        } else {
          resetAnchorY = null;
          state.mode = "scroll";
          state.target = 0;
        }

        syncTarget();
        if (reducedMotion) {
          state.current = state.target;
          applyPower(state.current);
        }
      });
    }

    syncTarget();
    state.current = state.target;
    applyPower(state.current);
    if (!reducedMotion) {
      requestAnimationFrame(tick);
    }
  }

  /* Canvas magazine spread — zoom/pan + lightbox */
  const canvasViewport = document.querySelector("[data-canvas-viewport]");
  const canvasWorld = document.querySelector("[data-canvas-world]");
  const canvasLightbox = document.querySelector("[data-canvas-lightbox]");
  if (canvasViewport && canvasWorld) {
    const pieces = Array.from(canvasWorld.querySelectorAll("[data-canvas-piece]"));
    const zoomInBtn = document.querySelector("[data-canvas-zoom-in]");
    const zoomOutBtn = document.querySelector("[data-canvas-zoom-out]");
    const zoomResetBtn = document.querySelector("[data-canvas-zoom-reset]");
    const zoomLevelEl = document.querySelector("[data-canvas-zoom-level]");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const MIN_SCALE = 0.45;
    const MAX_SCALE = 2.4;
    const state = {
      scale: 1,
      x: 0,
      y: 0,
      dragging: false,
      pointerId: null,
      startX: 0,
      startY: 0,
      originX: 0,
      originY: 0,
      moved: false,
    };

    const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

    const fitScale = () => {
      const pad = 72;
      const vw = canvasViewport.clientWidth;
      const vh = canvasViewport.clientHeight;
      const worldW = canvasWorld.offsetWidth || 1480;
      const worldH = canvasWorld.offsetHeight || 920;
      return clamp(Math.min((vw - pad) / worldW, (vh - pad) / worldH), MIN_SCALE, 1);
    };

    const applyTransform = () => {
      canvasWorld.style.transform = `translate(-50%, -50%) translate(${state.x}px, ${state.y}px) scale(${state.scale})`;
      if (zoomLevelEl) zoomLevelEl.textContent = `${Math.round(state.scale * 100)}%`;
    };

    const setScale = (nextScale, originClientX, originClientY) => {
      const prev = state.scale;
      const scale = clamp(nextScale, MIN_SCALE, MAX_SCALE);
      if (scale === prev) return;

      if (typeof originClientX === "number" && typeof originClientY === "number") {
        const rect = canvasViewport.getBoundingClientRect();
        const cx = originClientX - rect.left - rect.width / 2;
        const cy = originClientY - rect.top - rect.height / 2;
        const ratio = scale / prev;
        state.x = cx - (cx - state.x) * ratio;
        state.y = cy - (cy - state.y) * ratio;
      }

      state.scale = scale;
      applyTransform();
    };

    const resetView = () => {
      state.scale = fitScale();
      state.x = 0;
      state.y = 0;
      applyTransform();
    };

    resetView();
    window.addEventListener("resize", () => {
      if (!state.dragging) resetView();
    });

    canvasViewport.addEventListener(
      "wheel",
      (event) => {
        event.preventDefault();
        const direction = event.deltaY > 0 ? -1 : 1;
        const factor = direction > 0 ? 1.08 : 1 / 1.08;
        setScale(state.scale * factor, event.clientX, event.clientY);
      },
      { passive: false }
    );

    canvasViewport.addEventListener("pointerdown", (event) => {
      if (event.button !== 0 && event.pointerType === "mouse") return;
      if (event.target.closest("[data-canvas-piece]")) return;
      state.dragging = true;
      state.moved = false;
      state.pointerId = event.pointerId;
      state.startX = event.clientX;
      state.startY = event.clientY;
      state.originX = state.x;
      state.originY = state.y;
      canvasViewport.classList.add("is-dragging");
      canvasViewport.setPointerCapture(event.pointerId);
    });

    canvasViewport.addEventListener("pointermove", (event) => {
      if (!state.dragging || event.pointerId !== state.pointerId) return;
      const dx = event.clientX - state.startX;
      const dy = event.clientY - state.startY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) state.moved = true;
      state.x = state.originX + dx;
      state.y = state.originY + dy;
      applyTransform();
    });

    const endDrag = (event) => {
      if (!state.dragging || event.pointerId !== state.pointerId) return;
      state.dragging = false;
      state.pointerId = null;
      canvasViewport.classList.remove("is-dragging");
    };

    canvasViewport.addEventListener("pointerup", endDrag);
    canvasViewport.addEventListener("pointercancel", endDrag);

    zoomInBtn?.addEventListener("click", () => setScale(state.scale * 1.15));
    zoomOutBtn?.addEventListener("click", () => setScale(state.scale / 1.15));
    zoomResetBtn?.addEventListener("click", resetView);

    if (canvasLightbox) {
      const closeBtn = canvasLightbox.querySelector("[data-canvas-lightbox-close]");
      const titleEl = canvasLightbox.querySelector("[data-canvas-lightbox-title]");
      const captionEl = canvasLightbox.querySelector("[data-canvas-lightbox-caption]");
      const visualEl = canvasLightbox.querySelector("[data-canvas-lightbox-visual]");
      let lastTrigger = null;

      const openPiece = (piece) => {
        if (!piece || state.moved) return;
        lastTrigger = piece;
        if (titleEl) titleEl.textContent = piece.dataset.title || "";
        if (captionEl) captionEl.textContent = piece.dataset.caption || "";
        if (visualEl) {
          const frame = piece.querySelector(".canvas-piece__frame");
          visualEl.style.background = frame ? getComputedStyle(frame).background : "";
          const ratio = frame ? getComputedStyle(frame).aspectRatio : "4 / 3";
          visualEl.style.aspectRatio = ratio && ratio !== "auto" ? ratio : "4 / 3";
        }
        if (typeof canvasLightbox.showModal === "function") {
          canvasLightbox.showModal();
        } else {
          canvasLightbox.setAttribute("open", "");
        }
      };

      const closeLightbox = () => {
        if (typeof canvasLightbox.close === "function") {
          canvasLightbox.close();
        } else {
          canvasLightbox.removeAttribute("open");
        }
        if (lastTrigger) {
          lastTrigger.focus();
          lastTrigger = null;
        }
      };

      pieces.forEach((piece) => {
        piece.addEventListener("pointerdown", (event) => {
          state.moved = false;
          state.startX = event.clientX;
          state.startY = event.clientY;
        });
        piece.addEventListener("pointerup", (event) => {
          const dx = event.clientX - state.startX;
          const dy = event.clientY - state.startY;
          if (Math.hypot(dx, dy) < 6) openPiece(piece);
        });
      });

      closeBtn?.addEventListener("click", closeLightbox);
      canvasLightbox.addEventListener("click", (event) => {
        if (event.target === canvasLightbox) closeLightbox();
      });
      canvasLightbox.addEventListener("cancel", (event) => {
        event.preventDefault();
        closeLightbox();
      });
    }

    if (!reducedMotion) {
      const intro = canvasWorld.animate(
        [
          { opacity: 0 },
          { opacity: 1 },
        ],
        { duration: 650, easing: "ease", fill: "both" }
      );
      intro.finished.finally(() => {
        try {
          intro.cancel();
          canvasWorld.style.opacity = "1";
        } catch (_) {
          /* ignore */
        }
      });
    }
  }

  /* Canvas full-screen gallery — slide navigation, dots, and full screen */
  const canvasGallery = document.querySelector("[data-canvas-gallery]");
  if (canvasGallery) {
    const canvasStage = document.querySelector(".canvas-stage");
    const slides = Array.from(canvasGallery.querySelectorAll("[data-canvas-slide]"));
    const dots = Array.from(document.querySelectorAll("[data-canvas-dot]"));
    const previousButton = document.querySelector("[data-canvas-prev]");
    const nextButton = document.querySelector("[data-canvas-next]");
    const visitLink = document.querySelector("[data-canvas-visit]");
    const expandButton = document.querySelector("[data-canvas-expand]");
    let currentIndex = 0;
    let pointerStartX = null;

    const setSlide = (nextIndex, shouldFocus = false) => {
      if (!slides.length) return;
      currentIndex = (nextIndex + slides.length) % slides.length;
      const activeSlide = slides[currentIndex];

      slides.forEach((slide, index) => {
        const isActive = index === currentIndex;
        slide.classList.toggle("is-active", isActive);
        slide.setAttribute("aria-hidden", String(!isActive));
      });

      dots.forEach((dot, index) => {
        const isActive = index === currentIndex;
        dot.setAttribute("aria-selected", String(isActive));
        dot.tabIndex = isActive ? 0 : -1;
      });

      if (visitLink && activeSlide.dataset.siteUrl) {
        visitLink.href = activeSlide.dataset.siteUrl;
      }

      if (shouldFocus && dots[currentIndex]) {
        dots[currentIndex].focus();
      }
    };

    previousButton?.addEventListener("click", () => setSlide(currentIndex - 1));
    nextButton?.addEventListener("click", () => setSlide(currentIndex + 1));
    dots.forEach((dot) => {
      dot.addEventListener("click", () => setSlide(Number(dot.dataset.index) || 0, true));
    });

    canvasGallery.addEventListener("pointerdown", (event) => {
      pointerStartX = event.clientX;
    });

    canvasGallery.addEventListener("pointerup", (event) => {
      if (pointerStartX === null) return;
      const delta = event.clientX - pointerStartX;
      pointerStartX = null;
      if (Math.abs(delta) < 48) return;
      setSlide(currentIndex + (delta < 0 ? 1 : -1));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") setSlide(currentIndex - 1);
      if (event.key === "ArrowRight") setSlide(currentIndex + 1);
    });

    const updateFullscreenLabel = () => {
      if (!expandButton) return;
      const isFullscreen = document.fullscreenElement === canvasStage;
      expandButton.setAttribute("aria-label", isFullscreen ? "Exit full screen" : "Enter full screen");
      expandButton.querySelector("span").textContent = isFullscreen ? "⤡" : "⤢";
    };

    expandButton?.addEventListener("click", async () => {
      try {
        if (document.fullscreenElement) {
          await document.exitFullscreen();
        } else if (canvasStage?.requestFullscreen) {
          await canvasStage.requestFullscreen();
        }
      } catch (_) {
        /* Full screen can be unavailable in embedded previews. */
      }
      updateFullscreenLabel();
    });

    document.addEventListener("fullscreenchange", updateFullscreenLabel);
    setSlide(0);
    updateFullscreenLabel();
  }

  /* A Canvas nav click reloads this document. Stay at the top, then return
     scroll restoration to the browser for later visits. */
  if (document.documentElement.dataset.canvasNavReset === "1") {
    const pinTop = () => window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    pinTop();
    delete document.documentElement.dataset.canvasNavReset;
    window.addEventListener("load", () => {
      pinTop();
      window.setTimeout(() => {
        pinTop();
        if ("scrollRestoration" in history) history.scrollRestoration = "auto";
      }, 0);
    });
  }

  /* Canvas catalog plates — click to open side-detail lightbox */
  const canvasPlateLightbox = document.querySelector("[data-canvas-plate-lightbox]");
  const canvasPlates = Array.from(document.querySelectorAll("[data-canvas-plate]"));
  if (canvasPlateLightbox && canvasPlates.length) {
    const closeBtn = canvasPlateLightbox.querySelector("[data-canvas-plate-close]");
    const imageEl = canvasPlateLightbox.querySelector("[data-canvas-plate-image]");
    const flightEl = canvasPlateLightbox.querySelector("[data-canvas-plate-flight]");
    const titleEl = canvasPlateLightbox.querySelector("[data-canvas-plate-title]");
    const metaEl = canvasPlateLightbox.querySelector("[data-canvas-plate-meta]");
    const collage = document.querySelector("[data-canvas-collage]") ||
      document.querySelector(".canvas-page .canvas-gallery__collage");
    const expandHint = document.querySelector("[data-canvas-expand-stack]");
    const collapseHint = document.querySelector("[data-canvas-collapse-stack]");
    const galleryLayout = document.querySelector(".canvas-page .canvas-gallery__layout");
    let lastTrigger = null;
    let dispersed = false;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const syncArtEdges = () => {
      if (!collage || collage.classList.contains("is-stacked")) return;
      canvasPlates.forEach((plate) => {
        const img = plate.querySelector("img");
        if (!img || !img.naturalWidth || !img.naturalHeight) return;
        const box = img.getBoundingClientRect();
        if (box.width < 1 || box.height < 1) return;
        const scale = Math.min(box.width / img.naturalWidth, box.height / img.naturalHeight);
        const contentW = img.naturalWidth * scale;
        const slack = box.width - contentW;
        if (slack < 1) {
          plate.style.setProperty("--art-inset", "0px");
          plate.style.setProperty("--art-width", "100%");
          return;
        }
        plate.style.setProperty("--art-inset", `${(slack / 2).toFixed(2)}px`);
        plate.style.setProperty("--art-width", `${contentW.toFixed(2)}px`);
      });
    };

    const fitCollageHeight = () => {
      syncArtEdges();
      if (!collage) return;
      if (collage.classList.contains("is-stacked")) {
        collage.style.height = "";
        return;
      }
      if (window.matchMedia("(max-width: 640px)").matches) {
        collage.style.height = "";
        return;
      }
      let maxBottom = 0;
      canvasPlates.forEach((plate) => {
        const bottom = plate.offsetTop + plate.offsetHeight;
        if (bottom > maxBottom) maxBottom = bottom;
      });
      if (maxBottom > 0) {
        collage.style.height = `${Math.ceil(maxBottom + 32)}px`;
      }
    };

    const setCollapseHintVisible = (visible) => {
      galleryLayout?.classList.toggle("is-expanded", visible);
      if (!collapseHint) return;
      if (visible) {
        collapseHint.removeAttribute("aria-hidden");
        collapseHint.tabIndex = 0;
      } else {
        collapseHint.setAttribute("aria-hidden", "true");
        collapseHint.tabIndex = -1;
      }
    };

    const setExpandHintVisible = (visible) => {
      if (!expandHint) return;
      if (visible) {
        expandHint.removeAttribute("aria-hidden");
        expandHint.tabIndex = 0;
      } else {
        expandHint.setAttribute("aria-hidden", "true");
        expandHint.tabIndex = -1;
      }
    };

    let stackEntranceTimer = 0;

    const completeStackEntrance = () => {
      if (!collage) return;
      window.clearTimeout(stackEntranceTimer);
      collage.classList.add("is-ready", "is-revealed", "is-settled");
    };

    const disperseCollage = () => {
      if (!collage || dispersed) return;
      completeStackEntrance();
      dispersed = true;
      collage.classList.remove("is-stack-hot");
      collage.classList.add("is-dispersed");
      collage.classList.remove("is-stacked");
      collage.setAttribute("aria-label", "Artwork gallery");
      setExpandHintVisible(false);
      setCollapseHintVisible(true);
      // Recalc after plates finish traveling into place. Titles track the
      // picture edge while plate widths are still animating.
      const trackEdges = () => {
        const started = performance.now();
        const step = () => {
          syncArtEdges();
          if (!reducedMotion && performance.now() - started < 1200) {
            window.requestAnimationFrame(step);
          }
        };
        window.requestAnimationFrame(step);
      };
      trackEdges();
      window.setTimeout(fitCollageHeight, reducedMotion ? 0 : 1100);
      window.setTimeout(fitCollageHeight, reducedMotion ? 0 : 1600);
    };

    const collapseCollage = () => {
      if (!collage || !dispersed) return;
      if (canvasPlateLightbox.open || canvasPlateLightbox.hasAttribute("open")) {
        forceClosePlate();
      }
      dispersed = false;
      completeStackEntrance();
      collage.classList.remove("is-dispersed");
      collage.classList.add("is-stacked");
      collage.setAttribute("aria-label", "Artwork stack");
      setCollapseHintVisible(false);
      setExpandHintVisible(true);
      fitCollageHeight();
      expandHint?.focus();
      collage.classList.remove("is-stack-hot");
      if (!reducedMotion) {
        const watchUntil = performance.now() + 1100;
        const watchHover = () => {
          if (!collage.classList.contains("is-stacked") || dispersed) return;
          const front = collage.querySelector(".canvas-gallery__image--stack-front");
          const hot = Boolean(front && (front.matches(":hover") || front.matches(":focus-visible")));
          collage.classList.toggle("is-stack-hot", hot);
          if (performance.now() < watchUntil) requestAnimationFrame(watchHover);
        };
        requestAnimationFrame(watchHover);
      }
    };

    if (reducedMotion) {
      disperseCollage();
    } else if (collage && !collage.classList.contains("is-stacked")) {
      collage.classList.add("is-dispersed");
      dispersed = true;
      setExpandHintVisible(false);
      setCollapseHintVisible(true);
    }

    const plateImages = canvasPlates
      .map((plate) => plate.querySelector("img"))
      .filter(Boolean);
    let pendingImages = plateImages.length;
    const onPlateImageReady = () => {
      pendingImages = Math.max(0, pendingImages - 1);
      fitCollageHeight();
    };
    if (!pendingImages) {
      fitCollageHeight();
    } else {
      plateImages.forEach((img) => {
        if (img.complete) onPlateImageReady();
        else {
          img.addEventListener("load", onPlateImageReady, { once: true });
          img.addEventListener("error", onPlateImageReady, { once: true });
        }
      });
    }
    window.addEventListener("resize", fitCollageHeight);

    const playStackEntrance = () => {
      if (!collage) return;
      const entrance = document.documentElement.classList.contains("canvas-stack-enter")
        && collage.classList.contains("is-stacked")
        && !reducedMotion;
      if (!entrance) {
        completeStackEntrance();
        return;
      }
      /* Paint the blurred, loose pile before transitions turn on. */
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (!collage.classList.contains("is-stacked") || dispersed) {
            completeStackEntrance();
            return;
          }
          collage.classList.add("is-ready");
          void collage.offsetWidth;
          collage.classList.add("is-revealed");
          /* Let the home-page blur read, then close the loose pile while the last of it clears. */
          stackEntranceTimer = window.setTimeout(() => {
            if (!collage.classList.contains("is-stacked") || dispersed) return;
            collage.classList.add("is-settled");
          }, 700);
        });
      });
    };
    playStackEntrance();

    const stackFront = collage?.querySelector(".canvas-gallery__image--stack-front");
    if (collage && stackFront && !reducedMotion) {
      let stackFrontFocused = false;
      const publishStackHover = (pointerHot) => {
        const hot = !dispersed
          && collage.classList.contains("is-stacked")
          && (pointerHot || stackFrontFocused);
        collage.classList.toggle("is-stack-hot", hot);
      };
      const pointerIsOnStack = (target) => target instanceof Node
        && (target === stackFront || stackFront.contains(target));

      document.addEventListener("pointermove", (event) => {
        if (event.pointerType === "touch") return;
        publishStackHover(pointerIsOnStack(event.target));
      }, { passive: true });
      document.documentElement.addEventListener("pointerleave", () => {
        publishStackHover(false);
      }, { passive: true });
      stackFront.addEventListener("focusin", () => {
        stackFrontFocused = stackFront.matches(":focus-visible");
        publishStackHover(stackFront.matches(":hover"));
      });
      stackFront.addEventListener("focusout", () => {
        stackFrontFocused = false;
        publishStackHover(stackFront.matches(":hover"));
      });
      publishStackHover(stackFront.matches(":hover"));
    }

    if (collage) {
      const onStackActivate = (event) => {
        if (dispersed) return;
        event.preventDefault();
        disperseCollage();
      };
      collage.addEventListener("click", (event) => {
        if (dispersed) return;
        // Only the painting stack (or expand hint) should expand — not empty collage padding
        const onPlate = event.target.closest("[data-canvas-plate]");
        const onHint =
          expandHint &&
          (event.target === expandHint || expandHint.contains(event.target));
        if (!onPlate && !onHint) return;
        onStackActivate(event);
      });
      expandHint?.addEventListener("click", onStackActivate);
      const onCollapseActivate = (event) => {
        event.preventDefault();
        event.stopPropagation();
        collapseCollage();
      };
      collapseHint?.addEventListener("click", onCollapseActivate);
      collage.addEventListener("keydown", (event) => {
        if (dispersed) return;
        if (event.key === "Enter" || event.key === " ") {
          onStackActivate(event);
        }
      });
    }

    const PLATE_OPEN_MS = 380;
    const PLATE_CLOSE_MS = 260;
    const FLIGHT_EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
    let plateMotion = 0;
    let plateMotionTimer = 0;

    const axisRatio = (token, fallback) => {
      if (!token) return fallback;
      if (token === "left" || token === "top") return 0;
      if (token === "center") return 0.5;
      if (token === "right" || token === "bottom") return 1;
      if (token.endsWith("%")) {
        const value = parseFloat(token);
        return Number.isFinite(value) ? value / 100 : fallback;
      }
      return fallback;
    };

    const paintedRect = (img) => {
      const box = img.getBoundingClientRect();
      const rect = {
        left: box.left,
        top: box.top,
        width: box.width,
        height: box.height,
      };
      const nw = img.naturalWidth;
      const nh = img.naturalHeight;
      if (nw && nh && box.width > 1 && box.height > 1) {
        const style = getComputedStyle(img);
        const fit = style.objectFit;
        const pos = (style.objectPosition || "50% 50%").trim().split(/\s+/);
        let scale = null;
        if (fit === "cover") scale = Math.max(box.width / nw, box.height / nh);
        else if (fit === "contain" || fit === "scale-down") scale = Math.min(box.width / nw, box.height / nh);
        if (scale) {
          const width = nw * scale;
          const height = nh * scale;
          const xRatio = axisRatio(pos[0], 0.5);
          const yRatio = axisRatio(pos[1] || "center", 0.5);
          rect.left = box.left + (box.width - width) * xRatio;
          rect.top = box.top + (box.height - height) * yRatio;
          rect.width = width;
          rect.height = height;
        }
      }
      rect.cx = rect.left + rect.width / 2;
      rect.cy = rect.top + rect.height / 2;
      return rect;
    };

    const rectReady = (rect) => Boolean(rect && rect.width > 2 && rect.height > 2);

    const resetFlight = () => {
      if (!flightEl) return;
      flightEl.hidden = true;
      flightEl.classList.remove("is-melting");
      flightEl.style.cssText = "";
    };

    const releaseLift = () => {
      lastTrigger?.classList.remove("is-lifted");
    };

    const showPlateModal = () => {
      if (canvasPlateLightbox.open) return;
      if (typeof canvasPlateLightbox.showModal === "function") {
        canvasPlateLightbox.showModal();
      } else {
        canvasPlateLightbox.setAttribute("open", "");
      }
    };

    const hidePlateModal = () => {
      releaseLift();
      resetFlight();
      canvasPlateLightbox.classList.remove("is-flying", "is-presented", "is-closing");
      if (canvasPlateLightbox.open && typeof canvasPlateLightbox.close === "function") {
        canvasPlateLightbox.close();
      } else {
        canvasPlateLightbox.removeAttribute("open");
      }
    };

    const forceClosePlate = () => {
      plateMotion += 1;
      window.clearTimeout(plateMotionTimer);
      hidePlateModal();
      lastTrigger = null;
    };

    const nudgeFlight = (expectedLeft, expectedTop) => {
      if (!flightEl) return;
      const box = flightEl.getBoundingClientRect();
      const dx = expectedLeft - box.left;
      const dy = expectedTop - box.top;
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
      flightEl.style.left = `${parseFloat(flightEl.style.left) + dx}px`;
      flightEl.style.top = `${parseFloat(flightEl.style.top) + dy}px`;
    };

    const parkFlight = (from, to) => {
      if (!flightEl || !imageEl) return;
      const sx = from.width / to.width;
      const sy = from.height / to.height;
      flightEl.src = imageEl.currentSrc || imageEl.src || "";
      flightEl.style.left = `${to.left}px`;
      flightEl.style.top = `${to.top}px`;
      flightEl.style.width = `${to.width}px`;
      flightEl.style.height = `${to.height}px`;
      flightEl.style.opacity = "1";
      flightEl.style.filter = "none";
      flightEl.style.transition = "none";
      flightEl.style.transformOrigin = "center center";
      flightEl.style.transform = `translate(${from.cx - to.cx}px, ${from.cy - to.cy}px) scale(${sx}, ${sy})`;
      flightEl.classList.remove("is-melting");
      flightEl.hidden = false;
      void flightEl.offsetWidth;
      nudgeFlight(from.left, from.top);
    };

    const openPlate = (plate) => {
      if (!plate) return;
      if (!dispersed) {
        disperseCollage();
        return;
      }
      const motion = ++plateMotion;
      window.clearTimeout(plateMotionTimer);
      releaseLift();
      lastTrigger = plate;
      const img = plate.querySelector("img");
      if (imageEl && img) {
        imageEl.src = img.currentSrc || img.src;
        imageEl.alt = img.alt || plate.dataset.title || "";
      }
      if (titleEl) titleEl.textContent = plate.dataset.title || "";
      if (metaEl) {
        const parts = (plate.dataset.meta || "")
          .split("·")
          .map((part) => part.trim())
          .filter(Boolean);
        metaEl.replaceChildren();
        if (parts.length >= 2) {
          const mediumEl = document.createElement("span");
          mediumEl.className = "canvas-plate-lightbox__medium";
          mediumEl.textContent = parts[0];
          const sizeEl = document.createElement("span");
          sizeEl.className = "canvas-plate-lightbox__size";
          sizeEl.textContent = parts.slice(1).join(" · ");
          metaEl.append(mediumEl, sizeEl);
        } else {
          metaEl.textContent = plate.dataset.meta || "";
        }
      }
      canvasPlateLightbox.classList.toggle(
        "is-unmatched",
        plate.classList.contains("canvas-gallery__image--unmatched")
      );
      canvasPlateLightbox.classList.remove("is-presented", "is-closing");

      if (reducedMotion || !flightEl || !imageEl || !img) {
        canvasPlateLightbox.classList.remove("is-flying");
        canvasPlateLightbox.classList.add("is-presented");
        showPlateModal();
        closeBtn?.focus();
        return;
      }

      plate.classList.add("is-lifted");
      canvasPlateLightbox.classList.add("is-flying");
      showPlateModal();

      const launch = (attempt) => {
        if (motion !== plateMotion) return;
        const from = paintedRect(img);
        const to = paintedRect(imageEl);
        if ((!rectReady(from) || !rectReady(to)) && attempt < 4) {
          window.requestAnimationFrame(() => launch(attempt + 1));
          return;
        }
        if (!rectReady(from) || !rectReady(to)) {
          canvasPlateLightbox.classList.remove("is-flying");
          canvasPlateLightbox.classList.add("is-presented");
          releaseLift();
          closeBtn?.focus();
          return;
        }
        parkFlight(from, to);
        window.requestAnimationFrame(() => {
          if (motion !== plateMotion) return;
          flightEl.style.transition = `transform ${PLATE_OPEN_MS}ms ${FLIGHT_EASE}`;
          flightEl.style.transform = "translate(0px, 0px) scale(1, 1)";
          flightEl.classList.add("is-melting");
          canvasPlateLightbox.classList.add("is-presented");
          closeBtn?.focus();
          plateMotionTimer = window.setTimeout(() => {
            if (motion !== plateMotion) return;
            canvasPlateLightbox.classList.remove("is-flying");
            window.requestAnimationFrame(() => {
              if (motion !== plateMotion) return;
              resetFlight();
            });
          }, PLATE_OPEN_MS + 40);
        });
      };
      launch(0);
    };

    const closePlate = () => {
      if (!canvasPlateLightbox.open && !canvasPlateLightbox.hasAttribute("open")) return;
      if (canvasPlateLightbox.classList.contains("is-closing")) return;

      const motion = ++plateMotion;
      window.clearTimeout(plateMotionTimer);
      const trigger = lastTrigger;

      const finish = () => {
        if (motion !== plateMotion) return;
        hidePlateModal();
        lastTrigger = null;
        trigger?.focus();
      };

      if (reducedMotion || !flightEl || !imageEl) {
        finish();
        return;
      }

      const settled = canvasPlateLightbox.classList.contains("is-presented")
        && !canvasPlateLightbox.classList.contains("is-flying");
      const sourceImg = trigger?.querySelector("img");
      const from = settled ? paintedRect(imageEl) : null;
      const home = sourceImg ? paintedRect(sourceImg) : null;

      canvasPlateLightbox.classList.remove("is-presented");
      canvasPlateLightbox.classList.add("is-closing");

      if (settled && rectReady(from) && rectReady(home)) {
        canvasPlateLightbox.classList.add("is-flying");
        flightEl.src = imageEl.currentSrc || imageEl.src || "";
        flightEl.classList.remove("is-melting");
        flightEl.style.transition = "none";
        flightEl.style.filter = "none";
        flightEl.style.opacity = "1";
        flightEl.style.transform = "none";
        flightEl.style.transformOrigin = "center center";
        flightEl.style.left = `${from.left}px`;
        flightEl.style.top = `${from.top}px`;
        flightEl.style.width = `${from.width}px`;
        flightEl.style.height = `${from.height}px`;
        flightEl.hidden = false;
        void flightEl.offsetWidth;
        nudgeFlight(from.left, from.top);
        window.requestAnimationFrame(() => {
          if (motion !== plateMotion) return;
          const sx = home.width / from.width;
          const sy = home.height / from.height;
          flightEl.style.transition = `transform ${PLATE_CLOSE_MS}ms ${FLIGHT_EASE}, filter ${PLATE_CLOSE_MS}ms ease, opacity ${PLATE_CLOSE_MS}ms ease`;
          flightEl.style.transform = `translate(${home.cx - from.cx}px, ${home.cy - from.cy}px) scale(${sx}, ${sy})`;
          flightEl.style.filter = "blur(7px)";
          flightEl.style.opacity = "0";
        });
      } else if (!flightEl.hidden) {
        const frozen = getComputedStyle(flightEl).transform;
        flightEl.style.transition = "none";
        if (frozen && frozen !== "none") flightEl.style.transform = frozen;
        void flightEl.offsetWidth;
        flightEl.style.transition = `filter ${PLATE_CLOSE_MS}ms ease, opacity ${PLATE_CLOSE_MS}ms ease`;
        flightEl.style.filter = "blur(8px)";
        flightEl.style.opacity = "0";
        releaseLift();
      }

      plateMotionTimer = window.setTimeout(() => {
        if (motion !== plateMotion) return;
        releaseLift();
        plateMotionTimer = window.setTimeout(finish, Math.round(PLATE_CLOSE_MS * 0.55) + 30);
      }, Math.round(PLATE_CLOSE_MS * 0.45));
    };

    canvasPlates.forEach((plate) => {
      let pointerStartX = 0;
      let pointerStartY = 0;
      let pointerId = null;
      let openedByPointer = false;

      plate.addEventListener("pointerdown", (event) => {
        if (event.button != null && event.button !== 0) return;
        openedByPointer = false;
        pointerStartX = event.clientX;
        pointerStartY = event.clientY;
        pointerId = event.pointerId;
        try {
          plate.setPointerCapture(event.pointerId);
        } catch (_) {
          /* ignore */
        }
      });

      plate.addEventListener("pointerup", (event) => {
        if (pointerId != null && event.pointerId !== pointerId) return;
        if (event.button != null && event.button !== 0) return;
        const dx = event.clientX - pointerStartX;
        const dy = event.clientY - pointerStartY;
        pointerId = null;
        if (Math.hypot(dx, dy) < 24) {
          openedByPointer = true;
          openPlate(plate);
        }
      });

      plate.addEventListener("pointercancel", () => {
        pointerId = null;
      });

      // Fallback for environments that synthesize click without pointer events
      plate.addEventListener("click", (event) => {
        if (openedByPointer) {
          openedByPointer = false;
          event.stopPropagation();
          return;
        }
        event.preventDefault();
        event.stopPropagation();
        openPlate(plate);
      });

      plate.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          event.stopPropagation();
          openPlate(plate);
        }
      });
    });

    closeBtn?.addEventListener("click", closePlate);
    canvasPlateLightbox.addEventListener("click", (event) => {
      if (event.target === canvasPlateLightbox) closePlate();
    });
    canvasPlateLightbox.addEventListener("cancel", (event) => {
      event.preventDefault();
      closePlate();
    });
  }

  /* About page — soft cursor-responsive dappled light */
  const dappleScene = document.querySelector("[data-dapple-scene]");
  if (dappleScene) {
    const dappleCursor = dappleScene.querySelector(".about-dapple__cursor");
    const dappleLayers = Array.from(dappleScene.querySelectorAll("[data-dapple-layer]")).map(
      (element, index) => ({
        element,
        depth: Math.min(Math.max(Number(element.dataset.dappleLayer) || 0.5, 0.2), 1),
        follow: 0.06 + index * 0.004,
        phase: index * 0.82,
        x: 0,
        y: 0,
      })
    );
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!reducedMotion && dappleCursor && dappleLayers.length) {
      const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
      // Keep the pointer as a soft nudge; the ambient drift is the main motion.
      const POINTER_EASE = 0.1;
      const POINTER_TRAVEL_SENSITIVITY = 2.8;
      const RIPPLE_AMPLITUDE = 5;
      const RIPPLE_DECAY = 0.93;
      // Slow, offset cycles create a visible but continuously drifting gradient feel.
      const IDLE_RIPPLE_SPEED = 0.0005;
      const IDLE_RIPPLE_AMPLITUDE = 50;
      const IDLE_WOBBLE_SPEED = 0.0003;
      const IDLE_WOBBLE_AMPLITUDE = 20;
      const IDLE_PULSE_SPEED = 0.00065;
      const IDLE_PULSE_AMOUNT = 0.4;
      const pointer = { x: 0.5, y: 0.44 };
      const target = { x: 0.5, y: 0.44 };
      const lastTarget = { x: 0.5, y: 0.44 };
      let pulse = 0;

      const updateTarget = (event) => {
        if (event.pointerType === "touch" && event.isPrimary === false) return;

        const rect = dappleScene.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        const x = clamp((event.clientX - rect.left) / rect.width, 0, 1);
        const y = clamp((event.clientY - rect.top) / rect.height, 0, 1);
        const travel = Math.hypot(x - lastTarget.x, y - lastTarget.y);

        target.x = x;
        target.y = y;
        lastTarget.x = x;
        lastTarget.y = y;
        pulse = Math.min(1, pulse + travel * POINTER_TRAVEL_SENSITIVITY);
        dappleScene.classList.add("is-pointer-active");
      };

      const resetTarget = () => {
        target.x = 0.5;
        target.y = 0.44;
        dappleScene.classList.remove("is-pointer-active");
      };

      const resetTouchTarget = (event) => {
        if (event.pointerType === "touch") resetTarget();
      };

      const tick = (time) => {
        pointer.x += (target.x - pointer.x) * POINTER_EASE;
        pointer.y += (target.y - pointer.y) * POINTER_EASE;

        dappleCursor.style.setProperty("--dapple-cursor-x", `${pointer.x * 100}%`);
        dappleCursor.style.setProperty("--dapple-cursor-y", `${pointer.y * 100}%`);
        dappleCursor.style.setProperty("--dapple-pulse", pulse.toFixed(3));

        dappleLayers.forEach((layer) => {
          const desiredX = (pointer.x - 0.5) * 102 * layer.depth;
          const desiredY = (pointer.y - 0.44) * 74 * layer.depth;
          // Keep a low-amplitude, phase-shifted ripple alive while the pointer
          // is still so the spots never become completely static.
          const idleRipple =
            Math.sin(time * IDLE_RIPPLE_SPEED - layer.phase * 1.15) *
            IDLE_RIPPLE_AMPLITUDE;
          const idleWobble =
            Math.cos(time * IDLE_WOBBLE_SPEED + layer.phase * 0.7) *
            IDLE_WOBBLE_AMPLITUDE;
          const idlePulse =
            (0.5 + 0.5 * Math.sin(time * IDLE_PULSE_SPEED - layer.phase * 0.8)) *
            IDLE_PULSE_AMOUNT;
          const rippleWave =
            Math.sin(time * 0.0038 - layer.phase * 1.7) * pulse * RIPPLE_AMPLITUDE;

          layer.x += (desiredX - layer.x) * layer.follow;
          layer.y += (desiredY - layer.y) * layer.follow;
          layer.element.style.setProperty(
            "--dapple-shift-x",
            `${(layer.x + idleRipple + idleWobble + rippleWave).toFixed(2)}px`
          );
          layer.element.style.setProperty(
            "--dapple-shift-y",
            `${(layer.y + idleRipple * 0.72 + idleWobble * 0.55 + rippleWave * 0.58).toFixed(2)}px`
          );
          layer.element.style.setProperty(
            "--dapple-pulse",
            (pulse * (0.55 + layer.depth * 0.45) + idlePulse).toFixed(3)
          );
        });

        pulse *= RIPPLE_DECAY;
        window.requestAnimationFrame(tick);
      };

      dappleScene.addEventListener("pointerdown", updateTarget, { passive: true });
      dappleScene.addEventListener("pointermove", updateTarget, { passive: true });
      dappleScene.addEventListener("pointerup", resetTouchTarget, { passive: true });
      dappleScene.addEventListener("pointerleave", resetTarget, { passive: true });
      dappleScene.addEventListener("pointercancel", resetTarget, { passive: true });
      window.requestAnimationFrame(tick);
    }
  }

  /* About page — move the complete diagonal light-streak group as one layer */
  const streakLayer = document.querySelector("[data-dapple-streaks]");
  const streakScene = streakLayer?.closest("[data-dapple-scene]");
  if (streakLayer && streakScene) {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!reducedMotion) {
      const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
      const MAX_SHIFT_X = 24;
      const MAX_SHIFT_Y = 24;
      const FOLLOW_EASE = 0.075;
      const AMBIENT_DRIFT_X = 14;
      const AMBIENT_DRIFT_Y = 8;
      const AMBIENT_DRIFT_SPEED = 0.0003;
      const current = { x: 0, y: 0 };
      const target = { x: 0, y: 0 };

      const updateTarget = (event) => {
        if (event.pointerType === "touch" && event.isPrimary === false) return;

        const viewportWidth = window.innerWidth || document.documentElement.clientWidth;
        const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
        if (!viewportWidth || !viewportHeight) return;

        target.x = clamp((event.clientX / viewportWidth - 0.5) * 2, -1, 1);
        target.y = clamp((event.clientY / viewportHeight - 0.5) * 2, -1, 1);
      };

      const resetTarget = () => {
        target.x = 0;
        target.y = 0;
      };

      const resetTouchTarget = (event) => {
        if (event.pointerType === "touch") resetTarget();
      };

      const tick = (time) => {
        current.x += (target.x - current.x) * FOLLOW_EASE;
        current.y += (target.y - current.y) * FOLLOW_EASE;
        const ambientX = Math.sin(time * AMBIENT_DRIFT_SPEED) * AMBIENT_DRIFT_X;
        const ambientY =
          Math.cos(time * AMBIENT_DRIFT_SPEED * 0.82 + 1.4) * AMBIENT_DRIFT_Y;

        streakLayer.style.setProperty(
          "--streak-shift-x",
          `${(current.x * MAX_SHIFT_X + ambientX).toFixed(2)}px`
        );
        streakLayer.style.setProperty(
          "--streak-shift-y",
          `${(current.y * MAX_SHIFT_Y + ambientY).toFixed(2)}px`
        );

        window.requestAnimationFrame(tick);
      };

      // The decorative streak layer ignores pointer events, so track the scene
      // once and apply the shared transform to the wrapper around every streak.
      streakScene.addEventListener("pointerdown", updateTarget, { passive: true });
      streakScene.addEventListener("pointermove", updateTarget, { passive: true });
      streakScene.addEventListener("pointerup", resetTouchTarget, { passive: true });
      streakScene.addEventListener("pointerleave", resetTarget, { passive: true });
      streakScene.addEventListener("pointercancel", resetTarget, { passive: true });
      window.addEventListener("blur", resetTarget);
      window.requestAnimationFrame(tick);
    }
  }

  const envelopeTrigger = document.querySelector("[data-foreword-envelope]");
  const forewordLetter = document.querySelector("[data-foreword-letter]");
  if (envelopeTrigger && forewordLetter) {
    const closeForewordBtn = forewordLetter.querySelector("[data-foreword-close]");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let forewordTimer = null;
    let envelopePointer = { x: 0, y: 0 };

    const clearForewordTimer = () => {
      if (forewordTimer) {
        window.clearTimeout(forewordTimer);
        forewordTimer = null;
      }
    };

    const resetForewordClasses = () => {
      forewordLetter.classList.remove("is-open", "is-reading");
    };

    const openForeword = () => {
      clearForewordTimer();
      resetForewordClasses();

      if (typeof forewordLetter.showModal === "function") {
        forewordLetter.showModal();
      } else {
        forewordLetter.setAttribute("open", "");
      }

      if (reducedMotion) {
        forewordLetter.classList.add("is-open", "is-reading");
        return;
      }

      // Beat with the closed envelope, then unfold, then expand to reading size.
      forewordTimer = window.setTimeout(() => {
        forewordLetter.classList.add("is-open");
        forewordTimer = window.setTimeout(() => {
          forewordLetter.classList.add("is-reading");
          forewordTimer = null;
        }, 980);
      }, 90);
    };

    const closeForeword = () => {
      clearForewordTimer();
      resetForewordClasses();
      if (typeof forewordLetter.close === "function") {
        forewordLetter.close();
      } else {
        forewordLetter.removeAttribute("open");
      }
      envelopeTrigger.focus();
    };

    envelopeTrigger.addEventListener("pointerdown", (event) => {
      envelopePointer = { x: event.clientX, y: event.clientY };
    });

    envelopeTrigger.addEventListener("pointerup", (event) => {
      const dx = event.clientX - envelopePointer.x;
      const dy = event.clientY - envelopePointer.y;
      if (Math.hypot(dx, dy) < 6) openForeword();
    });

    envelopeTrigger.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openForeword();
      }
    });

    closeForewordBtn?.addEventListener("click", closeForeword);
    forewordLetter.addEventListener("click", (event) => {
      if (event.target === forewordLetter) closeForeword();
    });
    forewordLetter.addEventListener("cancel", (event) => {
      event.preventDefault();
      closeForeword();
    });
  }
})();
