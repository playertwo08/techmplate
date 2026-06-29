/* ============================================================
   EDIT THIS FILE TO TWEAK: animation speed, blob count,
   parallax intensity, scroll thresholds, and form behavior
   ============================================================ */

(function () {
  'use strict';

  /* ========== THEME MANAGEMENT ========== */

  var THEME_KEY = 'portfolio-theme';
  var currentTheme = localStorage.getItem(THEME_KEY);

  if (!currentTheme) {
    currentTheme = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }

  function getBlobColors(theme) {
    if (theme === 'light') return ['#0077cc', '#5e35b1', '#cfe0f0', '#b0c4de', '#a8d0e6'];
    return ['#00d4ff', '#7c3aed', '#1a1a2e', '#16213e', '#0f3460'];
  }

  function getParticleColor() {
    return currentTheme === 'light' ? 'rgba(0, 119, 204, 0.35)' : 'rgba(0, 212, 255, 0.35)';
  }

  function getParticleLineColor(opacity) {
    var c = currentTheme === 'light' ? '0, 119, 204' : '0, 212, 255';
    return 'rgba(' + c + ', ' + opacity + ')';
  }

  function getHeroGlowColor() {
    return currentTheme === 'light' ? 'rgba(0, 119, 204, 0.05)' : 'rgba(0, 212, 255, 0.05)';
  }

  function applyTheme(theme) {
    currentTheme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);
    blobColors = getBlobColors(theme);
    generateBlobs();
    if (particleCanvas) initParticles();
  }

  document.addEventListener('click', function (e) {
    var toggle = e.target.closest('#theme-toggle');
    if (!toggle) return;
    var next = currentTheme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
  });

  document.documentElement.setAttribute('data-theme', currentTheme);

  /* ============================================================
     PROJECT DATA — each object = one project card + modal.
     ============================================================ */
  var PROJECT_DATA = [
    {
      id: 0,
   title: 'Portfolio Template',
      shortDesc: 'A modern, responsive portfolio template for showcasing your work and skills.',
      fullDesc: 'Write a detailed description of this project here. Explain the problem you set out to solve, your approach, the tools you used, and the final outcome. You can replace all of this text with your own.',
      technologies: ['HTML', 'CSS', 'JavaScript'],
      images: [],
      link: '#'
    },
    {
      id: 1,
      title: 'Prototype Website',
      shortDesc: 'Brief description of the project, the problem it solved, and the technologies used',
      fullDesc: 'Write a detailed description of this project here. Explain the problem you set out to solve, your approach, the tools you used, and the final outcome. You can replace all of this text with your own.',
      technologies: ['HTML', 'CSS', 'JavaScript'],
      images: [],
      link: '#'
    },
    {
      id: 2,
      title: 'Project Title Three',
      shortDesc: 'Brief description of the project, the problem it solved, and the technologies used.',
      fullDesc: 'Write a detailed description of this project here. Explain the problem you set out to solve, your approach, the tools you used, and the final outcome. You can replace all of this text with your own.',
      technologies: ['Authentication Workflows', 'Team Collaboration'],
      images: [],
      link: '#'
    },
    {
      id: 3,
      title: 'Project Title Four',
      shortDesc: 'Brief description of the project, the problem it solved, and the technologies used.',
      fullDesc: 'Write a detailed description of this project here. Explain the problem you set out to solve, your approach, the tools you used, and the final outcome. You can replace all of this text with your own.',
      technologies: ['Authentication Workflows', 'Team Collaboration'],
      images: [],
      link: '#'
    }
  ];

  /* ============================================================
     PRICING MODAL DATA
     ============================================================ */

  var PRICING_PROJECTS = {
    website:    [0, 1],
    automation: [],
    tutorial:   []
  };

  var PRICING_DESCRIPTIONS = {
    website: 'Browse my past website projects and ready-to-use templates available for purchase.',
    automation: 'Check out my automation and data processing projects.',
    tutorial: 'View sample lessons, code review examples, and tutoring materials.'
  };
/*<!-- add the templates here-->*/
  var WEBSITE_TEMPLATES = [ 
    {
      id: 'portfolio-template',
      name: 'Portfolio Template',
      price: '$200',
      image: '',
      description: 'A modern, responsive portfolio template for showcasing your work and skills. Built with HTML, CSS, and JavaScript.',
      link: '#'
    },
  ];

  /* ========== CANVAS BACKGROUND BLOBS ========== */

  var canvas = document.getElementById('bg-canvas');
  var ctx = canvas ? canvas.getContext('2d') : null;

  var BLOB_COUNT = 10;
  var PARALLAX_STRENGTH = 0.4;
  var blobColors = getBlobColors(currentTheme);

  var blobs = [];
  var scrollY = 0;
  var time = 0;

  function resizeCanvas() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function createBlob(x, y, radius, color, opacity, speedX, speedY, parallax) {
    var pointCount = 6 + Math.floor(Math.random() * 6);
    var offsets = [];
    for (var i = 0; i < pointCount; i++) {
      offsets.push(0.55 + Math.random() * 0.45);
    }
    return {
      baseX: x, baseY: y, radius: radius, color: color, opacity: opacity,
      speedX: speedX, speedY: speedY, parallax: parallax,
      pointCount: pointCount, offsets: offsets, morphPhase: Math.random() * Math.PI * 2
    };
  }

  function generateBlobs() {
    blobs = [];
    if (!canvas) return;
    for (var i = 0; i < BLOB_COUNT; i++) {
      var x = Math.random() * canvas.width;
      var y = Math.random() * canvas.height;
      var radius = 120 + Math.random() * 280;
      var color = blobColors[Math.floor(Math.random() * blobColors.length)];
      var opacity = 0.02 + Math.random() * 0.05;
      var speedX = (Math.random() - 0.5) * 0.35;
      var speedY = (Math.random() - 0.5) * 0.35;
      var parallax = 0.2 + Math.random() * 0.8;
      blobs.push(createBlob(x, y, radius, color, opacity, speedX, speedY, parallax));
    }
  }

  function drawBlob(blob, cx, cy, t) {
    if (!ctx) return;
    var count = blob.pointCount;
    var offsets = blob.offsets;
    var r = blob.radius;
    var points = [];
    for (var i = 0; i < count; i++) {
      var angle = (i / count) * Math.PI * 2;
      var morphOffset = Math.sin(t * 0.8 + blob.morphPhase + i) * r * 0.06;
      var dist = r * offsets[i] + morphOffset;
      points.push({ x: cx + Math.cos(angle) * dist, y: cy + Math.sin(angle) * dist });
    }
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (var j = 0; j < count; j++) {
      var curr = points[j];
      var next = points[(j + 1) % count];
      var midX = (curr.x + next.x) / 2;
      var midY = (curr.y + next.y) / 2;
      var perpAngle = Math.atan2(next.y - curr.y, next.x - curr.x) + Math.PI / 2;
      var cpDist = r * 0.25;
      var cpx = midX + Math.cos(perpAngle) * cpDist;
      var cpy = midY + Math.sin(perpAngle) * cpDist;
      ctx.quadraticCurveTo(cpx, cpy, next.x, next.y);
    }
    ctx.closePath();
    var gradient = ctx.createRadialGradient(cx, cy, r * 0.05, cx, cy, r);
    gradient.addColorStop(0, blob.color);
    gradient.addColorStop(1, blob.color);
    ctx.fillStyle = gradient;
    ctx.globalAlpha = blob.opacity;
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  var DRIFT_SPEED = 60;

  function animateBlobs() {
    time += 0.01;
    if (!ctx || !canvas) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (var i = 0; i < blobs.length; i++) {
      var b = blobs[i];
      var cx = b.baseX + b.speedX * time * DRIFT_SPEED + scrollY * b.parallax * PARALLAX_STRENGTH;
      var cy = b.baseY + b.speedY * time * DRIFT_SPEED + scrollY * b.parallax * PARALLAX_STRENGTH;
      var drawX = cx % (canvas.width + b.radius * 2);
      var drawY = cy % (canvas.height + b.radius * 2);
      if (drawX < -b.radius) drawX += canvas.width + b.radius * 2;
      if (drawY < -b.radius) drawY += canvas.height + b.radius * 2;
      drawBlob(b, drawX, drawY, time);
    }
    requestAnimationFrame(animateBlobs);
  }

  /* ========== PARTICLE NETWORK ========== */

  var particleCanvas = document.getElementById('particle-canvas');
  var pctx = particleCanvas ? particleCanvas.getContext('2d') : null;
  var particles = [];
  var PARTICLE_COUNT = 45;
  var mouseX = -1000;
  var mouseY = -1000;

  function resizeParticleCanvas() {
    if (!particleCanvas) return;
    particleCanvas.width = window.innerWidth;
    particleCanvas.height = window.innerHeight;
  }

  function createParticle() {
    return {
      x: Math.random() * (particleCanvas ? particleCanvas.width : window.innerWidth),
      y: Math.random() * (particleCanvas ? particleCanvas.height : window.innerHeight),
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      radius: 1 + Math.random() * 2
    };
  }

  function initParticles() {
    particles = [];
    for (var i = 0; i < PARTICLE_COUNT; i++) {
      particles.push(createParticle());
    }
  }

  function animateParticles() {
    if (!pctx || !particleCanvas) return;
    pctx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);

    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0) p.x = particleCanvas.width;
      if (p.x > particleCanvas.width) p.x = 0;
      if (p.y < 0) p.y = particleCanvas.height;
      if (p.y > particleCanvas.height) p.y = 0;

      pctx.beginPath();
      pctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      pctx.fillStyle = getParticleColor();
      pctx.fill();

      for (var j = i + 1; j < particles.length; j++) {
        var p2 = particles[j];
        var dx = p.x - p2.x;
        var dy = p.y - p2.y;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 130) {
          pctx.beginPath();
          pctx.moveTo(p.x, p.y);
          pctx.lineTo(p2.x, p2.y);
          pctx.strokeStyle = getParticleLineColor(0.08 * (1 - dist / 130));
          pctx.lineWidth = 0.6;
          pctx.stroke();
        }
      }

      var mdx = p.x - mouseX;
      var mdy = p.y - mouseY;
      var mdist = Math.sqrt(mdx * mdx + mdy * mdy);
      if (mdist < 180) {
        pctx.beginPath();
        pctx.moveTo(p.x, p.y);
        pctx.lineTo(mouseX, mouseY);
        pctx.strokeStyle = getParticleLineColor(0.12 * (1 - mdist / 180));
        pctx.lineWidth = 0.8;
        pctx.stroke();
      }
    }
    requestAnimationFrame(animateParticles);
  }

  document.addEventListener('mousemove', function (e) {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  /* ========== CODE FRAGMENTS ========== */

  function setupCodeFragments() {
    var container = document.getElementById('code-fragments');
    if (!container) return;
    var fragments = ['</>', '{ }', 'const', '()', '//', 'func', '=>', 'import', 'class', '/* */', 'await', 'def'];
    for (var i = 0; i < 12; i++) {
      var el = document.createElement('span');
      el.className = 'code-fragment';
      el.textContent = fragments[Math.floor(Math.random() * fragments.length)];
      el.style.left = Math.random() * 90 + '%';
      el.style.fontSize = (0.7 + Math.random() * 0.6) + 'rem';
      el.style.animationDuration = (18 + Math.random() * 25) + 's';
      el.style.animationDelay = Math.random() * 20 + 's';
      el.style.opacity = (0.02 + Math.random() * 0.04);
      container.appendChild(el);
    }
  }

  /* ========== HERO TYPEWRITER ========== */

  function setupTypewriter() {
    var el = document.getElementById('typewriter');
    if (!el) return;
    var text = 'Your Title Here';
    var idx = 0;
    var isDeleting = false;
    function tick() {
      if (!isDeleting) {
        el.textContent = text.substring(0, idx + 1);
        idx++;
        if (idx === text.length) {
          setTimeout(function () { isDeleting = true; tick(); }, 2500);
          return;
        }
      } else {
        el.textContent = text.substring(0, idx);
        idx--;
        if (idx === 0) {
          isDeleting = false;
          setTimeout(tick, 800);
          return;
        }
      }
      setTimeout(tick, isDeleting ? 40 : 80);
    }
    setTimeout(tick, 400);
  }

  /* ========== HERO TITLE CHARACTER REVEAL ========== */

  function setupHeroTitleReveal() {
    var title = document.getElementById('hero-title');
    if (!title) return;
    var text = title.textContent;
    title.innerHTML = '';
    for (var i = 0; i < text.length; i++) {
      var span = document.createElement('span');
      span.className = 'char';
      span.textContent = text[i];
      span.style.animationDelay = (i * 0.06) + 's';
      title.appendChild(span);
    }
  }

  /* ========== ROTATING KEYWORDS ========== */

  function setupRotatingKeywords() {
    var container = document.querySelector('.rotating-keywords');
    if (!container) return;
    var spans = container.querySelectorAll('span');
    var current = 0;
    setInterval(function () {
      spans[current].classList.remove('active');
      current = (current + 1) % spans.length;
      spans[current].classList.add('active');
    }, 2200);
  }

  /* ========== HERO GLOW FOLLOW ========== */

  function setupHeroGlow() {
    var glow = document.getElementById('hero-glow');
    var welcome = document.getElementById('welcome');
    if (!glow || !welcome) return;
    welcome.addEventListener('mousemove', function (e) {
      var rect = welcome.getBoundingClientRect();
      var x = e.clientX - rect.left;
      var y = e.clientY - rect.top;
      glow.style.background = 'radial-gradient(circle 300px at ' + x + 'px ' + y + 'px, ' + getHeroGlowColor() + ', transparent 70%)';
    });
  }

  /* ========== WELCOME SECTION FADE-OUT ========== */

  var welcomeEl = document.getElementById('welcome');

  function handleWelcomeExit() {
    if (!welcomeEl) return;
    var fadePoint = window.innerHeight * 0.55;
    if (scrollY > fadePoint) {
      welcomeEl.style.opacity = '0';
      welcomeEl.style.transform = 'translateY(-30px)';
      welcomeEl.style.pointerEvents = 'none';
    } else {
      welcomeEl.style.opacity = '1';
      welcomeEl.style.transform = 'translateY(0)';
      welcomeEl.style.pointerEvents = 'auto';
    }
  }

  /* ========== NAVBAR SHOW / HIDE ========== */

  var navbar = document.getElementById('navbar');

  function handleNavbar() {
    if (!navbar) return;
    var showPoint = window.innerHeight * 0.45;
    if (scrollY > showPoint) {
      navbar.classList.add('visible');
    } else {
      navbar.classList.remove('visible');
    }
  }

  /* ========== SCROLL PROGRESS BAR ========== */

  function updateScrollProgress() {
    var bar = document.getElementById('scroll-progress');
    if (!bar) return;
    var scrollTop = window.scrollY || document.documentElement.scrollTop;
    var docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    var progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    bar.style.width = progress + '%';
  }

  /* ========== SCROLL LISTENER ========== */

  window.addEventListener('scroll', function () {
    scrollY = window.scrollY || window.pageYOffset;
    handleWelcomeExit();
    handleNavbar();
    updateScrollProgress();
  }, { passive: true });

  /* ========== SECTION SCROLL REVEALS ========== */

  function setupReveals() {
    var revealThreshold = 0.12;
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
        }
      });
    }, { threshold: revealThreshold, rootMargin: '0px 0px -30px 0px' });

    var sections = document.querySelectorAll('.section');
    for (var i = 0; i < sections.length; i++) {
      sections[i].classList.add('reveal-hidden');
      revealObserver.observe(sections[i]);
    }
  }

  /* ========== SKILL TAGS STAGGER REVEAL ========== */

  function setupSkillTagReveal() {
    var tags = document.querySelectorAll('#tech-tags .skill-tag');
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var allTags = entry.target.querySelectorAll('.skill-tag');
          allTags.forEach(function (tag, idx) {
            setTimeout(function () {
              tag.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
              tag.classList.add('revealed');
            }, idx * 60);
          });
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });

    var tagsContainer = document.getElementById('tech-tags');
    if (tagsContainer) observer.observe(tagsContainer);
  }

  /* ========== SOFT SKILL PROGRESS BARS ========== */

  function setupSoftSkillBars() {
    var list = document.getElementById('soft-skills-list');
    if (!list) return;
    var items = list.querySelectorAll('li');
    var percentages = [90, 95, 85, 88, 80, 92];
    items.forEach(function (li, idx) {
      var bar = document.createElement('span');
      bar.className = 'soft-skill-bar';
      bar.dataset.width = percentages[idx] + '%';
      li.appendChild(bar);
    });

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var bars = list.querySelectorAll('.soft-skill-bar');
          bars.forEach(function (bar) {
            bar.style.width = bar.dataset.width;
          });
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });
    observer.observe(list);
  }

  /* ========== ACHIEVEMENTS TIMELINE DRAW ========== */

  function setupAchievementsTimeline() {
    var timeline = document.getElementById('achievements-timeline');
    var items = document.querySelectorAll('.achievement-item');
    if (!timeline || items.length === 0) return;

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
        }
      });
    }, { threshold: 0.2, rootMargin: '0px 0px -50px 0px' });

    items.forEach(function (item, idx) {
      item.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
      item.style.transitionDelay = (idx * 0.15) + 's';
      observer.observe(item);
    });

    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var rect = timeline.parentElement.getBoundingClientRect();
          var sectionTop = rect.top;
          var listener = function () {
            var current = window.scrollY || window.pageYOffset;
            var start = sectionTop + window.scrollY;
            var progress = Math.min(1, Math.max(0, (current - start + window.innerHeight * 0.3) / (window.innerHeight * 0.6)));
            timeline.style.setProperty('--fill', progress * 100 + '%');
            if (timeline.querySelector('::before')) {
              timeline.style.setProperty('--h', progress * 100 + '%');
            }
          };
          listener();
          document.addEventListener('scroll', listener, { passive: true });
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    if (timeline.parentElement) sectionObserver.observe(timeline.parentElement);
  }

  /* ========== PRICING CARDS STAGGER ========== */

  function setupPricingReveal() {
    var cards = document.querySelectorAll('.pricing-card');
    if (cards.length === 0) return;
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var allCards = entry.target.querySelectorAll('.pricing-card');
          allCards.forEach(function (card, idx) {
            setTimeout(function () {
              card.classList.add('revealed');
            }, idx * 180);
          });
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    var grid = document.querySelector('.pricing-grid');
    if (grid) observer.observe(grid);
  }

  /* ========== PRICING CHECK MARK ANIMATION ========== */

  function setupPricingChecks() {
    var lists = document.querySelectorAll('.pricing-features');
    if (lists.length === 0) return;
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var items = entry.target.querySelectorAll('li');
          items.forEach(function (li, idx) {
            setTimeout(function () {
              li.classList.add('checked');
            }, idx * 150);
          });
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });
    lists.forEach(function (list) { observer.observe(list); });
  }

  /* ========== CIRCUIT LINES DRAW ========== */

  function setupCircuitLines() {
    var paths = document.querySelectorAll('.circuit-line-path');
    var nodes = document.querySelectorAll('.circuit-node');
    if (paths.length === 0) return;

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          paths.forEach(function (path, idx) {
            setTimeout(function () {
              path.classList.add('drawn');
            }, idx * 250);
          });
          nodes.forEach(function (node, idx) {
            setTimeout(function () {
              node.classList.add('lit');
              node.style.animationDelay = (idx * 0.3) + 's';
            }, 600 + idx * 250);
          });
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });

    var circuitContainer = document.getElementById('circuit-lines');
    if (circuitContainer) observer.observe(circuitContainer);
  }

  /* ========== 3D TILT FOR PROFILE PHOTO ========== */

  function setupProfileTilt() {
    var wrapper = document.getElementById('profile-wrapper');
    if (!wrapper) return;
    var photo = wrapper.querySelector('.profile-photo-placeholder');
    if (!photo) return;

    wrapper.addEventListener('mousemove', function (e) {
      var rect = wrapper.getBoundingClientRect();
      var x = e.clientX - rect.left;
      var y = e.clientY - rect.top;
      var centerX = rect.width / 2;
      var centerY = rect.height / 2;
      var rotateX = ((y - centerY) / centerY) * -12;
      var rotateY = ((x - centerX) / centerX) * 12;
      photo.style.transform = 'rotateX(' + rotateX + 'deg) rotateY(' + rotateY + 'deg)';
    });

    wrapper.addEventListener('mouseleave', function () {
      photo.style.transform = 'rotateX(0deg) rotateY(0deg)';
    });
  }

  /* ========== 3D TILT FOR PROJECT CARDS ========== */

  function setupProjectCardTilt() {
    var cards = document.querySelectorAll('.project-card');
    cards.forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var rect = card.getBoundingClientRect();
        var x = e.clientX - rect.left;
        var y = e.clientY - rect.top;
        var centerX = rect.width / 2;
        var centerY = rect.height / 2;
        var rotateX = ((y - centerY) / centerY) * -6;
        var rotateY = ((x - centerX) / centerX) * 6;
        card.style.transform = 'perspective(1000px) rotateX(' + rotateX + 'deg) rotateY(' + rotateY + 'deg) translateY(-4px)';
      });
      card.addEventListener('mouseleave', function () {
        card.style.transform = '';
      });
    });
  }

  /* ========== MAGNETIC BUTTONS ========== */

  function setupMagneticButtons() {
    var btns = document.querySelectorAll('.magnetic-btn');
    btns.forEach(function (btn) {
      btn.addEventListener('mousemove', function (e) {
        var rect = btn.getBoundingClientRect();
        var x = e.clientX - rect.left - rect.width / 2;
        var y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = 'translate(' + x * 0.2 + 'px, ' + y * 0.2 + 'px)';
      });
      btn.addEventListener('mouseleave', function () {
        btn.style.transform = '';
      });
    });
  }

  /* ========== RIPPLE EFFECT ON BUTTONS ========== */

  function setupRipple() {
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('.btn');
      if (!btn) return;
      var ripple = document.createElement('span');
      ripple.className = 'ripple';
      var rect = btn.getBoundingClientRect();
      var size = Math.max(rect.width, rect.height);
      ripple.style.width = ripple.style.height = size + 'px';
      ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
      ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
      btn.appendChild(ripple);
      setTimeout(function () { if (ripple.parentNode) ripple.parentNode.removeChild(ripple); }, 600);
    });
  }

  /* ========== SOCIAL LINKS STAGGER ========== */

  function setupSocialLinkReveal() {
    var links = document.querySelectorAll('.social-link');
    if (links.length === 0) return;
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          links.forEach(function (link, idx) {
            setTimeout(function () {
              link.classList.add('revealed');
            }, idx * 150);
          });
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });
    var socialContainer = document.querySelector('.social-links');
    if (socialContainer) observer.observe(socialContainer);
  }

  /* ========== PROJECT CARD REVEAL STAGGER ========== */

  function setupProjectCardReveal() {
    var cards = document.querySelectorAll('.project-card');
    if (cards.length === 0) return;
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var allCards = entry.target.querySelectorAll('.project-card');
          allCards.forEach(function (card, idx) {
            setTimeout(function () {
              card.classList.add('revealed');
            }, idx * 150);
          });
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    var grid = document.querySelector('.projects-grid');
    if (grid) observer.observe(grid);
  }

  /* ========== HAMBURGER MENU TOGGLE ========== */

  function setupHamburger() {
    var hamburger = document.querySelector('.hamburger');
    var navbarEl = document.getElementById('navbar');
    var navLinks = document.querySelectorAll('.nav-links a');
    if (!hamburger || !navbarEl) return;
    hamburger.addEventListener('click', function () {
      var isOpen = navbarEl.classList.toggle('nav-open');
      hamburger.setAttribute('aria-expanded', isOpen);
    });
    for (var i = 0; i < navLinks.length; i++) {
      navLinks[i].addEventListener('click', function () {
        navbarEl.classList.remove('nav-open');
        hamburger.setAttribute('aria-expanded', 'false');
      });
    }
  }

  /* ========== SMOOTH SCROLL FOR ANCHOR LINKS ========== */

  function setupSmoothScroll() {
    var links = document.querySelectorAll('a[href^="#"]');
    for (var i = 0; i < links.length; i++) {
      links[i].addEventListener('click', function (e) {
        var href = this.getAttribute('href');
        if (href === '#') return;
        var target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    }
  }

  /* ========== CONTACT FORM HANDLER ========== */

  function setupForm() {
    var form = document.getElementById('contact-form');
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = form.querySelector('button[type="submit"]');
      var originalText = btn.textContent;
      btn.textContent = 'Sending...';
      btn.disabled = true;
      fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { 'Accept': 'application/json' }
      }).then(function (response) {
        if (response.ok) {
          btn.textContent = 'Message Sent!';
          btn.style.background = 'linear-gradient(135deg, #00d4ff, #7c3aed)';
          form.reset();
          setTimeout(function () {
            btn.textContent = originalText;
            btn.style.background = '';
            btn.disabled = false;
          }, 3000);
        } else {
          return response.json().then(function (data) {
            throw new Error(data.error || 'Submission failed');
          });
        }
      }).catch(function () {
        btn.textContent = 'Error — Try Again';
        btn.style.background = 'linear-gradient(135deg, #ff4757, #ff6b81)';
        setTimeout(function () {
          btn.textContent = originalText;
          btn.style.background = '';
          btn.disabled = false;
        }, 3000);
      });
    });
  }

  /* ========== PROJECT MODAL ========== */

  function setupModal() {
    var overlay = document.getElementById('project-modal');
    var closeBtn = overlay ? overlay.querySelector('.modal-close') : null;
    if (!overlay) return;

    function openModal(projectId) {
      var data = PROJECT_DATA.find(function (p) { return p.id === projectId; });
      if (!data) return;
      var gallery = document.getElementById('modal-gallery');
      gallery.innerHTML = '';
      if (data.images && data.images.length > 0) {
        data.images.forEach(function (src) {
          var img = document.createElement('img');
          img.src = src;
          img.alt = data.title;
          gallery.appendChild(img);
        });
      } else {
        var placeholder = document.createElement('div');
        placeholder.className = 'image-placeholder';
        placeholder.textContent = 'Project Images';
        placeholder.style.height = '200px';
        gallery.appendChild(placeholder);
      }
      document.getElementById('modal-title').textContent = data.title;
      document.getElementById('modal-meta').textContent = data.technologies.join('  ·  ');
      document.getElementById('modal-desc').textContent = data.fullDesc;
      var techContainer = document.getElementById('modal-tech');
      techContainer.innerHTML = '';
      data.technologies.forEach(function (tech) {
        var tag = document.createElement('span');
        tag.className = 'skill-tag';
        tag.textContent = tech;
        techContainer.appendChild(tag);
      });
      var linkEl = document.getElementById('modal-link');
      if (data.link && data.link !== '#') {
        linkEl.href = data.link;
      } else {
        linkEl.href = '#';
      }
      overlay.classList.add('open');
      overlay.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }

    function closeModal() {
      overlay.classList.remove('open');
      overlay.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    var cards = document.querySelectorAll('.project-card');
    for (var i = 0; i < cards.length; i++) {
      cards[i].addEventListener('click', function (e) {
        var id = parseInt(this.getAttribute('data-project-id'), 10);
        if (!isNaN(id)) openModal(id);
      });
    }

    var triggerLinks = document.querySelectorAll('.view-case-study');
    for (var j = 0; j < triggerLinks.length; j++) {
      triggerLinks[j].addEventListener('click', function (e) {
        e.stopPropagation();
        var id = parseInt(this.getAttribute('data-project-id'), 10);
        if (!isNaN(id)) openModal(id);
      });
    }

    if (closeBtn) closeBtn.addEventListener('click', closeModal);

    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) closeModal();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && overlay.classList.contains('open')) closeModal();
    });
  }

  /* ========== PRICING MODAL ========== */

  function setupPricingModal() {
    var overlay = document.getElementById('pricing-modal');
    var closeBtn = overlay ? overlay.querySelector('.modal-close') : null;
    if (!overlay) return;

    function openPricingModal(pricingType) {
      var titleEl = document.getElementById('pricing-modal-title');
      var descEl = document.getElementById('pricing-modal-desc');
      var projectsGrid = document.getElementById('pricing-modal-projects');
      var templatesSection = document.getElementById('templates-section');
      var templatesGrid = document.getElementById('templates-grid');
      var purchaseWrapper = document.getElementById('purchase-form-wrapper');

      var titles = {
        website: 'Website Services',
        automation: 'AI Automation Services',
        tutorial: 'Tutorial Services'
      };
      titleEl.textContent = titles[pricingType] || 'Service Details';
      descEl.textContent = PRICING_DESCRIPTIONS[pricingType] || '';

      purchaseWrapper.style.display = 'none';
      document.getElementById('purchase-form').reset();

      projectsGrid.innerHTML = '';
      var projectIds = PRICING_PROJECTS[pricingType] || [];
      if (projectIds.length > 0) {
        projectIds.forEach(function(pid) {
          var project = PROJECT_DATA.find(function(p) { return p.id === pid; });
          if (project) {
            var card = document.createElement('div');
            card.className = 'pricing-project-card';
            var imgHtml = project.images && project.images.length > 0
              ? '<img src="' + project.images[0] + '" alt="' + project.title + '">'
              : '<div class="image-placeholder">No Image</div>';
            var linkHtml = project.link && project.link !== '#'
              ? '<a href="' + project.link + '" target="_blank" rel="noopener" class="project-link">View Live &rarr;</a>'
              : '';
            card.innerHTML =
              '<div class="pricing-project-image">' + imgHtml + '</div>' +
              '<div class="pricing-project-info">' +
                '<h4>' + project.title + '</h4>' +
                '<p>' + project.shortDesc + '</p>' +
                linkHtml +
              '</div>';
            projectsGrid.appendChild(card);
          }
        });
      } else {
        projectsGrid.innerHTML = '<p class="pricing-no-projects">Projects coming soon. <a href="#contact">Contact me</a> to discuss your needs.</p>';
      }

      if (pricingType === 'website' && WEBSITE_TEMPLATES.length > 0) {
        templatesSection.style.display = 'block';
        templatesGrid.innerHTML = '';
        WEBSITE_TEMPLATES.forEach(function(tmpl) {
          var card = document.createElement('div');
          card.className = 'template-card';
          card.innerHTML =
            (tmpl.image ? '<div class="template-image"><img src="' + tmpl.image + '" alt="' + tmpl.name + '"></div>' : '<div class="template-image"><div class="image-placeholder">Template Preview</div></div>') +
            '<div class="template-info">' +
              '<h4>' + tmpl.name + '</h4>' +
              '<p class="template-desc">' + tmpl.description + '</p>' +
              '<div class="template-footer">' +
                '<span class="template-price">' + tmpl.price + '</span>' +
                '<button class="btn btn-primary btn-sm buy-template-btn" data-template="' + tmpl.name + '" data-price="' + tmpl.price + '">Buy Now</button>' +
              '</div>' +
            '</div>';
          templatesGrid.appendChild(card);
        });
      } else {
        templatesSection.style.display = 'none';
      }

      overlay.classList.add('open');
      overlay.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }

    function closePricingModal() {
      overlay.classList.remove('open');
      overlay.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    var cards = document.querySelectorAll('.pricing-card');
    cards.forEach(function(card) {
      card.addEventListener('click', function(e) {
        var type = this.getAttribute('data-pricing-type');
        if (type) openPricingModal(type);
      });
    });

    var sampleBtns = document.querySelectorAll('.view-pricing-samples');
    sampleBtns.forEach(function(btn) {
      btn.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        var card = this.closest('.pricing-card');
        var type = card ? card.getAttribute('data-pricing-type') : null;
        if (type) openPricingModal(type);
      });
    });

    var ctaBtns = document.querySelectorAll('.pricing-card .btn-primary');
    ctaBtns.forEach(function(btn) {
      btn.addEventListener('click', function(e) {
        e.stopPropagation();
      });
    });

    overlay.addEventListener('click', function(e) {
      var buyBtn = e.target.closest('.buy-template-btn');
      if (buyBtn) {
        e.stopPropagation();
        var templateName = buyBtn.getAttribute('data-template');
        var templatePrice = buyBtn.getAttribute('data-price');
        document.getElementById('purchase-template').value = templateName;
        document.getElementById('purchase-price').value = templatePrice;
        document.getElementById('purchase-subject').value = 'Purchase Request: ' + templateName + ' (' + templatePrice + ')';
        document.getElementById('purchase-preview').textContent = 'Template: ' + templateName + ' \u2014 ' + templatePrice;
        var purchaseWrapper = document.getElementById('purchase-form-wrapper');
        purchaseWrapper.style.display = 'block';
        purchaseWrapper.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }

      var cancelBtn = e.target.closest('.cancel-purchase');
      if (cancelBtn) {
        document.getElementById('purchase-form-wrapper').style.display = 'none';
        document.getElementById('purchase-form').reset();
      }
    });

    if (closeBtn) closeBtn.addEventListener('click', closePricingModal);

    overlay.addEventListener('click', function(e) {
      if (e.target === overlay) closePricingModal();
    });

    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && overlay.classList.contains('open')) closePricingModal();
    });

    var purchaseForm = document.getElementById('purchase-form');
    if (purchaseForm) {
      purchaseForm.addEventListener('submit', function(e) {
        e.preventDefault();
        var btn = purchaseForm.querySelector('button[type="submit"]');
        var originalText = btn.textContent;
        btn.textContent = 'Sending...';
        btn.disabled = true;
        fetch(purchaseForm.action, {
          method: 'POST',
          body: new FormData(purchaseForm),
          headers: { 'Accept': 'application/json' }
        }).then(function(response) {
          if (response.ok) {
            btn.textContent = 'Request Sent!';
            btn.style.background = 'linear-gradient(135deg, #00d4ff, #7c3aed)';
            purchaseForm.reset();
            setTimeout(function() {
              btn.textContent = originalText;
              btn.style.background = '';
              btn.disabled = false;
              document.getElementById('purchase-form-wrapper').style.display = 'none';
            }, 3000);
          } else {
            throw new Error('Submission failed');
          }
        }).catch(function() {
          btn.textContent = 'Error \u2014 Try Again';
          btn.style.background = 'linear-gradient(135deg, #ff4757, #ff6b81)';
          setTimeout(function() {
            btn.textContent = originalText;
            btn.style.background = '';
            btn.disabled = false;
          }, 3000);
        });
      });
    }
  }

  /* ========== INITIALIZATION ========== */

  function init() {
    resizeCanvas();
    generateBlobs();
    if (ctx) animateBlobs();

    resizeParticleCanvas();
    initParticles();
    if (pctx) animateParticles();

    setupCodeFragments();
    setupTypewriter();
    setupHeroTitleReveal();
    setupRotatingKeywords();
    setupHeroGlow();
    setupReveals();
    setupSkillTagReveal();
    setupSoftSkillBars();
    setupAchievementsTimeline();
    setupPricingReveal();
    setupPricingChecks();
    setupCircuitLines();
    setupProfileTilt();
    setupProjectCardTilt();
    setupMagneticButtons();
    setupRipple();
    setupSocialLinkReveal();
    setupProjectCardReveal();
    setupHamburger();
    setupSmoothScroll();
    setupForm();
    setupModal();
    setupPricingModal();
  }

  window.addEventListener('resize', function () {
    resizeCanvas();
    generateBlobs();
    resizeParticleCanvas();
    initParticles();
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
