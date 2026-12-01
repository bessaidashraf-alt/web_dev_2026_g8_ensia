/* Unipedia · Fix It — student module logic. Data is mocked in localStorage; swap db.get/db.set for API calls. */
const FX = {
  STATUS: ['New', 'Under review', 'In progress', 'Waiting for student', 'Waiting for parts', 'Resolved', 'Closed', 'Rejected'],
  CATS: ['Plumbing', 'Electrical', 'Furniture', 'Heating/cooling', 'Cleaning', 'Internet', 'Other'],
  URG: ['Low', 'Normal', 'High'],
  RES: ['maelma 1', 'maelma 2', 'maelma 3', 'maelma 4', 'maelma 5', 'maelma 6'],
  ME: { id: 's1', name: 'Amine B.' },
  ADMIN: { id: 'a1', name: 'Residence staff' }
};

const $ = (s, r = document) => r.querySelector(s); const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = i => new Date(i).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
const slug = s => s.toLowerCase().replace(/\s+/g, '-');
const badge = s => `<span class="badge s-${slug(s)}">${esc(s)}</span>`;
const params = () => new URLSearchParams(location.search);
const ico = name => `<svg class="icon"><use href="#i-${name}"/></svg>`;

const db = {
  get() {
    try {
      const v = JSON.parse(localStorage.getItem('fx_reports'));
      if (v) return v;
    } catch {}
    return db.seed();
  },
  set(v) {
    try {
      localStorage.setItem('fx_reports', JSON.stringify(v));
    } catch {}
  },
  seed() {
    const v = typeof FIXIT_DATA !== 'undefined' && Array.isArray(FIXIT_DATA.reports)
      ? JSON.parse(JSON.stringify(FIXIT_DATA.reports))
      : [];
    db.set(v);
    return v;
  },
  find: id => db.get().find(r => r.id === id),
  save(r) {
    const a = db.get(), i = a.findIndex(x => x.id === r.id);
    i < 0 ? a.unshift(r) : a[i] = r;
    db.set(a);
  }
};

function toast(m) {
  const t = $('#toast');
  if (!t) return;
  t.textContent = m;
  t.style.display = 'block';
  t.setAttribute('role', 'status');
  clearTimeout(t._t);
  t._t = setTimeout(() => (t.style.display = 'none'), 2800);
}

const NAV = {
  home: '../hoome/abdullah-Dashboard/abdullah-dashboard.html',
  adminQueue: '../Admin%20and%20stuff/admin-queue.html',
  money: '../money%20request/student.html',
  skills: '../skills-exchange/html/browse-skills.html',
  login: '../hoome/signIn/signin.html'
};

function notifs() {
  const out = [];
  db.get().forEach(r => {
    if (r.owner === FX.ME.id) {
      r.events
        .filter(e => e.actor === FX.ADMIN.name && e.vis === 'student')
        .forEach(e => out.push({ at: e.at, t: `${r.no} is now ${e.to}`, href: 'report-details.html?id=' + r.id }));
    }
  });
  return out.sort((a, b) => b.at.localeCompare(a.at));
}

function shell() {
  const unseen = notifs().filter(n => n.at > (localStorage.getItem('fx_seen_s') || '')).length;
  const badgeEl = $('#nav-unseen');
  if (badgeEl) {
    badgeEl.textContent = unseen;
    badgeEl.hidden = !unseen;
  }

  const toggle = $('.menu-toggle');
  const nav = $('#main-nav');
  if (toggle && nav && !toggle.dataset.wired) {
    toggle.dataset.wired = '1';
    toggle.onclick = () => {
      const open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open);
    };
  }

  const logoutLink = $('[data-logout]');
  if (logoutLink && $('#lo')) {
    logoutLink.onclick = e => {
      e.preventDefault();
      $('#lo').showModal();
    };
    $('#lo').onclose = () => {
      if ($('#lo').returnValue === 'yes') {
        sessionStorage.clear();
        location.href = NAV.login;
      }
    };
  }
}

function stepper(r) {
  if (r.status === 'Rejected') return '';
  const S = ['New', 'Under review', 'In progress', 'Resolved', 'Closed'],
    w = r.status.startsWith('Waiting'),
    i = w ? 2 : S.indexOf(r.status);
  return `<ol class="steps" aria-label="Report progress">${S.map(
    (s, k) =>
      `<li class="${k < i ? 'done' : k === i ? 'now' : ''}"${k === i ? ' aria-current="step"' : ''}><span>${k < i ? ico('check') : k + 1}</span>${s}${
        w && k === 2 ? `<small>${esc(r.status)}</small>` : ''
      }</li>`
  ).join('')}</ol>`;
}

