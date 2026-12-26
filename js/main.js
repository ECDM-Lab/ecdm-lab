/* Builds the header, footer and lists from the files in /data.
   You should not need to edit this file to add people, projects or text. */
(function () {
  "use strict";
  var S = window.SITE || {};
  var PEOPLE = window.PEOPLE || [];
  var PROJECTS = window.PROJECTS || [];
  var PUBDATA = window.PUBLICATIONS || { works: [] };
  var PUBS = (PUBDATA.works || []).slice().sort(function (a, b) { return (b.year || 0) - (a.year || 0); });

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function initials(name) {
    var parts = String(name).trim().split(/\s+/);
    return ((parts[0] || "")[0] || "") + ((parts.length > 1 ? parts[parts.length - 1][0] : "") || "");
  }
  function slug(name) { return String(name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }

  /* ---------- header and footer ---------- */
  var NAV = [
    ["index.html", "Home", "home"],
    ["research.html", "Research", "research"],
    ["people.html", "People", "people"],
    ["publications.html", "Publications", "publications"],
    ["contact.html", "Contact", "contact"]
  ];
  function chrome() {
    var page = document.body.getAttribute("data-page");
    var links = NAV.map(function (n) {
      return '<li><a href="' + n[0] + '"' + (n[2] === page ? ' aria-current="page"' : "") + ">" + n[1] + "</a></li>";
    }).join("");
    var header =
      '<a class="skip" href="#main">Skip to content</a>' +
      '<header class="site-header"><div class="wrap">' +
      '<a class="brand" href="index.html"><img src="assets/logo.png" alt="' + esc(S.short) + ' home"></a>' +
      '<nav class="nav" aria-label="Main"><ul>' + links + "</ul></nav></div></header>";
    var footer =
      '<footer class="site-footer"><div class="wrap">' +
      "<p>" + esc(S.name) + "<br>" + esc(S.affiliation) + "</p>" +
      "<p>&copy; " + new Date().getFullYear() + " " + esc(S.short) + "</p></div></footer>";
    document.body.insertAdjacentHTML("afterbegin", header);
    document.body.insertAdjacentHTML("beforeend", footer);
  }

  /* ---------- pieces ---------- */
  function themeHTML(t) {
    return '<div class="theme"><h3>' + esc(t.title) + "</h3><p>" + esc(t.text) + "</p></div>";
  }
  function projectHTML(p) {
    var people = (p.people || []).join(", ");
    var meta = '<span class="status status-' + esc(p.status) + '">' + (p.status === "completed" ? "Completed" : "Current") + "</span>";
    if (people) meta += "<p>" + esc(people) + "</p>";
    if (p.funding) meta += "<p>Funding: " + esc(p.funding) + "</p>";
    if (p.link) meta += '<p><a href="' + esc(p.link) + '">Project page</a></p>';
    return '<article class="project"><div><h3>' + esc(p.title) + "</h3><p>" + esc(p.summary) + '</p></div><div class="project-meta">' + meta + "</div></article>";
  }
  function linksHTML(p) {
    var l = [];
    if (p.email) l.push('<li><a href="mailto:' + esc(p.email) + '">Email</a></li>');
    if (p.profile) l.push('<li><a href="' + esc(p.profile) + '">Curtin profile</a></li>');
    if (p.orcid) l.push('<li><a href="https://orcid.org/' + esc(p.orcid) + '">ORCID</a></li>');
    if (p.web) l.push('<li><a href="' + esc(p.web) + '">Website</a></li>');
    return l.length ? '<ul class="links">' + l.join("") + "</ul>" : "";
  }
  function avatarHTML(p) {
    return '<div class="avatar" aria-hidden="true">' +
      (p.photo ? '<img src="' + esc(p.photo) + '" alt="">' : esc(initials(p.name))) + "</div>";
  }
  function personHTML(p, cls) {
    return '<article class="person ' + (cls || "") + '">' + avatarHTML(p) + "<div><h3>" + esc(p.name) + "</h3>" +
      (p.role ? '<p class="role">' + esc(p.role) + "</p>" : "") +
      (p.title ? '<p class="title">' + esc(p.title) + "</p>" : "") +
      (p.bio ? '<p class="bio">' + esc(p.bio) + "</p>" : "") +
      linksHTML(p) + "</div></article>";
  }
  function authorsHTML(w) {
    return (w.authors || []).map(function (a) {
      return a.lab ? "<strong>" + esc(a.n) + "</strong>" : esc(a.n);
    }).join(", ");
  }
  function pubHTML(w, showYear) {
    var title = w.doi
      ? '<a href="https://doi.org/' + esc(w.doi) + '">' + esc(w.title) + "</a>"
      : esc(w.title);
    return '<li class="pub">' +
      (showYear ? '<span class="pub-year">' + esc(w.year) + "</span>" : "") +
      '<p class="pub-title">' + title + "</p>" +
      '<p class="pub-authors">' + authorsHTML(w) + "</p>" +
      (w.venue ? '<p class="pub-venue">' + esc(w.venue) + "</p>" : "") + "</li>";
  }

  /* ---------- renderers (matched to data-render="..." in the HTML) ---------- */
  var R = {};

  R.themes = function (el) {
    el.innerHTML = '<div class="themes">' + (S.themes || []).map(themeHTML).join("") + "</div>";
  };

  R.projects = function (el) {
    var status = el.getAttribute("data-status");
    var limit = parseInt(el.getAttribute("data-limit"), 10) || 999;
    var list = PROJECTS.filter(function (p) { return !status || p.status === status; }).slice(0, limit);
    el.innerHTML = list.length
      ? '<div class="projects">' + list.map(projectHTML).join("") + "</div>"
      : '<p class="empty">No projects to show yet.</p>';
  };

  R.directors = function (el) {
    var d = PEOPLE.filter(function (p) { return p.group === "directors"; });
    el.innerHTML = '<div class="directors">' + d.map(function (p) { return personHTML(p, "director"); }).join("") + "</div>";
  };

  R.people = function (el) {
    var groups = [
      ["directors", "Directors"], ["postdocs", "Postdoctoral researchers"], ["phd", "PhD students"], ["mphil", "Master of Philosophy students"],
      ["students", "Honours students and research assistants"], ["alumni", "Alumni"]
    ];
    el.innerHTML = groups.map(function (g) {
      var list = PEOPLE.filter(function (p) { return p.group === g[0]; });
      if (!list.length) return "";
      var body = (g[0] === "directors" || g[0] === "postdocs")
        ? '<div class="directors">' + list.map(function (p) { return personHTML(p, "director"); }).join("") + "</div>"
        : '<div class="grid-people">' + list.map(function (p) { return personHTML(p, ""); }).join("") + "</div>";
      return '<section class="group" aria-labelledby="g-' + g[0] + '"><h2 id="g-' + g[0] + '">' + g[1] + "</h2>" + body + "</section>";
    }).join("");
  };

  R.latestPubs = function (el) {
    var limit = parseInt(el.getAttribute("data-limit"), 10) || 5;
    el.innerHTML = '<ul class="pub-list compact">' + PUBS.slice(0, limit).map(function (w) { return pubHTML(w, true); }).join("") + "</ul>";
  };

  R.pubBrowser = function (el) {
    var people = PEOPLE.filter(function (p) { return p.group === "directors"; });
    var years = [];
    PUBS.forEach(function (w) { if (w.year && years.indexOf(w.year) < 0) years.push(w.year); });

    el.innerHTML =
      '<div class="pub-tools">' +
      '<div class="grow"><label for="q">Search titles, authors and journals</label><input id="q" type="search" autocomplete="off"></div>' +
      '<div><label for="who">Author</label><select id="who"><option value="">Everyone</option>' +
      people.map(function (p) { return '<option value="' + slug(p.name) + '">' + esc(p.name) + "</option>"; }).join("") + "</select></div>" +
      '<div><label for="yr">Year</label><select id="yr"><option value="">All years</option>' +
      years.map(function (y) { return "<option>" + y + "</option>"; }).join("") + "</select></div></div>" +
      '<p class="pub-count" id="count" aria-live="polite"></p><div id="results"></div>' +
      '<p class="pub-note">' + (PUBDATA.updated && PUBDATA.updated !== "placeholder"
        ? "Publication list updated " + esc(PUBDATA.updated) + " from ORCID and OpenAlex."
        : "Placeholder publications are showing. The real list loads once the update script has run.") + "</p>";

    var q = el.querySelector("#q"), who = el.querySelector("#who"), yr = el.querySelector("#yr");
    var out = el.querySelector("#results"), count = el.querySelector("#count");

    function draw() {
      var term = q.value.trim().toLowerCase();
      var list = PUBS.filter(function (w) {
        if (who.value && (w.by || []).indexOf(who.value) < 0) return false;
        if (yr.value && String(w.year) !== yr.value) return false;
        if (term) {
          var hay = (w.title + " " + (w.venue || "") + " " + (w.authors || []).map(function (a) { return a.n; }).join(" ")).toLowerCase();
          if (hay.indexOf(term) < 0) return false;
        }
        return true;
      });
      count.textContent = list.length + (list.length === 1 ? " publication" : " publications");
      if (!list.length) { out.innerHTML = '<p class="empty">Nothing matches. Try a different search.</p>'; return; }
      var html = "", current = null;
      list.forEach(function (w) {
        if (w.year !== current) {
          if (current !== null) html += "</ul></section>";
          current = w.year;
          html += '<section class="year-group"><h2>' + esc(w.year || "n.d.") + '</h2><ul class="pub-list">';
        }
        html += pubHTML(w, false);
      });
      out.innerHTML = html + "</ul></section>";
    }
    q.addEventListener("input", draw); who.addEventListener("change", draw); yr.addEventListener("change", draw);
    draw();
  };

  R.contact = function (el) {
    var directors = PEOPLE.filter(function (p) { return p.group === "directors" && p.email; });
    var people = directors.length
      ? "<div><h2>Directors</h2><ul class=\"contact-list\">" + directors.map(function (p) {
          return "<li><strong>" + esc(p.name) + '</strong><br><a href="mailto:' + esc(p.email) + '">' + esc(p.email) + "</a></li>";
        }).join("") + "</ul></div>"
      : "";
    el.innerHTML = '<div class="contact-grid"><div class="contact-box"><h2>' + esc(S.short) + "</h2>" +
      (S.email ? '<p><a href="mailto:' + esc(S.email) + '">' + esc(S.email) + "</a></p>" : "") +
      "<address>" + (S.address || []).map(esc).join("<br>") + "</address></div>" + people + "</div>";
  };

  /* ---------- go ---------- */
  chrome();
  Array.prototype.forEach.call(document.querySelectorAll("[data-render]"), function (el) {
    var fn = R[el.getAttribute("data-render")];
    if (fn) fn(el);
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-site]"), function (el) {
    el.textContent = S[el.getAttribute("data-site")] || "";
  });
})();
