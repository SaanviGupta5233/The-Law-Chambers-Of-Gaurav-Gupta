const API = 'api.php';
      let TOK = localStorage.getItem('lcgg_team_tok') || '';
      let ME = null;
      let CLIENTS = [];

      // ── TOAST ──
      function toast(msg, type = 'in') {
        const w = document.getElementById('tw');
        const el = document.createElement('div');
        el.className = `ti t${type}`;
        el.innerHTML = `<span class="tm">${msg}</span>`;
        w.appendChild(el);
        setTimeout(() => {
          el.style.opacity = '0';
          el.style.transition = 'opacity .25s';
          setTimeout(() => el.remove(), 260);
        }, 3400);
      }

      // ── API ──
      async function api(method, path, body = null, isForm = false) {
        const opts = { method, headers: { 'X-Auth-Token': TOK } };
        if (body) {
          if (isForm) {
            opts.body = body;
          } else {
            opts.headers['Content-Type'] = 'application/json';
            opts.body = JSON.stringify(body);
          }
        }
        const res = await fetch(`${API}/${path}`, opts);
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || `Error ${res.status}`);
        return data;
      }

      function saveTok(t) {
        TOK = t;
        localStorage.setItem('lcgg_team_tok', t);
      }
      function clearTok() {
        TOK = '';
        localStorage.removeItem('lcgg_team_tok');
      }

      // ── BOOT ──
      async function boot() {
        const ld = document.getElementById('ld');
        if (TOK) {
          try {
            const me = await api('GET', 'team/me');
            ME = me;
            ld.classList.add('out');
            setTimeout(() => (ld.style.display = 'none'), 350);
            showApp(me);
            return;
          } catch (e) {
            clearTok();
          }
        }
        ld.classList.add('out');
        setTimeout(() => {
          ld.style.display = 'none';
          showLogin();
        }, 350);
      }
      function showLogin() {
        document.getElementById('login').classList.remove('h');
        document.getElementById('app').classList.add('h');
        setTimeout(() => document.getElementById('le').focus(), 400);
      }
      async function showApp(me) {
        document.getElementById('login').classList.add('h');
        document.getElementById('app').classList.remove('h');
        document.getElementById('top-name').textContent = me.name;
        document.getElementById('top-desig').textContent =
          me.designation || 'Team Member';
        // load clients
        try {
          const d = await api('GET', 'team/clients');
          CLIENTS = d.clients || [];
          populateClientSelects();
        } catch (e) {}
        setDefaultDates();
        loadHome();
      }

      // Login
      document.getElementById('lbtn').addEventListener('click', doLogin);
      document.getElementById('lp').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') doLogin();
      });
      document.getElementById('le').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') document.getElementById('lp').focus();
      });
      async function doLogin() {
        const btn = document.getElementById('lbtn'),
          err = document.getElementById('lerr');
        const e = document.getElementById('le').value.trim(),
          p = document.getElementById('lp').value.trim();
        err.classList.remove('s');
        if (!e || !p) {
          err.textContent = 'Please enter email and password.';
          err.classList.add('s');
          return;
        }
        btn.textContent = 'Signing in…';
        btn.disabled = true;
        try {
          const d = await api('POST', 'team/login', { email: e, password: p });
          saveTok(d.token);
          ME = d.member;
          showApp(d.member);
        } catch (ex) {
          err.textContent = ex.message || 'Invalid credentials';
          err.classList.add('s');
        } finally {
          btn.textContent = 'Sign In to Team Portal';
          btn.disabled = false;
        }
      }
      document.getElementById('lobtn').addEventListener('click', async () => {
        try {
          await api('POST', 'team/logout');
        } catch (_) {}
        clearTok();
        ME = null;
        showLogin();
        toast('Signed out');
      });

      // ── NAV ──
      function gp(name) {
        document
          .querySelectorAll('.ni')
          .forEach((n) => n.classList.toggle('on', n.dataset.p === name));
        document
          .querySelectorAll('.pn')
          .forEach((p) => p.classList.toggle('on', p.id === `p-${name}`));
        if (name === 'home') loadHome();
        if (name === 'my-ts') loadMyTS();
        if (name === 'my-exp') loadMyEXP();
      }
      document
        .querySelectorAll('.ni[data-p]')
        .forEach((n) => n.addEventListener('click', () => gp(n.dataset.p)));

      // ── UTILS ──
      function esc(s) {
        return String(s || '')
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;');
      }
      function fmt(n) {
        return Number(n || 0).toLocaleString('en-IN', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        });
      }
      function today() {
        return new Date().toISOString().split('T')[0];
      }
      function monthStart() {
        const d = new Date();
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
      }
      function monthEnd() {
        const d = new Date();
        return new Date(d.getFullYear(), d.getMonth() + 1, 0)
          .toISOString()
          .split('T')[0];
      }
      function setDefaultDates() {
        ['mts-from', 'mexp-from'].forEach(
          (id) => (document.getElementById(id).value = monthStart()),
        );
        ['mts-to', 'mexp-to'].forEach(
          (id) => (document.getElementById(id).value = monthEnd()),
        );
        document.getElementById('ts-date').value = today();
        document.getElementById('exp-date').value = today();
      }
      function statusBadge(s) {
        const m = {
          pending: '<span class="bde bo">Pending</span>',
          approved: '<span class="bde bg">Approved</span>',
          rejected: '<span class="bde br">Rejected</span>',
        };
        return m[s] || s;
      }
      function openMo(id) {
        document.getElementById(id).classList.remove('h');
      }
      function closeMo(id) {
        document.getElementById(id).classList.add('h');
      }
      document.querySelectorAll('.mo').forEach((m) => {
        m.addEventListener('click', (e) => {
          if (e.target === m) m.classList.add('h');
        });
      });

      // ── CLIENTS ──
      function populateClientSelects() {
        ['ts-client', 'exp-client'].forEach((id) => {
          const sel = document.getElementById(id);
          sel.innerHTML =
            '<option value="">Select from list…</option>' +
            CLIENTS.map(
              (c) =>
                `<option value="${c.id}" data-name="${esc(c.name)}">${esc(c.name)}</option>`,
            ).join('');
        });
      }
      function resolveClient(selectId, textId) {
        const sel = document.getElementById(selectId);
        const txt = document.getElementById(textId).value.trim();
        if (txt) return { id: null, name: txt };
        if (sel.value) {
          const opt = sel.options[sel.selectedIndex];
          return { id: sel.value, name: opt.dataset.name || opt.text };
        }
        return null;
      }

      // ── HOME ──
      async function loadHome() {
        const mn = monthStart(),
          mx = monthEnd();
        const now = new Date();
        document.getElementById('home-month').textContent = now.toLocaleString(
          'en-IN',
          { month: 'long', year: 'numeric' },
        );
        try {
          const [td, ed] = await Promise.all([
            api('GET', `team/timesheets?from=${mn}&to=${mx}`),
            api('GET', `team/expenses?from=${mn}&to=${mx}`),
          ]);
          document.getElementById('hm-hrs').textContent = (
            td.total_hours || 0
          ).toFixed(1);
          document.getElementById('hm-exp').textContent =
            '₹' + fmt(ed.total_amount || 0);
          const pend = (ed.expenses || []).filter(
            (e) => e.status === 'pending',
          ).length;
          document.getElementById('hm-pend').textContent = pend;
          // Recent TS
          const trows = (td.timesheets || []).slice(0, 4);
          const ttbl = document.getElementById('hm-ts-tbl');
          if (!trows.length) {
            ttbl.innerHTML =
              '<div class="mt-empty"><div class="ei">&#128336;</div><p>No timesheet entries this month.<br>Start by clicking "Log Hours" above.</p></div>';
          } else
            ttbl.innerHTML =
              `<table><thead><tr><th>Date</th><th>Client / Matter</th><th>Work Type</th><th>Hours</th><th>Billable</th></tr></thead><tbody>` +
              trows
                .map(
                  (r) =>
                    `<tr><td style="white-space:nowrap">${r.work_date}</td><td>${esc(r.client_name)}</td><td><span class="tg">${esc(r.work_type)}</span></td><td><strong style="color:var(--gold)">${r.hours}h</strong></td><td>${r.is_billable ? '<span class="bde bg">Yes</span>' : '<span class="bde bd_d">No</span>'}</td></tr>`,
                )
                .join('') +
              `</tbody></table>`;
          // Recent EXP
          const erows = (ed.expenses || []).slice(0, 4);
          const etbl = document.getElementById('hm-exp-tbl');
          if (!erows.length) {
            etbl.innerHTML =
              '<div class="mt-empty"><div class="ei">&#128176;</div><p>No expenses this month.<br>Submit expenses for reimbursement.</p></div>';
          } else
            etbl.innerHTML =
              `<table><thead><tr><th>Date</th><th>Client</th><th>Category</th><th>Amount</th><th>Status</th></tr></thead><tbody>` +
              erows
                .map(
                  (r) =>
                    `<tr><td style="white-space:nowrap">${r.expense_date}</td><td>${esc(r.client_name)}</td><td><span class="tg">${esc(r.category)}</span></td><td><strong style="color:var(--or)">₹${fmt(r.amount)}</strong></td><td>${statusBadge(r.status)}</td></tr>`,
                )
                .join('') +
              `</tbody></table>`;
        } catch (e) {
          toast('Load error: ' + e.message, 'er');
        }
      }

      // ── TIMESHEET FORM ──
      document.getElementById('ts-submit').addEventListener('click', doLogTS);
      async function doLogTS() {
        const editId = document.getElementById('ts-edit-id').value;
        const date = document.getElementById('ts-date').value,
          hrs = parseFloat(document.getElementById('ts-hrs').value),
          wtype = document.getElementById('ts-wtype').value,
          bill = document.getElementById('ts-bill').value,
          desc = document.getElementById('ts-desc').value.trim();
        const cl = resolveClient('ts-client', 'ts-client-text');
        const st = document.getElementById('ts-st');
        if (!date) {
          st.style.color = 'var(--re)';
          st.textContent = 'Please select a date.';
          return;
        }
        if (!hrs || hrs <= 0) {
          st.style.color = 'var(--re)';
          st.textContent = 'Please enter hours spent.';
          return;
        }
        if (!cl) {
          st.style.color = 'var(--re)';
          st.textContent = 'Please select or type a client name.';
          return;
        }
        if (!wtype) {
          st.style.color = 'var(--re)';
          st.textContent = 'Please select the nature of work.';
          return;
        }
        const body = {
          work_date: date,
          hours: hrs,
          client_id: cl.id,
          client_name: cl.name,
          work_type: wtype,
          is_billable: bill,
          description: desc,
        };
        const btn = document.getElementById('ts-submit');
        btn.disabled = true;
        btn.textContent = 'Saving…';
        st.style.color = 'var(--mu)';
        st.textContent = 'Saving entry…';
        try {
          if (editId) {
            await api('POST', `team/timesheets/${editId}`, body);
          } else {
            await api('POST', 'team/timesheets', body);
          }
          st.style.color = 'var(--gr)';
          st.textContent = '✓ Entry saved successfully!';
          toast(editId ? 'Timesheet updated ✓' : 'Hours logged ✓', 'ok');
          clearTSForm();
          loadHome();
        } catch (e) {
          st.style.color = 'var(--re)';
          st.textContent = '✗ ' + e.message;
          toast('Error: ' + e.message, 'er');
        } finally {
          btn.disabled = false;
          btn.textContent = '+ Save Entry';
        }
      }
      function clearTSForm() {
        document.getElementById('ts-edit-id').value = '';
        document.getElementById('ts-date').value = today();
        document.getElementById('ts-hrs').value = '';
        document.getElementById('ts-client').value = '';
        document.getElementById('ts-client-text').value = '';
        document.getElementById('ts-wtype').value = '';
        document.getElementById('ts-bill').value = '1';
        document.getElementById('ts-desc').value = '';
        document.getElementById('ts-st').textContent = '';
        document.getElementById('ts-form-title').textContent =
          'New Timesheet Entry';
        document.getElementById('ts-submit').textContent = '+ Save Entry';
      }

      // ── MY TIMESHEETS ──
      async function loadMyTS() {
        const fr = document.getElementById('mts-from').value,
          to = document.getElementById('mts-to').value;
        try {
          const d = await api('GET', `team/timesheets?from=${fr}&to=${to}`);
          document.getElementById('mts-tot').textContent =
            (d.total_hours || 0).toFixed(2) + ' hrs';
          const rows = d.timesheets || [];
          const el = document.getElementById('my-ts-tbl');
          if (!rows.length) {
            el.innerHTML =
              '<div class="mt-empty"><div class="ei">&#128336;</div><p>No entries for this period.<br>Log your first entry above.</p></div>';
            return;
          }
          el.innerHTML =
            `<table><thead><tr><th>Date</th><th>Client / Matter</th><th>Nature of Work</th><th>Hours</th><th>Billable</th><th>Description</th><th>Actions</th></tr></thead><tbody>` +
            rows
              .map(
                (r) => `<tr>
      <td style="white-space:nowrap;font-weight:500">${r.work_date}</td>
      <td>${esc(r.client_name)}</td>
      <td><span class="tg">${esc(r.work_type)}</span></td>
      <td><strong style="color:var(--gold);font-size:.9rem">${r.hours}h</strong></td>
      <td>${r.is_billable ? '<span class="bde bg">Billable</span>' : '<span class="bde bd_d">Internal</span>'}</td>
      <td style="font-size:.72rem;color:var(--muted);max-width:160px">${esc(r.description || '—')}</td>
      <td><div class="ab">
        <button class="bt bt-o bt-sm" onclick="editTS(${JSON.stringify(r).replace(/"/g, '&quot;')})">Edit</button>
        <button class="bt bt-d bt-sm" onclick="delTS('${r.id}')">Delete</button>
      </div></td>
    </tr>`,
              )
              .join('') +
            `</tbody></table>`;
        } catch (e) {
          toast('Load error: ' + e.message, 'er');
        }
      }
      function clearMyTSFilters() {
        document.getElementById('mts-from').value = monthStart();
        document.getElementById('mts-to').value = monthEnd();
        loadMyTS();
      }

      function editTS(r) {
        document.getElementById('mts-id').value = r.id;
        document.getElementById('mts-date').value = r.work_date;
        document.getElementById('mts-hrs').value = r.hours;
        document.getElementById('mts-cl').value = r.client_name;
        document.getElementById('mts-desc').value = r.description || '';
        document.getElementById('mts-bill').value = String(r.is_billable);
        const sel = document.getElementById('mts-wt');
        for (let o of sel.options) o.selected = o.value === r.work_type;
        document.getElementById('mts-st').textContent = '';
        openMo('mo-ts');
      }
      document
        .getElementById('mts-save')
        .addEventListener('click', async () => {
          const id = document.getElementById('mts-id').value;
          const date = document.getElementById('mts-date').value,
            hrs = parseFloat(document.getElementById('mts-hrs').value),
            cl = document.getElementById('mts-cl').value.trim(),
            wt = document.getElementById('mts-wt').value,
            bill = document.getElementById('mts-bill').value,
            desc = document.getElementById('mts-desc').value.trim();
          const st = document.getElementById('mts-st');
          if (!date || !hrs || !cl || !wt) {
            st.style.color = 'var(--re)';
            st.textContent = 'Please fill all required fields.';
            return;
          }
          const btn = document.getElementById('mts-save');
          btn.disabled = true;
          btn.textContent = 'Saving…';
          try {
            await api('POST', `team/timesheets/${id}`, {
              work_date: date,
              hours: hrs,
              client_name: cl,
              work_type: wt,
              is_billable: bill,
              description: desc,
            });
            toast('Timesheet updated ✓', 'ok');
            closeMo('mo-ts');
            loadMyTS();
            loadHome();
          } catch (e) {
            st.style.color = 'var(--re)';
            st.textContent = e.message;
          } finally {
            btn.disabled = false;
            btn.textContent = 'Save Changes';
          }
        });
      async function delTS(id) {
        if (!confirm('Delete this timesheet entry? This cannot be undone.'))
          return;
        try {
          await api('DELETE', `team/timesheets/${id}`);
          toast('Deleted', 'in');
          loadMyTS();
          loadHome();
        } catch (e) {
          toast('Error: ' + e.message, 'er');
        }
      }

      // ── EXPENSE FORM ──
      document
        .getElementById('exp-rcpt')
        .addEventListener('change', function () {
          const f = this.files[0];
          document.getElementById('exp-rcpt-name').textContent = f
            ? '📎 ' + f.name
            : '';
        });
      document.getElementById('exp-submit').addEventListener('click', doLogEXP);
      async function doLogEXP() {
        const date = document.getElementById('exp-date').value,
          amt = parseFloat(document.getElementById('exp-amt').value),
          cat = document.getElementById('exp-cat').value,
          bill = document.getElementById('exp-bill').value,
          desc = document.getElementById('exp-desc').value.trim(),
          rcpt = document.getElementById('exp-rcpt').files[0];
        const cl = resolveClient('exp-client', 'exp-client-text');
        const st = document.getElementById('exp-st');
        if (!date) {
          st.style.color = 'var(--re)';
          st.textContent = 'Please select a date.';
          return;
        }
        if (!amt || amt <= 0) {
          st.style.color = 'var(--re)';
          st.textContent = 'Please enter a valid amount.';
          return;
        }
        if (!cl) {
          st.style.color = 'var(--re)';
          st.textContent = 'Please select or type a client name.';
          return;
        }
        if (!cat) {
          st.style.color = 'var(--re)';
          st.textContent = 'Please select a category.';
          return;
        }
        const fd = new FormData();
        fd.append('expense_date', date);
        fd.append('amount', amt);
        fd.append('client_id', cl.id || '');
        fd.append('client_name', cl.name);
        fd.append('category', cat);
        fd.append('is_billable', bill);
        fd.append('description', desc);
        fd.append('currency', 'INR');
        if (rcpt) fd.append('receipt', rcpt);
        const btn = document.getElementById('exp-submit');
        btn.disabled = true;
        btn.textContent = 'Submitting…';
        st.style.color = 'var(--muted)';
        st.textContent = 'Submitting expense…';
        try {
          await api('POST', 'team/expenses', fd, true);
          st.style.color = 'var(--gr)';
          st.textContent = '✓ Expense submitted for approval!';
          toast('Expense submitted ✓', 'ok');
          clearEXPForm();
          loadHome();
        } catch (e) {
          st.style.color = 'var(--re)';
          st.textContent = '✗ ' + e.message;
          toast('Error: ' + e.message, 'er');
        } finally {
          btn.disabled = false;
          btn.textContent = '+ Submit Expense';
        }
      }
      function clearEXPForm() {
        document.getElementById('exp-edit-id').value = '';
        document.getElementById('exp-date').value = today();
        document.getElementById('exp-amt').value = '';
        document.getElementById('exp-client').value = '';
        document.getElementById('exp-client-text').value = '';
        document.getElementById('exp-cat').value = '';
        document.getElementById('exp-bill').value = '1';
        document.getElementById('exp-desc').value = '';
        document.getElementById('exp-rcpt').value = '';
        document.getElementById('exp-rcpt-name').textContent = '';
        document.getElementById('exp-st').textContent = '';
        document.getElementById('exp-form-title').textContent =
          'New Expense Entry';
        document.getElementById('exp-submit').textContent = '+ Submit Expense';
      }

      // ── MY EXPENSES ──
      async function loadMyEXP() {
        const fr = document.getElementById('mexp-from').value,
          to = document.getElementById('mexp-to').value,
          st = document.getElementById('mexp-status').value;
        let q = `team/expenses?from=${fr}&to=${to}`;
        try {
          const d = await api('GET', q);
          let rows = d.expenses || [];
          if (st) rows = rows.filter((r) => r.status === st);
          const tot = rows.reduce((a, r) => a + parseFloat(r.amount || 0), 0);
          document.getElementById('mexp-tot').textContent = '₹' + fmt(tot);
          const el = document.getElementById('my-exp-tbl');
          if (!rows.length) {
            el.innerHTML =
              '<div class="mt-empty"><div class="ei">&#128176;</div><p>No expenses for this period.</p></div>';
            return;
          }
          el.innerHTML =
            `<table><thead><tr><th>Date</th><th>Client / Matter</th><th>Nature of Expense</th><th>Amount</th><th>Billable</th><th>Status</th><th>Admin Note</th><th>Actions</th></tr></thead><tbody>` +
            rows
              .map(
                (r) => `<tr>
      <td style="white-space:nowrap;font-weight:500">${r.expense_date}</td>
      <td>${esc(r.client_name)}</td>
      <td><span class="tg">${esc(r.category)}</span></td>
      <td><strong style="color:var(--or)">₹${fmt(r.amount)}</strong></td>
      <td>${r.is_billable ? '<span class="bde bg">Billable</span>' : '<span class="bde bd_d">Internal</span>'}</td>
      <td>${statusBadge(r.status)}</td>
      <td style="font-size:.71rem;color:var(--muted);max-width:140px">${r.admin_note ? esc(r.admin_note) : '—'}</td>
      <td><div class="ab">
        ${r.status === 'pending' ? `<button class="bt bt-d bt-sm" onclick="delEXP('${r.id}')">Delete</button>` : '<span style="font-size:.65rem;color:var(--muted2)">Locked</span>'}
      </div></td>
    </tr>`,
              )
              .join('') +
            `</tbody></table>`;
        } catch (e) {
          toast('Load error: ' + e.message, 'er');
        }
      }
      function clearMyEXPFilters() {
        document.getElementById('mexp-from').value = monthStart();
        document.getElementById('mexp-to').value = monthEnd();
        document.getElementById('mexp-status').value = '';
        loadMyEXP();
      }
      async function delEXP(id) {
        if (
          !confirm('Delete this expense? You can only delete pending expenses.')
        )
          return;
        try {
          await api('DELETE', `team/expenses/${id}`);
          toast('Deleted', 'in');
          loadMyEXP();
          loadHome();
        } catch (e) {
          toast('Error: ' + e.message, 'er');
        }
      }

      // ── ACCOUNT ──
      document
        .getElementById('acct-save')
        .addEventListener('click', async () => {
          const cur = document.getElementById('acct-cur').value.trim(),
            nw = document.getElementById('acct-new').value.trim(),
            cf = document.getElementById('acct-cf').value.trim();
          const st = document.getElementById('acct-st');
          if (!cur || !nw || !cf) {
            st.style.color = 'var(--re)';
            st.textContent = 'All fields required.';
            return;
          }
          if (nw !== cf) {
            st.style.color = 'var(--re)';
            st.textContent = 'New passwords do not match.';
            return;
          }
          if (nw.length < 6) {
            st.style.color = 'var(--re)';
            st.textContent = 'Minimum 6 characters.';
            return;
          }
          try {
            const r = await api('POST', 'team/change-password', {
              current: cur,
              new_password: nw,
            });
            st.style.color = 'var(--gr)';
            st.textContent = '✓ Password changed. Signing you out…';
            setTimeout(() => {
              clearTok();
              ME = null;
              showLogin();
            }, 1600);
          } catch (e) {
            st.style.color = 'var(--re)';
            st.textContent = '✗ ' + e.message;
          }
        });

      // ── INIT ──
      setDefaultDates();
      boot();


