/**
 * FRAGRANCE WORLD | Motion, Navbar Scroll State, Image-Tracked Preview & Form UI
 */
document.addEventListener('DOMContentLoaded', () => {
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // Smooth Scroll (Lenis) + GSAP ScrollTrigger
  let lenis = null;
  if (typeof Lenis !== 'undefined') {
    lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
    });

    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }
  } else if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
  }

  // Header Scroll Adaptation (Transparent over hero, White light-theme below)
  const header = document.querySelector('.site-header');
  const hero = document.querySelector('.hero-showcase');
  const updateHeader = () => {
    if (!header || header.classList.contains('is-light')) return;
    const threshold = hero ? hero.offsetHeight - 90 : 40;
    header.classList.toggle('is-scrolled', window.scrollY > threshold);
  };
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  // Mobile Menu Toggle & Dropdowns
  const mobileToggle = document.querySelector('.mobile-toggle');
  const navPill = document.querySelector('.nav-pill');
  const setMenuState = (open) => {
    if (!navPill || !mobileToggle) return;
    navPill.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    mobileToggle.innerHTML = open
      ? '<i data-lucide="x" style="width:20px;height:20px;"></i>'
      : '<i data-lucide="menu" style="width:20px;height:20px;"></i>';
    if (typeof lucide !== 'undefined') lucide.createIcons();
  };

  if (mobileToggle && navPill) {
    mobileToggle.addEventListener('click', () => {
      setMenuState(!navPill.classList.contains('is-open'));
    });
    navPill.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => setMenuState(false));
    });
  }

  document.querySelectorAll('.nav-dropdown-trigger').forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const parent = trigger.closest('.nav-item');
      const willOpen = !parent.classList.contains('is-open');
      document.querySelectorAll('.nav-item').forEach((item) => item.classList.remove('is-open'));
      if (willOpen) parent.classList.add('is-open');
      trigger.setAttribute('aria-expanded', String(willOpen));
    });
  });

  document.addEventListener('click', () => {
    document.querySelectorAll('.nav-item').forEach((item) => item.classList.remove('is-open'));
  });

  // Smooth Anchor & Circle Nav Arrows
  const scrollUpBtn = document.getElementById('scroll-up-hero');
  const scrollDownBtn = document.getElementById('scroll-down-next');

  if (scrollUpBtn) {
    scrollUpBtn.addEventListener('click', () => {
      if (lenis) lenis.scrollTo(0);
      else window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  if (scrollDownBtn) {
    scrollDownBtn.addEventListener('click', () => {
      const target = document.getElementById('olfactory-index');
      if (!target) return;
      if (lenis) lenis.scrollTo(target, { offset: -64 });
      else target.scrollIntoView({ behavior: 'smooth' });
    });
  }

  // Fast, Accurate Switch Page Transition
  const curtain = document.querySelector('.page-transition');
  const curtainBrand = document.querySelector('.page-transition__brand');

  if (curtain) {
    const resetCurtain = () => {
      if (typeof gsap !== 'undefined') {
        gsap.killTweensOf([curtain, curtainBrand]);
        gsap.set(curtain, { yPercent: -100 });
        if (curtainBrand) gsap.set(curtainBrand, { opacity: 0 });
      } else {
        curtain.style.transform = 'translateY(-100%)';
      }
    };

    window.addEventListener('pageshow', (e) => {
      if (e.persisted) resetCurtain();
    });

    if (typeof gsap !== 'undefined') {
      if (sessionStorage.getItem('fw-nav-switch') === '1') {
        sessionStorage.removeItem('fw-nav-switch');
        gsap.fromTo(
          curtain,
          { yPercent: 0 },
          { yPercent: -100, duration: 0.24, ease: 'power4.out', clearProps: 'transform' }
        );
      } else {
        resetCurtain();
      }

      document.querySelectorAll('a[href]').forEach((link) => {
        link.addEventListener('click', (e) => {
          const rawHref = link.getAttribute('href');
          if (
            !rawHref ||
            rawHref.startsWith('#') ||
            rawHref.startsWith('mailto:') ||
            rawHref.startsWith('tel:') ||
            link.target === '_blank' ||
            e.metaKey ||
            e.ctrlKey ||
            e.shiftKey ||
            e.altKey
          ) {
            return;
          }

          let targetUrl;
          try {
            targetUrl = new URL(link.href, window.location.href);
          } catch (_) {
            return;
          }

          if (targetUrl.origin !== window.location.origin) return;
          if (!/\.html$/i.test(targetUrl.pathname) && targetUrl.pathname !== '/') return;

          // Same-page click: do not replay transition curtain
          if (targetUrl.pathname === window.location.pathname) {
            if (!targetUrl.hash) {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
            return;
          }

          e.preventDefault();
          sessionStorage.setItem('fw-nav-switch', '1');

          const tl = gsap.timeline({
            onComplete: () => {
              window.location.href = targetUrl.href;
            },
          });
          tl.set(curtain, { yPercent: 100 })
            .to(curtain, { yPercent: 0, duration: 0.2, ease: 'power4.out' })
            .to(curtainBrand, { opacity: 1, duration: 0.1 }, 0.05);
        });
      });
    }
  }

  // Hero Proof Ticker (1-by-1 Shuffling of Corporate Credentials)
  const proofTicker = document.getElementById('hero-proof-ticker');
  const proofTitle = document.getElementById('proof-title');
  const proofSubtitle = document.getElementById('proof-subtitle');

  if (proofTicker && proofTitle && proofSubtitle) {
    const metrics = [
      { title: 'Est. 1988', subtitle: '3+ decades of fragrance innovation' },
      { title: '150+ Countries', subtitle: '60M+ units exported in the past year' },
      { title: '75M+ Units', subtitle: 'Annual production capacity' },
      { title: 'Global Suppliers', subtitle: 'IFF, Givaudan, CPL Aromas, MANE, Robertet' },
    ];

    let metricIdx = 0;

    setInterval(() => {
      metricIdx = (metricIdx + 1) % metrics.length;
      const next = metrics[metricIdx];

      if (typeof gsap !== 'undefined') {
        gsap.to(proofTicker, {
          y: -10,
          opacity: 0,
          duration: 0.28,
          ease: 'power2.in',
          onComplete: () => {
            proofTitle.textContent = next.title;
            proofSubtitle.textContent = next.subtitle;
            gsap.fromTo(
              proofTicker,
              { y: 12, opacity: 0 },
              { y: 0, opacity: 1, duration: 0.42, ease: 'power3.out' }
            );
          },
        });
      } else {
        proofTitle.textContent = next.title;
        proofSubtitle.textContent = next.subtitle;
      }
    }, 3000);
  }

  // Hero Background Carousel (Smooth Crossfade + Subtle Zoom)
  const slides = document.querySelectorAll('.hero-slide');
  const dots = document.querySelectorAll('.carousel-dot');

  if (slides.length > 1) {
    let current = 0;
    let timer = null;

    const goToSlide = (nextIdx) => {
      const target = (nextIdx + slides.length) % slides.length;
      if (target === current) return;

      const outSlide = slides[current];
      const inSlide = slides[target];

      dots.forEach((d, idx) => d.classList.toggle('is-active', idx === target));

      if (typeof gsap !== 'undefined') {
        gsap.set(inSlide, { autoAlpha: 0, scale: 1.05, zIndex: 1 });
        gsap.set(outSlide, { zIndex: 0 });
        gsap.to(inSlide, {
          autoAlpha: 1,
          scale: 1,
          duration: 1.15,
          ease: 'power2.out',
        });
        gsap.to(outSlide, {
          autoAlpha: 0,
          duration: 1.0,
          ease: 'power2.inOut',
        });
      } else {
        outSlide.classList.remove('is-active');
        inSlide.classList.add('is-active');
      }

      current = target;
    };

    const resetTimer = () => {
      if (timer) clearInterval(timer);
      timer = setInterval(() => goToSlide(current + 1), 5200);
    };

    if (typeof gsap !== 'undefined') {
      gsap.fromTo(slides[0], { scale: 1.05 }, { scale: 1, duration: 4.5, ease: 'power1.out' });
    }

    dots.forEach((dot) => {
      dot.addEventListener('click', () => {
        const idx = parseInt(dot.getAttribute('data-slide'), 10);
        goToSlide(idx);
        resetTimer();
      });
    });

    resetTimer();
  }

  // Our Brands | Full-Screen Scroll Showcase (stacked card deck + editorial copy left, vertical 3D bottles right)
  const bx = document.querySelector('.brands-x');
  if (bx) {
    const trios = bx.querySelectorAll('.bx-trio');
    const copies = bx.querySelectorAll('.bx-copy');
    const productGroups = bx.querySelectorAll('.bx-products');
    const mobileTabs = bx.querySelectorAll('.bx-mtab');
    const auras = bx.querySelectorAll('.bx-aura');
    const steps = bx.querySelectorAll('.bx-step');
    const bgLogos = bx.querySelectorAll('.bx-bg-logo');
    const bar = bx.querySelector('.bx-progress__bar');
    const visual = bx.querySelector('.bx-visual');
    const hasGsap = typeof gsap !== 'undefined';
    let active = 0;

    if (hasGsap) {
      trios.forEach((t, i) => { if (i !== 0) gsap.set(t, { autoAlpha: 0 }); });
      copies.forEach((c, i) => { if (i !== 0) gsap.set(c, { autoAlpha: 0 }); });
      productGroups.forEach((p, i) => { if (i !== 0) gsap.set(p, { autoAlpha: 0 }); });
    }

    const go = (next) => {
      if (next === active || !trios[next]) return;
      const prev = active;
      const dir = next > prev ? 1 : -1;
      active = next;

      mobileTabs.forEach((t, i) => t.classList.toggle('is-active', i === next));
      auras.forEach((a, i) => a.classList.toggle('is-active', i === next));
      bgLogos.forEach((l, i) => l.classList.toggle('is-active', i === next));
      if (bar && window.innerWidth <= 900) {
        bar.style.transform = `scaleX(${(next + 1) / trios.length})`;
      }

      const outT = trios[prev];
      const inT = trios[next];
      const outC = copies[prev];
      const inC = copies[next];
      const outP = productGroups[prev];
      const inP = productGroups[next];

      if (!hasGsap) {
        outT.classList.remove('is-active');
        inT.classList.add('is-active');
        outC.classList.remove('is-active');
        inC.classList.add('is-active');
        if (outP) outP.classList.remove('is-active');
        if (inP) inP.classList.add('is-active');
        return;
      }

      const outB = outT.querySelectorAll('.bx-bottle');
      const inB = inT.querySelectorAll('.bx-bottle');
      const inChildren = inC.querySelectorAll('.bx-copy__title, .bx-copy__desc, .bx-copy__cta');
      gsap.killTweensOf([outT, inT, outC, inC, ...outB, ...inB, ...inChildren]);

      // Outgoing bottles slide up (or down when scrolling back)
      gsap.to(outB, {
        yPercent: -125 * dir,
        opacity: 0,
        duration: 0.72,
        ease: 'power3.inOut',
        stagger: { each: 0.06, from: dir > 0 ? 'start' : 'end' },
      });
      gsap.to(outT.querySelector('.bx-glow'), { opacity: 0, duration: 0.4 });
      gsap.to(outT, {
        autoAlpha: 0,
        duration: 0.2,
        delay: 0.72,
        onComplete: () => outT.classList.remove('is-active'),
      });

      // Incoming bottles rise in from below (or drop in from above)
      inT.classList.add('is-active');
      gsap.set(inT, { autoAlpha: 1 });
      gsap.fromTo(
        inB,
        { yPercent: 125 * dir, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.95,
          delay: 0.18,
          ease: 'power4.out',
          stagger: { each: 0.075, from: dir > 0 ? 'start' : 'end' },
        }
      );
      gsap.fromTo(inT.querySelector('.bx-glow'), { opacity: 0 }, { opacity: 1, duration: 0.8, delay: 0.5 });

      // Copy crossfade + staggered element reveal on the left
      gsap.to(outC, {
        autoAlpha: 0,
        y: -14 * dir,
        duration: 0.3,
        ease: 'power2.in',
        onComplete: () => outC.classList.remove('is-active'),
      });
      inC.classList.add('is-active');
      gsap.set(inC, { autoAlpha: 1, y: 0 });
      gsap.fromTo(
        inChildren,
        { y: 18 * dir, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.62,
          delay: 0.2,
          stagger: 0.055,
          ease: 'power3.out',
        }
      );

      // Product cards transition with the active brand
      if (outP && inP) {
        gsap.to(outP, {
          autoAlpha: 0,
          y: -12 * dir,
          duration: 0.25,
          ease: 'power2.in',
          onComplete: () => outP.classList.remove('is-active'),
        });
        inP.classList.add('is-active');
        gsap.set(inP, { autoAlpha: 1, y: 0 });
        gsap.fromTo(
          inP.querySelectorAll('.bx-prod-card'),
          { y: 18 * dir, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.55, delay: 0.22, stagger: 0.06, ease: 'power3.out' }
        );
      }

      // Background watermark logo transitions with the bottles
      if (bgLogos[prev] && bgLogos[next]) {
        gsap.to(bgLogos[prev], { y: -36 * dir, opacity: 0, duration: 0.45, ease: 'power2.in' });
        gsap.fromTo(
          bgLogos[next],
          { y: 42 * dir, opacity: 0, scale: 0.96 },
          { y: 0, opacity: 0.085, scale: 1, duration: 0.85, delay: 0.15, ease: 'power3.out' }
        );
      }
    };

    // Mobile tabs scroll to the corresponding step (keeping scroll & active brand synced)
    mobileTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const idx = parseInt(tab.getAttribute('data-bx-target'), 10);
        if (steps[idx]) {
          const y = steps[idx].getBoundingClientRect().top + window.scrollY + 2;
          if (lenis) lenis.scrollTo(y);
          else window.scrollTo({ top: y, behavior: 'smooth' });
        } else {
          go(idx);
        }
      });
    });

    // Rounded product cards -> bottom prototype popup
    const toast = document.getElementById('bx-toast');
    let toastTimer = null;
    bx.querySelectorAll('[data-bx-prod]').forEach((prodCard) => {
      prodCard.addEventListener('click', () => {
        if (!toast) return;
        toast.classList.add('is-visible');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
          toast.classList.remove('is-visible');
        }, 2600);
      });
    });

    if (hasGsap && typeof ScrollTrigger !== 'undefined') {
      // Page background + header switch to the dark zone while this section is on screen
      ScrollTrigger.create({
        trigger: bx,
        start: 'top 55%',
        end: 'bottom 45%',
        onToggle: (self) => document.body.classList.toggle('is-dark-zone', self.isActive),
      });

      const track = bx.querySelector('.bx-track');
      if (track && bar) {
        ScrollTrigger.create({
          trigger: track,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          onUpdate: (self) => {
            bar.style.transform = `scaleX(${self.progress})`;
          },
        });
      }

      steps.forEach((step, idx) => {
        ScrollTrigger.create({
          trigger: step,
          start: 'top 50%',
          end: 'bottom 50%',
          onEnter: () => go(idx),
          onEnterBack: () => go(idx),
        });
      });
    }

    // Gentle pointer-driven 3D tilt on the bottle stage
    if (visual && hasGsap && window.matchMedia('(hover: hover)').matches) {
      const rY = gsap.quickTo(visual, 'rotateY', { duration: 0.6, ease: 'power3.out' });
      const rX = gsap.quickTo(visual, 'rotateX', { duration: 0.6, ease: 'power3.out' });
      bx.addEventListener('pointermove', (e) => {
        const r = bx.querySelector('.bx-stage').getBoundingClientRect();
        rY(((e.clientX - r.left) / r.width - 0.5) * 10);
        rX(-((e.clientY - r.top) / r.height - 0.5) * 6);
      });
      bx.addEventListener('pointerleave', () => { rY(0); rX(0); });
    }
  }

  // Why Choose Our Perfumes (Editorial Overlapping Showcase)
  const whySection = document.querySelector('#why-choose');
  if (whySection) {
    const panels = whySection.querySelectorAll('.why-panel');
    const whyTabs = whySection.querySelectorAll('.why-tab');
    const indicator = whySection.querySelector('.why-tabs-indicator');
    const prevWhy = whySection.querySelector('.why-arrow--prev');
    const nextWhy = whySection.querySelector('.why-arrow--next');
    const hasGsap = typeof gsap !== 'undefined';
    let whyIdx = 0;

    if (hasGsap) {
      panels.forEach((p, i) => { if (i !== 0) gsap.set(p, { autoAlpha: 0 }); });
    }

    const setWhy = (next) => {
      if (next === whyIdx || !panels[next]) return;
      const prev = whyIdx;
      const dir = next > prev ? 1 : -1;
      whyIdx = next;

      whyTabs.forEach((t, i) => {
        t.classList.toggle('is-active', i === next);
        t.setAttribute('aria-selected', i === next ? 'true' : 'false');
      });
      if (indicator) {
        indicator.style.transform = `translateX(${next * 100}%)`;
      }

      const outP = panels[prev];
      const inP = panels[next];
      if (!hasGsap) {
        outP.classList.remove('is-active');
        inP.classList.add('is-active');
        return;
      }

      gsap.killTweensOf([outP, inP]);
      gsap.to(outP, {
        autoAlpha: 0,
        duration: 0.45,
        ease: 'power2.inOut',
        onComplete: () => outP.classList.remove('is-active'),
      });
      inP.classList.add('is-active');
      gsap.fromTo(
        inP,
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 0.7, delay: 0.12, ease: 'power2.out' }
      );
    };

    let whyTimer = null;
    const resetWhyTimer = () => {
      clearInterval(whyTimer);
      whyTimer = setInterval(() => {
        setWhy((whyIdx + 1) % panels.length);
      }, 3000);
    };

    whyTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        setWhy(parseInt(tab.getAttribute('data-why-tab'), 10));
        resetWhyTimer();
      });
    });

    if (prevWhy) {
      prevWhy.addEventListener('click', () => {
        setWhy((whyIdx - 1 + panels.length) % panels.length);
        resetWhyTimer();
      });
    }

    if (nextWhy) {
      nextWhy.addEventListener('click', () => {
        setWhy((whyIdx + 1) % panels.length);
        resetWhyTimer();
      });
    }

    resetWhyTimer();
  }

  // Instagram Reels Carousel (always 1st slot green, infinite 5s rotation, looping videos)
  const reelsSection = document.querySelector('#reels');
  if (reelsSection) {
    const track = reelsSection.querySelector('.reels-track');
    const prevReel = reelsSection.querySelector('.reels-arrow--prev');
    const nextReel = reelsSection.querySelector('.reels-arrow--next');
    let reelTimer = null;
    let isSliding = false;

    let reelsInView = false;
    const ensureLooping = () => {
      if (!reelsInView) return;
      reelsSection.querySelectorAll('video').forEach((v) => {
        if (!v.getAttribute('src') && v.dataset.src) v.src = v.dataset.src;
        v.loop = true;
        v.muted = true;
        if (v.paused) v.play().catch(() => {});
      });
    };

    const syncFirstGreen = () => {
      if (!track) return;
      Array.from(track.children).forEach((c, i) => c.classList.toggle('is-active', i === 0));
    };

    const getStepW = () => {
      if (!track || !track.firstElementChild) return 340;
      const gap = parseFloat(getComputedStyle(track).gap) || 20;
      return track.firstElementChild.offsetWidth + gap;
    };

    const slideNext = () => {
      if (!track || isSliding || track.children.length < 2) return;
      isSliding = true;
      const stepW = getStepW();
      // Highlight incoming card entering slot 1
      Array.from(track.children).forEach((c, i) => c.classList.toggle('is-active', i === 1));
      track.style.transition = 'transform 0.68s cubic-bezier(0.22, 1, 0.36, 1)';
      track.style.transform = `translateX(-${stepW}px)`;

      setTimeout(() => {
        track.style.transition = 'none';
        track.appendChild(track.firstElementChild);
        track.style.transform = 'translateX(0)';
        void track.offsetWidth;
        syncFirstGreen();
        ensureLooping();
        isSliding = false;
      }, 700);
    };

    const slidePrev = () => {
      if (!track || isSliding || track.children.length < 2) return;
      isSliding = true;
      const stepW = getStepW();
      track.style.transition = 'none';
      track.prepend(track.lastElementChild);
      track.style.transform = `translateX(-${stepW}px)`;
      void track.offsetWidth;
      syncFirstGreen();
      track.style.transition = 'transform 0.68s cubic-bezier(0.22, 1, 0.36, 1)';
      track.style.transform = 'translateX(0)';

      setTimeout(() => {
        ensureLooping();
        isSliding = false;
      }, 700);
    };

    const resetReelTimer = () => {
      clearInterval(reelTimer);
      reelTimer = setInterval(slideNext, 5000);
    };

    if (prevReel) {
      prevReel.addEventListener('click', () => {
        slidePrev();
        resetReelTimer();
      });
    }

    if (nextReel) {
      nextReel.addEventListener('click', () => {
        slideNext();
        resetReelTimer();
      });
    }

    // Lazy-load reel videos only when the section approaches the viewport
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        reelsInView = entries[0].isIntersecting;
        if (reelsInView) ensureLooping();
        else reelsSection.querySelectorAll('video').forEach((v) => v.pause());
      }, { rootMargin: '300px 0px' }).observe(reelsSection);
    } else {
      reelsInView = true;
      ensureLooping();
    }
    syncFirstGreen();
    resetReelTimer();
  }

  // Our Bestseller Hotspots + Popular Products Carousel + Prototype Toast
  const toastEl = document.getElementById('bx-toast');
  let globalToastTimer = null;
  const showProtoToast = () => {
    if (!toastEl) return;
    toastEl.classList.add('is-visible');
    clearTimeout(globalToastTimer);
    globalToastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2600);
  };

  document.querySelectorAll('[data-bx-prod]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      showProtoToast();
    });
  });

  const offerForm = document.getElementById('offer-form');
  if (offerForm) {
    offerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      showProtoToast();
      offerForm.reset();
    });
  }

  document.querySelectorAll('[data-bs-spot]').forEach((spot) => {
    const dot = spot.querySelector('.bs-dot');
    if (dot) {
      dot.addEventListener('click', () => {
        spot.classList.toggle('is-open');
      });
    }
  });

  const popSection = document.querySelector('#popular');
  if (popSection) {
    const popViewport = popSection.querySelector('.pop-viewport');
    const popTrack = popSection.querySelector('.pop-track');
    const popCards = popSection.querySelectorAll('.pop-card');
    const prevPop = popSection.querySelector('.pop-arrow--prev');
    const nextPop = popSection.querySelector('.pop-arrow--next');

    const scrollPop = (dir) => {
      if (!popViewport || !popCards.length || !popTrack) return;
      const gap = parseFloat(getComputedStyle(popTrack).gap) || 24;
      const stepW = popCards[0].offsetWidth + gap;
      const maxScroll = popViewport.scrollWidth - popViewport.clientWidth;
      if (dir > 0 && popViewport.scrollLeft >= maxScroll - 8) {
        popViewport.scrollTo({ left: 0, behavior: 'smooth' });
      } else if (dir < 0 && popViewport.scrollLeft <= 8) {
        popViewport.scrollTo({ left: maxScroll, behavior: 'smooth' });
      } else {
        popViewport.scrollBy({ left: dir * stepW, behavior: 'smooth' });
      }
    };

    if (prevPop) prevPop.addEventListener('click', () => scrollPop(-1));
    if (nextPop) nextPop.addEventListener('click', () => scrollPop(1));

    // Manual mouse click-and-drag horizontal scrolling
    if (popViewport) {
      let isDown = false;
      let startX = 0;
      let startLeft = 0;
      let dragged = false;

      popViewport.addEventListener('pointerdown', (e) => {
        if (e.pointerType !== 'mouse') return;
        isDown = true;
        dragged = false;
        startX = e.clientX;
        startLeft = popViewport.scrollLeft;
        popViewport.classList.add('is-dragging');
      });

      window.addEventListener('pointermove', (e) => {
        if (!isDown) return;
        const dx = e.clientX - startX;
        if (Math.abs(dx) > 5) dragged = true;
        popViewport.scrollLeft = startLeft - dx;
      });

      window.addEventListener('pointerup', () => {
        if (!isDown) return;
        isDown = false;
        popViewport.classList.remove('is-dragging');
        if (dragged) {
          setTimeout(() => { dragged = false; }, 50);
        }
      });

      popViewport.addEventListener('click', (e) => {
        if (dragged) {
          e.preventDefault();
          e.stopPropagation();
        }
      }, true);
    }
  }

  // Image-Tracked Floating Preview
  const preview = document.querySelector('.tracked-preview');
  const previewImg = document.querySelector('.tracked-preview__img');
  const rows = document.querySelectorAll('.tracked-row');
  const hasHover = window.matchMedia('(hover: hover)').matches;

  if (hasHover && preview && previewImg && rows.length && typeof gsap !== 'undefined') {
    const pxTo = gsap.quickTo(preview, 'x', { duration: 0.35, ease: 'power3.out' });
    const pyTo = gsap.quickTo(preview, 'y', { duration: 0.35, ease: 'power3.out' });

    window.addEventListener('pointermove', (e) => {
      pxTo(e.clientX + 48);
      pyTo(e.clientY - 12);
    });

    rows.forEach((row) => {
      row.addEventListener('mouseenter', () => {
        const src = row.getAttribute('data-image');
        if (src && previewImg.src !== src) {
          previewImg.src = src;
        }
        gsap.to(preview, { opacity: 1, scale: 1, duration: 0.3, ease: 'power2.out' });
      });

      row.addEventListener('mouseleave', () => {
        gsap.to(preview, { opacity: 0, scale: 0.92, duration: 0.25, ease: 'power2.in' });
      });
    });
  }

  // GSAP Entrance & Scroll Reveals
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    const heroItems = document.querySelectorAll('[data-hero]');
    if (heroItems.length) {
      gsap.from(heroItems, {
        y: 26,
        opacity: 0,
        duration: 0.85,
        stagger: 0.08,
        ease: 'power3.out',
        delay: 0.2,
      });
    }

    const hotspots = document.querySelectorAll('.hotspot');
    if (hotspots.length) {
      gsap.from(hotspots, {
        scale: 0.9,
        opacity: 0,
        duration: 0.85,
        stagger: 0.15,
        ease: 'power3.out',
        delay: 0.45,
      });
    }

    document.querySelectorAll('[data-reveal]').forEach((el) => {
      gsap.from(el, {
        y: 28,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true,
        },
      });
    });

    document.querySelectorAll('[data-parallax]').forEach((wrap) => {
      const img = wrap.querySelector('img');
      if (!img) return;
      gsap.fromTo(
        img,
        { scale: 1.07, yPercent: -3 },
        {
          scale: 1.0,
          yPercent: 3,
          ease: 'none',
          scrollTrigger: {
            trigger: wrap,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    });
  }

  // Magnetic Hover Micro-Interaction on Hero Discover More CTA
  const heroCta = document.querySelector('.hero-cta-pill');
  if (heroCta && window.matchMedia('(hover: hover)').matches && typeof gsap !== 'undefined') {
    const mx = gsap.quickTo(heroCta, 'x', { duration: 0.35, ease: 'power3.out' });
    const my = gsap.quickTo(heroCta, 'y', { duration: 0.35, ease: 'power3.out' });

    heroCta.addEventListener('pointermove', (e) => {
      const rect = heroCta.getBoundingClientRect();
      const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 12;
      const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 8;
      mx(dx);
      my(dy - 2);
    });

    heroCta.addEventListener('pointerleave', () => {
      gsap.to(heroCta, { x: 0, y: 0, duration: 0.65, ease: 'elastic.out(1, 0.45)' });
    });
  }

  // Our Presence: Dotted Gray & Green Global Map (Survey-of-India-accurate dataset)
  const presenceCanvases = document.querySelectorAll('[data-presence-map]');
  if (presenceCanvases.length) {
    fetch('assets/presence-dots.json')
      .then((res) => res.json())
      .then((data) => {
        const renderAll = () => {
          presenceCanvases.forEach((canvas) => {
            const w = canvas.clientWidth;
            const h = canvas.clientHeight;
            if (!w || !h) return;
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.round(w * dpr);
            canvas.height = Math.round(h * dpr);
            const ctx = canvas.getContext('2d');
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, w, h);

            const step = Math.min(w / data.cols, h / data.rows);
            const ox = (w - step * data.cols) * 0.5;
            const oy = (h - step * data.rows) * 0.5;
            const rGray = Math.max(1.15, step * 0.27);
            const rGreen = Math.max(1.4, step * 0.32);

            // Draw small gray dots first
            ctx.fillStyle = '#c5c8c3';
            for (let i = 0; i < data.dots.length; i++) {
              const d = data.dots[i];
              if (d[2] === 0) {
                ctx.beginPath();
                ctx.arc(ox + (d[0] + 0.5) * step, oy + (d[1] + 0.5) * step, rGray, 0, Math.PI * 2);
                ctx.fill();
              }
            }

            // Draw lime-green dots for pinned countries
            ctx.fillStyle = '#c8f328';
            for (let i = 0; i < data.dots.length; i++) {
              const d = data.dots[i];
              if (d[2] === 1) {
                ctx.beginPath();
                ctx.arc(ox + (d[0] + 0.5) * step, oy + (d[1] + 0.5) * step, rGreen, 0, Math.PI * 2);
                ctx.fill();
              }
            }
          });
        };

        renderAll();
        window.addEventListener('resize', renderAll);
      })
      .catch(() => {});
  }

  // Our Journey: Architectural Horizontal Editorial Scroll + Drag (2004 - 2026)
  const journeySection = document.getElementById('journey');
  const journeyViewport = document.querySelector('[data-journey-viewport]');
  const journeyIdxEl = document.querySelector('[data-journey-idx]');
  const journeyFill = document.querySelector('[data-journey-fill]');
  const journeyJumpBtns = Array.from(document.querySelectorAll('[data-journey-jump]'));
  const journeyNodes = Array.from(document.querySelectorAll('[data-journey-node]'));

  if (journeySection && journeyViewport && journeyNodes.length) {
    const syncTimeline = () => {
      const maxScroll = Math.max(1, journeyViewport.scrollWidth - journeyViewport.clientWidth);
      const progress = Math.min(1, Math.max(0, journeyViewport.scrollLeft / maxScroll));

      // Activate slides based on proximity to the left-focus focal zone
      const vpRect = journeyViewport.getBoundingClientRect();
      const focalX = vpRect.left + vpRect.width * 0.28;
      let closestIdx = 0;
      let closestDist = Infinity;

      journeyNodes.forEach((node, idx) => {
        const r = node.getBoundingClientRect();
        const center = r.left + r.width * 0.35;
        const dist = Math.abs(center - focalX);
        if (dist < closestDist) {
          closestDist = dist;
          closestIdx = idx;
        }
      });

      journeyNodes.forEach((node, idx) => {
        node.classList.toggle('is-active', idx === closestIdx);
      });

      if (journeyIdxEl) {
        journeyIdxEl.textContent = String(closestIdx + 1).padStart(2, '0');
      }

      if (journeyFill) {
        journeyFill.style.transform = `scaleX(${Math.max(0.06, progress)})`;
      }

      journeyJumpBtns.forEach((btn, i) => {
        btn.classList.toggle('is-active', i === closestIdx);
      });
    };

    journeyJumpBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-journey-jump') || 0);
        const targetNode = journeyNodes[idx];
        if (!targetNode) return;
        const vpRect = journeyViewport.getBoundingClientRect();
        const nodeRect = targetNode.getBoundingClientRect();
        const delta = nodeRect.left - (vpRect.left + vpRect.width * 0.14);
        journeyViewport.scrollTo({ left: journeyViewport.scrollLeft + delta, behavior: 'smooth' });
      });
    });

    let isDragging = false;
    let dragStartX = 0;
    let dragStartScroll = 0;

    const handleVerticalScroll = () => {
      if (isDragging) return;
      const rect = journeySection.getBoundingClientRect();
      const scrollable = journeySection.offsetHeight - window.innerHeight;
      if (scrollable <= 0) return;
      const progress = Math.min(1, Math.max(0, -rect.top / scrollable));
      const maxScroll = Math.max(0, journeyViewport.scrollWidth - journeyViewport.clientWidth);
      journeyViewport.scrollLeft = progress * maxScroll;
      syncTimeline();
    };

    journeyViewport.addEventListener('pointerdown', (e) => {
      isDragging = true;
      dragStartX = e.clientX;
      dragStartScroll = journeyViewport.scrollLeft;
      journeyViewport.classList.add('is-dragging');
      if (journeyViewport.setPointerCapture) {
        journeyViewport.setPointerCapture(e.pointerId);
      }
    });

    journeyViewport.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const dx = e.clientX - dragStartX;
      journeyViewport.scrollLeft = dragStartScroll - dx;
      syncTimeline();
    });

    const endDrag = (e) => {
      if (!isDragging) return;
      isDragging = false;
      journeyViewport.classList.remove('is-dragging');
      if (e && journeyViewport.releasePointerCapture) {
        try { journeyViewport.releasePointerCapture(e.pointerId); } catch (_) {}
      }
    };

    journeyViewport.addEventListener('pointerup', endDrag);
    journeyViewport.addEventListener('pointercancel', endDrag);
    journeyViewport.addEventListener('scroll', syncTimeline, { passive: true });
    window.addEventListener('scroll', handleVerticalScroll, { passive: true });
    window.addEventListener('resize', syncTimeline);

    syncTimeline();
  }

  // Contact Form Toast
  const form = document.getElementById('concierge-form');
  const toast = document.getElementById('toast-notification');
  if (form && toast) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      toast.classList.add('is-visible');
      form.reset();
      setTimeout(() => toast.classList.remove('is-visible'), 4500);
    });
  }

  // Bottom-Center Preview Pill for Broken / Unbuilt Links
  let previewPill = document.querySelector('.fw-preview-pill');
  if (!previewPill) {
    previewPill = document.createElement('div');
    previewPill.className = 'fw-preview-pill';
    previewPill.setAttribute('role', 'status');
    previewPill.setAttribute('aria-live', 'polite');
    document.body.appendChild(previewPill);
  }
  let previewPillTimer = null;
  const showPreviewPill = (label) => {
    const clean = (label || '').trim();
    previewPill.innerHTML = clean
      ? `<strong>${clean}</strong> is not part of this preview yet.`
      : 'This feature is not part of this preview yet.';
    previewPill.classList.add('is-visible');
    clearTimeout(previewPillTimer);
    previewPillTimer = setTimeout(() => {
      previewPill.classList.remove('is-visible');
    }, 2800);
  };

  document.querySelectorAll('a[href]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const missingLabel = anchor.getAttribute('data-preview-missing');
      if (missingLabel) {
        e.preventDefault();
        showPreviewPill(missingLabel);
        return;
      }

      const rawHref = anchor.getAttribute('href');
      if (!rawHref || rawHref === '#') {
        e.preventDefault();
        showPreviewPill(anchor.textContent || 'Page');
        return;
      }

      if (rawHref.startsWith('#') && rawHref.length > 1) {
        const targetEl = document.querySelector(rawHref);
        if (!targetEl) {
          e.preventDefault();
          showPreviewPill(anchor.textContent || 'Section');
        }
      }
    });
  });

  // Concept Preview Popup (opens every time the site loads/refreshes)
  const previewBackdrop = document.createElement('div');
  previewBackdrop.className = 'fw-preview-backdrop';
  previewBackdrop.setAttribute('role', 'dialog');
  previewBackdrop.setAttribute('aria-modal', 'true');
  previewBackdrop.setAttribute('aria-labelledby', 'fw-preview-title');
  previewBackdrop.innerHTML = `
    <div class="fw-preview-modal">
      <button type="button" class="fw-preview-close" aria-label="Close preview notice">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
      </button>
      <div class="fw-preview-kicker">00 &middot; CONCEPT PREVIEW</div>
      <h2 class="fw-preview-title" id="fw-preview-title">A design prototype, not the final build</h2>
      <p class="fw-preview-copy">
        What you are browsing is our take on the experience we envision for Fragrance World, built to show direction and feel.
      </p>
      <p class="fw-preview-copy">
        Once we have your brand guidelines, imagery and product details, and hear what you love or want changed, we will refine it until it is unmistakably yours.
      </p>
      <div class="fw-preview-divider"></div>
      <p class="fw-preview-foot">As a prototype, expect a few things to break.</p>
      <button type="button" class="fw-preview-btn">Got it, continue browsing</button>
    </div>
  `;
  document.body.appendChild(previewBackdrop);

  requestAnimationFrame(() => {
    previewBackdrop.classList.add('is-open');
  });

  const closePreviewModal = () => {
    previewBackdrop.classList.remove('is-open');
    setTimeout(() => previewBackdrop.remove(), 300);
  };

  previewBackdrop.querySelector('.fw-preview-close').addEventListener('click', closePreviewModal);
  previewBackdrop.querySelector('.fw-preview-btn').addEventListener('click', closePreviewModal);
  previewBackdrop.addEventListener('click', (e) => {
    if (e.target === previewBackdrop) closePreviewModal();
  });

  // Floating Bottom-Right Cart Button + Upward Store Dropdown
  const cartWrap = document.createElement('div');
  cartWrap.className = 'fw-cart-wrap';
  cartWrap.innerHTML = `
    <div class="fw-cart-menu" role="menu" aria-label="Official Stores">
      <a href="https://frenchavenue.com/" target="_blank" rel="noopener" class="fw-cart-menu__link" role="menuitem">
        <span>French Avenue</span>
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>
      </a>
      <a href="https://streetorigins.co/" target="_blank" rel="noopener" class="fw-cart-menu__link" role="menuitem">
        <span>Street Origins</span>
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>
      </a>
    </div>
    <button type="button" class="fw-cart-fab" aria-label="Shop official stores" aria-expanded="false">
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="9" cy="20" r="1.5" />
        <circle cx="18" cy="20" r="1.5" />
        <path d="M2.5 3.5h3l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h8.8a1.5 1.5 0 0 0 1.45-1.15l1.6-6.75H6.5" />
      </svg>
    </button>
  `;
  document.body.appendChild(cartWrap);

  const cartFab = cartWrap.querySelector('.fw-cart-fab');
  const triggerCartNudge = () => {
    if (cartWrap.classList.contains('is-open')) return;
    cartFab.classList.remove('is-nudge');
    void cartFab.offsetWidth;
    cartFab.classList.add('is-nudge');
    setTimeout(() => cartFab.classList.remove('is-nudge'), 1000);
  };

  setTimeout(triggerCartNudge, 2500);
  setInterval(triggerCartNudge, 5000);

  cartFab.addEventListener('click', (e) => {
    e.stopPropagation();
    cartFab.classList.remove('is-clicked');
    void cartFab.offsetWidth;
    cartFab.classList.add('is-clicked');
    setTimeout(() => cartFab.classList.remove('is-clicked'), 550);
    const open = cartWrap.classList.toggle('is-open');
    cartFab.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  document.addEventListener('click', (e) => {
    if (!cartWrap.contains(e.target)) {
      cartWrap.classList.remove('is-open');
      cartFab.setAttribute('aria-expanded', 'false');
    }
  });
});