function stateNote(r) {
  const hints = {
    'Waiting for student': 'Staff need your reply below to continue.',
    Resolved: 'Work is marked complete.',
    Rejected: 'This report was rejected. See the reason in the timeline.'
  };
  return hints[r.status]
    ? `<div class="note" role="status">${ico('info')}<div><strong>${esc(r.status)}.</strong> ${hints[r.status]}</div></div>`
    : '';
}

function timeline(r) {
  return `<ol class="tl">${r.events
    .filter(e => e.vis === 'student')
    .map(
      e => `<li class="${e.vis === 'staff' ? 'staff' : ''}">
    <strong>${e.to && e.from !== e.to ? (e.from ? esc(e.from) + ' → ' : '') + esc(e.to) : 'Update'}</strong>
    <div class="meta">${esc(e.actor)} · ${fmt(e.at)}</div>${e.note ? `<div>${esc(e.note)}</div>` : ''}</li>`
    )
    .join('')}</ol>`;
}

function details(r) {
  return `<dl class="dl"><dt>Residence</dt><dd>${esc(r.res)}</dd><dt>Location</dt><dd>${esc(r.loc)}</dd><dt>Category</dt><dd>${esc(r.cat)}</dd>
  <dt>Urgency</dt><dd class="u-${r.urg}">${r.urg}</dd><dt>Created</dt><dd>${fmt(r.created)}</dd><dt>Updated</dt><dd>${fmt(r.updated)}</dd></dl>
  <h2 style="margin-top:1.2rem">Description</h2><p style="white-space:pre-wrap;margin:0">${esc(r.desc)}</p>
  ${r.photo ? `<h2 style="margin-top:1.2rem">Photo</h2><img class="photo" src="${r.photo}" alt="Photo attached to report ${esc(r.no)}">` : ''}`;
}

const opts = (a, all) => (all ? `<option value="">${all}</option>` : '') + a.map(x => `<option>${esc(x)}</option>`).join('');

function addEvent(r, actor, to, note, vis) {
  const from = r.status;
  r.status = to;
  r.updated = new Date().toISOString();
  r.events.push({ at: r.updated, actor, from, to, note, vis });
}

function denied(m) {
  $('main').innerHTML = `<div class="card empty"><h1>Report not found</h1><p>${m || 'It may not exist, or you may not have access to it.'}</p><a class="btn" href="student-reports.html">Back to my reports</a></div>`;
}