// Bind the original inline event handlers from data attributes.
var extractedInlineHandlers = {
  click: {
    1: function (event) {
      gp('log-ts')
    },
    2: function (event) {
      gp('log-exp')
    },
    3: function (event) {
      gp('my-ts')
    },
    4: function (event) {
      gp('my-exp')
    },
    5: function (event) {
      clearTSForm()
    },
    6: function (event) {
      gp('log-ts')
    },
    7: function (event) {
      clearMyTSFilters()
    },
    8: function (event) {
      clearEXPForm()
    },
    9: function (event) {
      gp('log-exp')
    },
    10: function (event) {
      clearMyEXPFilters()
    },
    11: function (event) {
      closeMo('mo-ts')
    },
    12: function (event) {
      closeMo('mo-ts')
    },
  },
  change: {
    1: function (event) {
      loadMyTS()
    },
    2: function (event) {
      loadMyTS()
    },
    3: function (event) {
      loadMyEXP()
    },
    4: function (event) {
      loadMyEXP()
    },
    5: function (event) {
      loadMyEXP()
    },
  },
};
document.querySelectorAll("[data-inline-click]").forEach(function (element) {
  var handler = extractedInlineHandlers.click[element.getAttribute("data-inline-click")];
  if (handler) element.onclick = function (event) { return handler.call(this, event); };
});
document.querySelectorAll("[data-inline-change]").forEach(function (element) {
  var handler = extractedInlineHandlers.change[element.getAttribute("data-inline-change")];
  if (handler) element.onchange = function (event) { return handler.call(this, event); };
});