/**
 * Portfolio interactions
 * - Mobile nav toggle
 * - Header scroll state
 * - Smooth scroll with header offset
 * - Active nav link on scroll
 * - Project filtering
 * - Scroll reveal (respect reduced motion)
 * - GitHub API (graceful fallback)
 * - Footer year
 */
(function () {
  'use strict';

  var header = document.getElementById('site-header');
  var toggle = document.getElementById('nav-toggle');
  var menu = document.getElementById('nav-menu');
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link[href^="#"]'));
  var sections = Array.prototype.slice.call(document.querySelectorAll('main section[id]'));
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* -------------------- Header scroll -------------------- */
  function onScrollHeader() {
    if (!header) return;
    if (window.scrollY > 10) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();

  /* -------------------- Mobile nav -------------------- */
  function openMenu() {
    toggle.classList.add('active');
    menu.classList.add('open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close menu');
    document.body.classList.add('nav-open');
  }

  function closeMenu() {
    toggle.classList.remove('active');
    menu.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
    document.body.classList.remove('nav-open');
  }

  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      var isOpen = menu.classList.contains('open');
      if (isOpen) closeMenu(); else openMenu();
    });

    // Close on outside click
    document.addEventListener('click', function (e) {
      if (!menu.classList.contains('open')) return;
      if (header && !header.contains(e.target)) {
        closeMenu();
      }
    });

    // Close on Escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('open')) {
        closeMenu();
        toggle.focus();
      }
    });

    // Reset on desktop resize
    var resizeTimer;
    window.addEventListener('resize', function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        if (window.innerWidth > 860 && menu.classList.contains('open')) {
          closeMenu();
        }
      }, 100);
    });
  }

  /* -------------------- Smooth scroll with offset -------------------- */
  function getHeaderOffset() {
    return header ? header.offsetHeight : 72;
  }

  function smoothScrollTo(target) {
    var el = typeof target === 'string' ? document.querySelector(target) : target;
    if (!el) return;
    var top = el.getBoundingClientRect().top + window.scrollY - getHeaderOffset() + 2;
    if (reduceMotion) {
      window.scrollTo(0, top);
    } else {
      window.scrollTo({ top: top, behavior: 'smooth' });
    }
  }

  // Handle in-page anchor clicks
  document.addEventListener('click', function (e) {
    var link = e.target.closest('a[href^="#"]');
    if (!link) return;
    var href = link.getAttribute('href');
    if (!href || href === '#') return;
    var target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    closeMenu();
    smoothScrollTo(target);
    // Update hash without jump
    if (history.pushState) {
      history.pushState(null, '', href);
    } else {
      window.location.hash = href;
    }
  });

  /* -------------------- Active nav link -------------------- */
  function setActiveLink() {
    var offset = getHeaderOffset() + 120;
    var currentId = '';
    for (var i = 0; i < sections.length; i++) {
      var sec = sections[i];
      var rect = sec.getBoundingClientRect();
      var top = rect.top + window.scrollY - offset;
      var bottom = top + sec.offsetHeight;
      if (window.scrollY >= top && window.scrollY < bottom) {
        currentId = sec.id;
        break;
      }
    }
    // Bottom of page fallback
    if ((window.innerHeight + window.scrollY) >= (document.body.offsetHeight - 50)) {
      var last = sections[sections.length - 1];
      if (last) currentId = last.id;
    }

    navLinks.forEach(function (link) {
      var href = link.getAttribute('href');
      var match = href === '#' + currentId;
      link.classList.toggle('active', match);
      if (match) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  window.addEventListener('scroll', setActiveLink, { passive: true });
  window.addEventListener('resize', setActiveLink);
  setActiveLink();

  /* -------------------- Project filters -------------------- */
  var filterButtons = Array.prototype.slice.call(document.querySelectorAll('.filter-btn[data-filter]'));
  var projectCards = Array.prototype.slice.call(document.querySelectorAll('.project-card[data-category]'));

  function applyFilter(filter) {
    projectCards.forEach(function (card) {
      var cats = (card.getAttribute('data-category') || '').split(/\s+/);
      var match = filter === 'all' || cats.indexOf(filter) !== -1;
      card.classList.toggle('is-hidden', !match);
    });
  }

  filterButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var filter = btn.getAttribute('data-filter');
      filterButtons.forEach(function (b) { b.classList.toggle('active', b === btn); });
      applyFilter(filter);
    });
  });

  /* -------------------- Scroll reveal -------------------- */
  function initReveal() {
    var targets = Array.prototype.slice.call(document.querySelectorAll(
      '.skill-card, .timeline-item, .project-card, .edu-card, .contact-card, .stat-card, .repo-card, .more-item, .about-text, .about-details'
    ));

    targets.forEach(function (el) { el.classList.add('reveal'); });

    if (reduceMotion || !('IntersectionObserver' in window)) {
      targets.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    targets.forEach(function (el) { observer.observe(el); });
  }

  initReveal();

  /* -------------------- GitHub API -------------------- */
  var GITHUB_USER = 'Shrooooyes';
  var repoGrid = document.getElementById('repo-grid');
  var statRepos = document.getElementById('stat-repos');
  var statFollowers = document.getElementById('stat-followers');
  var statFollowing = document.getElementById('stat-following');
  var githubNote = document.getElementById('github-note');

  // Fallback repos (shown if API fails / rate-limited)
  var fallbackRepos = [
    { name: 'FUCOS-Progamming-Language', html_url: 'https://github.com/Shrooooyes/FUCOS-Progamming-Language', description: 'Custom interpreted programming language built in C++.', language: 'C++', stargazers_count: 0, forks_count: 0 },
    { name: 'Garbage-AI-Chatbot', html_url: 'https://github.com/Shrooooyes/Garbage-AI-Chatbot', description: 'AI-powered waste management assistant with YOLO detection, RAG retrieval, and LLM answers.', language: 'Python', stargazers_count: 0, forks_count: 0 },
    { name: 'WebRTC_WebApp', html_url: 'https://github.com/Shrooooyes/WebRTC_WebApp', description: 'LAN peer-to-peer video calling app using WebRTC mesh architecture and Socket.IO signaling.', language: 'JavaScript', stargazers_count: 0, forks_count: 0 },
    { name: 'Data-Migration', html_url: 'https://github.com/Shrooooyes/Data-Migration', description: 'Python-based data migration and transformation project.', language: 'Python', stargazers_count: 0, forks_count: 0 },
    { name: 'SOBIT-Event-Management-Android-Application', html_url: 'https://github.com/Shrooooyes/SOBIT-Event-Management-Android-Application', description: 'Android event management app with Firebase realtime sync and WhatsApp integration.', language: 'Java', stargazers_count: 0, forks_count: 0 }
  ];

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function langColor(lang) {
    var map = {
      'Python': '#7fb77e',
      'JavaScript': '#d4c06a',
      'TypeScript': '#6ea8d9',
      'C++': '#7ea7c7',
      'C': '#9aa3ad',
      'Java': '#d49a6a',
      'HTML': '#d47a6a',
      'CSS': '#8a8fd4',
      'Shell': '#89b86a'
    };
    return map[lang] || '#8a8f96';
  }

  function renderRepos(repos) {
    if (!repoGrid) return;
    repoGrid.innerHTML = '';
    var shown = repos.slice(0, 6);
    shown.forEach(function (repo) {
      var a = document.createElement('a');
      a.className = 'repo-card';
      a.href = repo.html_url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';

      var desc = repo.description ? escapeHTML(repo.description) : 'No description provided.';
      var lang = repo.language ? escapeHTML(repo.language) : '';
      var langDot = repo.language
        ? '<span class="repo-meta-item"><span class="lang-dot" style="background-color:' + langColor(repo.language) + '"></span>' + lang + '</span>'
        : '';
      var stars = (typeof repo.stargazers_count === 'number' && repo.stargazers_count > 0)
        ? '<span class="repo-meta-item" aria-label="Stars">&#9733; ' + repo.stargazers_count + '</span>'
        : '';
      var forks = (typeof repo.forks_count === 'number' && repo.forks_count > 0)
        ? '<span class="repo-meta-item" aria-label="Forks">&#9282; ' + repo.forks_count + '</span>'
        : '';

      a.innerHTML =
        '<div class="repo-top">' +
          '<p class="repo-name">' + escapeHTML(repo.name) + '</p>' +
          '<svg class="repo-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>' +
        '</div>' +
        '<p class="repo-desc">' + desc + '</p>' +
        '<div class="repo-meta">' + langDot + stars + forks + '</div>';

      repoGrid.appendChild(a);
    });

    // apply reveal to newly created cards
    var newCards = Array.prototype.slice.call(repoGrid.querySelectorAll('.repo-card'));
    newCards.forEach(function (el) {
      el.classList.add('reveal');
      if (reduceMotion || !('IntersectionObserver' in window)) {
        el.classList.add('is-visible');
      } else {
        // simple immediate show to avoid pop-in after dynamic render
        requestAnimationFrame(function () { el.classList.add('is-visible'); });
      }
    });
  }

  function showFallback(note) {
    renderRepos(fallbackRepos);
    if (githubNote) githubNote.textContent = note || 'Showing featured repositories. Live GitHub data unavailable.';
    // still show static counts if empty
    if (statRepos && statRepos.textContent === '—') statRepos.textContent = '15+';
  }

  function fetchGitHub() {
    if (!repoGrid) return;

    var controller = window.AbortController ? new AbortController() : null;
    var timeout = setTimeout(function () {
      if (controller) controller.abort();
    }, 6000);

    var fetchOpts = {
      headers: { 'Accept': 'application/vnd.github+json' }
    };
    if (controller) fetchOpts.signal = controller.signal;

    Promise.all([
      fetch('https://api.github.com/users/' + GITHUB_USER, fetchOpts).then(function (r) {
        if (!r.ok) throw new Error('profile ' + r.status);
        return r.json();
      }),
      fetch('https://api.github.com/users/' + GITHUB_USER + '/repos?per_page=100&sort=updated', fetchOpts).then(function (r) {
        if (!r.ok) throw new Error('repos ' + r.status);
        return r.json();
      })
    ]).then(function (results) {
      clearTimeout(timeout);
      var profile = results[0];
      var repos = results[1];

      if (statRepos && typeof profile.public_repos === 'number') statRepos.textContent = String(profile.public_repos);
      if (statFollowers && typeof profile.followers === 'number') statFollowers.textContent = String(profile.followers);
      if (statFollowing && typeof profile.following === 'number') statFollowing.textContent = String(profile.following);

      if (!Array.isArray(repos)) throw new Error('invalid repos');

      // Filter out forks, pick notable ones, prefer ones with descriptions
      var own = repos.filter(function (r) { return !r.fork; });
      // Prefer repos with descriptions, then recent
      own.sort(function (a, b) {
        var ad = a.description ? 1 : 0;
        var bd = b.description ? 1 : 0;
        if (bd !== ad) return bd - ad;
        return new Date(b.pushed_at) - new Date(a.pushed_at);
      });

      // Pin priority names (featured from portfolio)
      var priority = ['Garbage-AI-Chatbot', 'WebRTC_WebApp', 'FUCOS-Progamming-Language', 'Data-Migration', 'SOBIT-Event-Management-Android-Application', 'Portfolio'];
      own.sort(function (a, b) {
        var ai = priority.indexOf(a.name);
        var bi = priority.indexOf(b.name);
        var av = ai === -1 ? 999 : ai;
        var bv = bi === -1 ? 999 : bi;
        if (av !== bv) return av - bv;
        return 0;
      });

      if (own.length === 0) {
        showFallback('No public repositories found. Showing featured projects.');
        return;
      }
      renderRepos(own);
      if (githubNote) githubNote.textContent = 'Live data from GitHub API.';
    }).catch(function () {
      clearTimeout(timeout);
      showFallback('Showing featured repositories. Live GitHub data unavailable.');
    });
  }

  fetchGitHub();

  /* -------------------- Footer year -------------------- */
  var yearEl = document.getElementById('footer-year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

})();