/* ---------- Student: list ---------- */
const pages = {
  list() {
    $('#fs').innerHTML = opts(FX.STATUS, 'All statuses');
    const draw = () => {
      const q = $('#q').value.toLowerCase(), s = $('#fs').value;
      const rs = db
        .get()
        .filter(r => r.owner === FX.ME.id && (!s || r.status === s) && (r.title + r.no + r.loc + r.res).toLowerCase().includes(q))
        .sort((a, b) => b.updated.localeCompare(a.updated));
      const mine = db.get().filter(r => r.owner === FX.ME.id);
      $('#open').textContent = mine.filter(r => !['Resolved', 'Closed', 'Rejected'].includes(r.status)).length;
      $('#wait').textContent = mine.filter(r => r.status === 'Waiting for student').length;
      $('#done').textContent = mine.filter(r => ['Resolved', 'Closed'].includes(r.status)).length;
      $('#list').innerHTML = rs.length
        ? rs
            .map(
              r => `<a class="card ritem e-${r.urg}" href="report-details.html?id=${r.id}"><div><span class="no">${r.no}</span> · <strong>${esc(r.title)}</strong></div>${badge(r.status)}
      <small>${esc(r.res)} · ${esc(r.cat)} · <span class="u-${r.urg}">${r.urg} urgency</span></small><small>Updated ${fmt(r.updated)}</small></a>`
            )
            .join('')
        : `<div class="card empty">${mine.length ? 'No reports match your filters.' : 'You have not reported anything yet.'}<br><br><a class="btn" href="create-report.html">${ico('plus')}Report a problem</a></div>`;
    };
    $('#q').oninput = $('#fs').onchange = draw;
    draw();
  },

  /* ---------- Student: create ---------- */
  create() {
    $('#res').innerHTML = opts(FX.RES, 'Select residence');
    $('#cat').innerHTML = opts(FX.CATS, 'Select category');
    $('#urg').innerHTML = opts(FX.URG);
    $('#urg').value = 'Normal';
    let photo = '';
    $('#photo').onchange = e => {
      const f = e.target.files[0];
      $('#e-photo').textContent = '';
      $('#prev').innerHTML = '';
      photo = '';
      if (!f) return;
      if (!/^image\/(png|jpe?g|webp)$/.test(f.type)) {$('#e-photo').textContent = 'Use a PNG, JPG or WebP image.';
        e.target.value = '';
        return;
      }
      if (f.size > 2 * 1024 * 1024) {
        $('#e-photo').textContent = 'Image must be under 2 MB.';
        e.target.value = '';
        return;
      }
      const rd = new FileReader();
      rd.onload = () => {
        photo = rd.result;
        $('#prev').innerHTML = `<img class="photo" src="${photo}" alt="Preview of selected photo">`;
      };
      rd.readAsDataURL(f);
    };
    $('#desc').oninput = () => ($('#cnt').textContent = $('#desc').value.length + '/1000');
    $('#form').onsubmit = e => {
      e.preventDefault();
      const v = Object.fromEntries(['title', 'desc', 'res', 'loc', 'cat', 'urg'].map(k => [k, $('#' + k).value.trim()]));
      const rule = {
        title: v.title.length < 5 ? 'Enter a short summary (at least 5 characters).' : v.title.length > 80 ? 'Keep the title under 80 characters.' : '',
        desc: v.desc.length < 15 ? 'Describe the problem in at least 15 characters.' : v.desc.length > 1000 ? 'Keep the description under 1000 characters.' : '',
        res: v.res ? '' : 'Select your residence.',
        loc: v.loc ? '' : 'Tell staff where the problem is.',
        cat: v.cat ? '' : 'Select a category.'
      };
      let first = null;
      for (const k in rule) {
        const el = $('#' + k);
        $('#e-' + k).textContent = rule[k];
        el.setAttribute('aria-invalid', !!rule[k]);
        if (rule[k] && !first) first = el;
      }
      if (first) {
        first.focus();
        return;
      }
      $('#go').disabled = true;
      const n = db.get().length + 1, now = new Date().toISOString();
      const r = {
        id: 'r' + Date.now(),
        no: 'FX-' + (1000 + n),
        owner: FX.ME.id,
        ...v,
        status: 'New',
        photo,
        created: now,
        updated: now,
        events: [{ at: now, actor: FX.ME.name, from: '', to: 'New', note: 'Report submitted', vis: 'student' }]
      };
      db.save(r);
      toast('Report ' + r.no + ' submitted');
      setTimeout(() => (location.href = 'report-details.html?id=' + r.id), 700);
    };
  },

  /* ---------- Student: details ---------- */
  detail() {
    const r = db.find(params().get('id'));
    if (!r || r.owner !== FX.ME.id) return denied();
    const reply = r.status === 'Waiting for student';
    $('main').innerHTML = `<a class="back-link" href="student-reports.html">${ico('arrow')}My reports</a>
    <div class="head" style="margin-top:.8rem"><div><h1>${esc(r.title)}</h1><p><span class="no">${r.no}</span></p></div>${badge(r.status)}</div>${stepper(r)}${stateNote(r)}
    <div class="grid g2"><div class="grid"><section class="card"><h2>Report</h2>${details(r)}</section>
    ${
      reply
        ? `<form class="card" id="rf" novalidate><h2>Reply to staff</h2><div class="field"><label for="msg">Your reply</label><textarea id="msg" aria-describedby="e-msg"></textarea><div class="err" id="e-msg"></div></div><button class="btn">${ico('check')}Send reply</button></form>`
        : ''
    }</div>
    <section class="card"><h2>Timeline</h2>${timeline(r)}</section></div>`;
    if (reply)
      $('#rf').onsubmit = e => {
        e.preventDefault();
        const m = $('#msg').value.trim();
        if (m.length < 3) {
          $('#e-msg').textContent = 'Write your reply before sending.';
          return;
        }
        addEvent(r, FX.ME.name, 'In progress', m, 'student');
        db.save(r);
        toast('Reply sent');
        pages.detail();
      };
  }
};

document.addEventListener('DOMContentLoaded', () => {
  shell();
  pages[document.body.dataset.page]?.();
});