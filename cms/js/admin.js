const API = 'api.php';
      let TOK = localStorage.getItem('lcgg_tok') || '';
      let ALL_ARTS = [],
        ALL_TEAM = [],
        ALL_CLIENTS = [],
        ART_FILTER = '';
      let CUR_EXP_ID = '';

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
        }, 3200);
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

      // ── AUTH ──
      function saveTok(t) {
        TOK = t;
        localStorage.setItem('lcgg_tok', t);
      }
      function clearTok() {
        TOK = '';
        localStorage.removeItem('lcgg_tok');
      }

      async function boot() {
        const loader = document.getElementById('ld');
        if (!TOK) {
          window.location.replace('index.html');
          return;
        }

        try {
          const admin = await api('GET', 'me');
          showApp(admin.username);
          loader.classList.add('out');
          setTimeout(() => (loader.style.display = 'none'), 350);
        } catch (error) {
          clearTok();
          window.location.replace('index.html');
        }
      }

      function showApp(username) {
        document.getElementById('app').classList.remove('h');
        document.getElementById('sbu').textContent = username || 'admin';
        document.getElementById('api-ep').textContent =
          new URL('api.php/articles', window.location.href).href;
        loadDash();
        loadTeam();
        loadClients();
      }

      document.getElementById('lobtn').addEventListener('click', async () => {
        try {
          await api('POST', 'logout');
        } catch (_) {}
        clearTok();
        window.location.replace('index.html');
      });

      // NAVIGATION
      const PM = {
        dash: ['Dashboard', 'Overview'],
        arts: ['Insights Publications', 'Manage Built-In and Recent content'],
        team: ['Team Members', 'Manage access'],
        clients: ['Clients & Matters', 'Master client list'],
        ts: ['Timesheets', 'All team time entries'],
        exp: ['Expenses', 'Review &amp; approve expenditures'],
        settings: ['Settings', 'Account &amp; API'],
      };
      function gp(name) {
        document
          .querySelectorAll('.ni')
          .forEach((n) => n.classList.toggle('on', n.dataset.p === name));
        document
          .querySelectorAll('.pn')
          .forEach((p) => p.classList.toggle('on', p.id === `p-${name}`));
        const [t, s] = PM[name] || ['', ''];
        document.getElementById('tbt').textContent = t;
        document.getElementById('tbs').innerHTML = s;
        if (name === 'dash') loadDash();
        if (name === 'arts') loadArts();
        if (name === 'ts') loadTS();
        if (name === 'exp') loadEXP();
      }
      document
        .querySelectorAll('.ni[data-p]')
        .forEach((n) => n.addEventListener('click', () => gp(n.dataset.p)));

      // ── DASHBOARD ──
      async function loadDash() {
        try {
          const s = await api('GET', 'admin/stats');
          document.getElementById('st-art').textContent = s.published || 0;
          document.getElementById('st-team').textContent = s.team_active || 0;
          document.getElementById('st-hr').textContent = (
            s.hours_month || 0
          ).toFixed(1);
          document.getElementById('st-exp').textContent =
            s.expenses_pending || 0;
          // Recent timesheets
          const td = await api('GET', 'admin/timesheets');
          const trows = (td.timesheets || []).slice(0, 5);
          const dtbl = document.getElementById('dash-ts');
          if (!trows.length) {
            dtbl.innerHTML =
              '<div class="mt-empty"><div class="ei">&#128336;</div><p>No timesheet entries yet</p></div>';
            return;
          }
          dtbl.innerHTML =
            `<table><thead><tr><th>Date</th><th>Member</th><th>Client</th><th>Work Type</th><th>Hours</th></tr></thead><tbody>` +
            trows
              .map(
                (r) =>
                  `<tr><td>${r.work_date}</td><td>${esc(r.member_name || '')}</td><td>${esc(r.client_name)}</td><td>${esc(r.work_type)}</td><td><strong style="color:var(--gold)">${r.hours}h</strong></td></tr>`,
              )
              .join('') +
            `</tbody></table>`;
          // Pending expenses
          const ed = await api('GET', 'admin/expenses?status=pending');
          const erows = (ed.expenses || []).slice(0, 5);
          const etbl = document.getElementById('dash-exp');
          if (!erows.length) {
            etbl.innerHTML =
              '<div class="mt-empty"><div class="ei">&#128176;</div><p>No pending expenses</p></div>';
            return;
          }
          etbl.innerHTML =
            `<table><thead><tr><th>Date</th><th>Member</th><th>Client</th><th>Category</th><th>Amount</th><th>Action</th></tr></thead><tbody>` +
            erows
              .map(
                (r) =>
                  `<tr><td>${r.expense_date}</td><td>${esc(r.member_name || '')}</td><td>${esc(r.client_name)}</td><td>${esc(r.category)}</td><td><strong style="color:var(--or)">₹${fmt(r.amount)}</strong></td><td><div class="ab"><button class="bt bt-s bt-sm" onclick="openExpReview('${r.id}')">Review</button></div></td></tr>`,
              )
              .join('') +
            `</tbody></table>`;
        } catch (e) {
          toast('Dashboard error: ' + e.message, 'er');
        }
      }

      // ── ARTICLES ──
      async function loadArts() {
        try {
          const d = await api('GET', 'admin/articles');
          ALL_ARTS = d.articles || [];
          renderArts(ART_FILTER);
        } catch (e) {
          toast('Load failed: ' + e.message, 'er');
        }
      }
      document.getElementById('art-pills').addEventListener('click', (e) => {
        const pill = e.target.closest('.pill');
        if (!pill) return;
        document
          .querySelectorAll('#art-pills .pill')
          .forEach((p) => p.classList.remove('on'));
        pill.classList.add('on');
        ART_FILTER = pill.dataset.cat;
        renderArts(ART_FILTER);
      });
      function renderArts(f) {
        const rows = f ? ALL_ARTS.filter((a) => a.category === f) : ALL_ARTS;
        const el = document.getElementById('arts-tbl');
        if (!rows.length) {
          el.innerHTML =
            '<div class="mt-empty"><div class="ei">&#128196;</div><p>No articles yet</p></div>';
          return;
        }
        el.innerHTML =
          `<table><thead><tr><th>Title</th><th>Category</th><th>Placement</th><th>Date</th><th>File</th><th>Status</th><th>Actions</th></tr></thead><tbody>` +
          rows
            .map(
              (r) => `<tr>
    <td style="max-width:200px"><div class="tt">${esc(r.title)}</div></td>
    <td><span class="tg">${esc(r.category)}</span></td>
    <td><span class="tg">${r.publication_type === 'built_in' ? 'Built-In' : 'Recent Upload'}</span></td>
    <td style="font-size:.72rem;color:var(--mu2)">${esc(r.pub_date)}</td>
    <td style="font-size:.7rem;color:var(--mu2)">${r.file_name ? '&#128196; ' + esc(short(r.file_name, 20)) : '—'}</td>
    <td>${r.published ? '<span class="bde bg">Published</span>' : '<span class="bde bd_d">Draft</span>'}</td>
    <td><div class="ab">
      <button class="bt bt-o bt-sm" onclick="openEditArt('${r.id}')">Edit</button>
      <button class="bt ${r.published ? 'bt-o' : 'bt-s'} bt-sm" onclick="toggleArt('${r.id}')">${r.published ? 'Unpublish' : 'Publish'}</button>
      <button class="bt bt-d bt-sm" onclick="delArt('${r.id}')">Delete</button>
    </div></td>
  </tr>`,
            )
            .join('') +
          `</tbody></table>`;
      }

      // Publication upload dialog
      document.getElementById('up-f').addEventListener('change', function () {
        const file = this.files[0];
        document.getElementById('up-fn').textContent = file ? file.name : '';
        if (file) {
          document.getElementById('up-t').value = file.name
            .replace(/\.[^.]+$/, '')
            .replace(/[_-]+/g, ' ');
        }
      });
      document.getElementById('open-upload-btn').addEventListener('click', openUploadModal);
      document.getElementById('sidebar-toggle').addEventListener('click', () => {
        const sidebar = document.querySelector('.sb');
        const expanded = !sidebar.classList.toggle('collapsed');
        const toggle = document.getElementById('sidebar-toggle');
        toggle.setAttribute('aria-expanded', String(expanded));
        toggle.setAttribute('aria-label', expanded ? 'Collapse sidebar' : 'Expand sidebar');
      });
      document.getElementById('up-close').addEventListener('click', closeUploadModal);
      document.getElementById('up-cancel').addEventListener('click', closeUploadModal);
      document.getElementById('upbtn').addEventListener('click', doUpload);

      function openUploadModal() {
        clearUpload();
        openMo('mo-upload');
        document.getElementById('up-f').focus();
      }
      function closeUploadModal() {
        closeMo('mo-upload');
      }
      async function doUpload() {
        const title = document.getElementById('up-t').value.trim();
        const summary = document.getElementById('up-s').value.trim();
        const category = document.getElementById('up-c').value || 'General';
        const type = document.querySelector('input[name="publication_type"]:checked')?.value;
        const file = document.getElementById('up-f').files[0];
        const status = document.getElementById('up-st');
        const button = document.getElementById('upbtn');

        if (!file || !title || !summary || !type) {
          status.style.color = 'var(--re)';
          status.textContent = 'Choose a file, add a title and description, and select a destination.';
          return;
        }

        const form = new FormData();
        form.append('title', title);
        form.append('category', category);
        form.append('pub_date', new Date().toLocaleDateString('en-US', {
          month: 'long',
          year: 'numeric',
        }));
        form.append('summary', summary);
        form.append('published', '1');
        form.append('publication_type', type);
        form.append('file', file);

        button.disabled = true;
        button.textContent = 'Uploading…';
        status.style.color = 'var(--mu2)';
        status.textContent = 'Saving publication…';

        try {
          await api('POST', 'admin/articles', form, true);
          toast(type === 'built_in' ? 'Added to Built-In Publications' : 'Added to Recent Uploads', 'ok');
          clearUpload();
          closeUploadModal();
          loadArts();
          loadDash();
        } catch (error) {
          status.style.color = 'var(--re)';
          status.textContent = error.message || 'Upload failed.';
          toast('Upload failed', 'er');
        } finally {
          button.disabled = false;
          button.innerHTML = '&#8679; Upload';
        }
      }
      function clearUpload() {
        document.getElementById('up-t').value = '';
        document.getElementById('up-s').value = '';
        document.getElementById('up-c').value = 'General';
        document.querySelector('input[name="publication_type"][value="recent_upload"]').checked = true;
        document.getElementById('up-f').value = '';
        document.getElementById('up-fn').textContent = '';
        document.getElementById('up-st').textContent = '';
        document.getElementById('up-st').style.color = '';
        document.getElementById('upbtn').disabled = false;
        document.getElementById('upbtn').innerHTML = '&#8679; Upload';
      }
      // Edit Article
      function openEditArt(id) {
        const a = ALL_ARTS.find((x) => x.id === id);
        if (!a) return;
        document.getElementById('ea-id').value = a.id;
        document.getElementById('ea-t').value = a.title;
        document.getElementById('ea-s').value = a.summary;
        document.getElementById('ea-d').value = a.pub_date;
        document.getElementById('ea-pub').value = String(a.published);
        document.getElementById('ea-type').value = a.publication_type || 'recent_upload';
        document.getElementById('ea-fn').textContent = '';
        document.getElementById('ea-f').value = '';
        const sel = document.getElementById('ea-c');
        for (let o of sel.options) o.selected = o.value === a.category;
        openMo('mo-art');
      }
      document.getElementById('ea-save').addEventListener('click', async () => {
        const id = document.getElementById('ea-id').value,
          title = document.getElementById('ea-t').value.trim(),
          cat = document.getElementById('ea-c').value,
          date = document.getElementById('ea-d').value.trim(),
          summ = document.getElementById('ea-s').value.trim(),
          pub = document.getElementById('ea-pub').value,
          type = document.getElementById('ea-type').value,
          file = document.getElementById('ea-f').files[0];
        if (!title || !cat || !date || !summ) {
          toast('Fill all required fields', 'er');
          return;
        }
        const fd = new FormData();
        fd.append('title', title);
        fd.append('category', cat);
        fd.append('pub_date', date);
        fd.append('summary', summ);
        fd.append('published', pub);
        fd.append('publication_type', type);
        if (file) fd.append('file', file);
        const btn = document.getElementById('ea-save');
        btn.disabled = true;
        btn.textContent = 'Saving…';
        try {
          await api('POST', `admin/articles/${id}`, fd, true);
          toast('Article updated ✓', 'ok');
          closeMo('mo-art');
          loadArts();
          loadDash();
        } catch (e) {
          toast('Save failed: ' + e.message, 'er');
        } finally {
          btn.disabled = false;
          btn.textContent = 'Save Changes';
        }
      });
      async function toggleArt(id) {
        try {
          const r = await api('POST', `admin/articles/${id}/toggle`);
          toast(r.published ? 'Published ✓' : 'Set to draft', 'ok');
          loadArts();
          loadDash();
        } catch (e) {
          toast('Error: ' + e.message, 'er');
        }
      }
      async function delArt(id) {
        const a = ALL_ARTS.find((x) => x.id === id);
        if (
          !confirm(`Delete "${a?.title}"?
This cannot be undone.`)
        )
          return;
        try {
          await api('DELETE', `admin/articles/${id}`);
          toast('Deleted', 'in');
          loadArts();
          loadDash();
        } catch (e) {
          toast('Error: ' + e.message, 'er');
        }
      }

      // ── TEAM ──
      async function loadTeam() {
        try {
          const d = await api('GET', 'admin/team');
          ALL_TEAM = d.team || [];
          renderTeam();
          populateTeamFilters();
        } catch (e) {
          toast('Team load error: ' + e.message, 'er');
        }
      }
      function renderTeam() {
        const el = document.getElementById('team-tbl');
        if (!ALL_TEAM.length) {
          el.innerHTML =
            '<div class="mt-empty"><div class="ei">&#128101;</div><p>No team members yet.<br>Add members so they can log timesheets.</p></div>';
          return;
        }
        el.innerHTML =
          `<table><thead><tr><th>Name</th><th>Email</th><th>Designation</th><th>Status</th><th>Actions</th></tr></thead><tbody>` +
          ALL_TEAM.map(
            (m) => `<tr>
    <td><div class="tt">${esc(m.name)}</div></td>
    <td style="font-size:.73rem;color:var(--mu2)">${esc(m.email)}</td>
    <td><span class="tg">${esc(m.designation || '—')}</span></td>
    <td>${m.active ? '<span class="bde bg">Active</span>' : '<span class="bde bd_d">Inactive</span>'}</td>
    <td><div class="ab">
      <button class="bt bt-o bt-sm" onclick="openEditTeam('${m.id}')">Edit</button>
      <button class="bt bt-b bt-sm" onclick="openResetPW('${m.id}','${esc(m.name)}')">Reset PW</button>
      <button class="bt ${m.active ? 'bt-o' : 'bt-s'} bt-sm" onclick="toggleTeam('${m.id}')">${m.active ? 'Deactivate' : 'Activate'}</button>
      <button class="bt bt-d bt-sm" onclick="delTeam('${m.id}','${esc(m.name)}')">Delete</button>
    </div></td>
  </tr>`,
          ).join('') +
          `</tbody></table>`;
      }
      function populateTeamFilters() {
        ['ts-fm', 'ex-fm'].forEach((id) => {
          const sel = document.getElementById(id);
          const cur = sel.value;
          sel.innerHTML =
            '<option value="">All Members</option>' +
            ALL_TEAM.map(
              (m) => `<option value="${m.id}">${esc(m.name)}</option>`,
            ).join('');
          sel.value = cur;
        });
      }
      function openAddTeam() {
        document.getElementById('tm-id').value = '';
        document.getElementById('tm-n').value = '';
        document.getElementById('tm-e').value = '';
        document.getElementById('tm-d').value = '';
        document.getElementById('tm-p').value = '';
        document.getElementById('tm-p').placeholder = 'Min 6 characters';
        document.getElementById('tm-st').textContent = '';
        document.getElementById('mo-team-ttl').textContent = 'Add Team Member';
        document.getElementById('tm-pw-lbl').textContent = 'Password *';
        openMo('mo-team');
      }
      function openEditTeam(id) {
        const m = ALL_TEAM.find((x) => x.id === id);
        if (!m) return;
        document.getElementById('tm-id').value = m.id;
        document.getElementById('tm-n').value = m.name;
        document.getElementById('tm-e').value = m.email;
        document.getElementById('tm-d').value = m.designation || '';
        document.getElementById('tm-p').value = '';
        document.getElementById('tm-p').placeholder =
          'Leave blank to keep current';
        document.getElementById('tm-st').textContent = '';
        document.getElementById('mo-team-ttl').textContent = 'Edit Team Member';
        document.getElementById('tm-pw-lbl').textContent = 'New Password';
        openMo('mo-team');
      }
      document.getElementById('tm-save').addEventListener('click', async () => {
        const id = document.getElementById('tm-id').value,
          n = document.getElementById('tm-n').value.trim(),
          e = document.getElementById('tm-e').value.trim(),
          d = document.getElementById('tm-d').value.trim(),
          p = document.getElementById('tm-p').value.trim();
        const st = document.getElementById('tm-st');
        st.textContent = '';
        if (!n || !e) {
          st.style.color = 'var(--re)';
          st.textContent = 'Name and email are required.';
          return;
        }
        if (!id && !p) {
          st.style.color = 'var(--re)';
          st.textContent = 'Password is required for new members.';
          return;
        }
        const btn = document.getElementById('tm-save');
        btn.disabled = true;
        btn.textContent = 'Saving…';
        try {
          if (id) {
            const body = { name: n, email: e, designation: d };
            await api('PUT', `admin/team/${id}`, body);
            if (p)
              await api('POST', `admin/team/${id}/reset-pw`, { password: p });
            toast(`${n} updated ✓`, 'ok');
          } else {
            await api('POST', 'admin/team', {
              name: n,
              email: e,
              designation: d,
              password: p,
            });
            toast(`${n} added to team ✓`, 'ok');
          }
          closeMo('mo-team');
          loadTeam();
        } catch (e) {
          st.style.color = 'var(--re)';
          st.textContent = e.message;
        } finally {
          btn.disabled = false;
          btn.textContent = 'Save Member';
        }
      });
      function openResetPW(id, name) {
        document.getElementById('rpw-id').value = id;
        document.getElementById('rpw-name').textContent = name;
        document.getElementById('rpw-p').value = '';
        document.getElementById('rpw-st').textContent = '';
        openMo('mo-rpw');
      }
      document
        .getElementById('rpw-save')
        .addEventListener('click', async () => {
          const id = document.getElementById('rpw-id').value,
            p = document.getElementById('rpw-p').value.trim();
          const st = document.getElementById('rpw-st');
          if (p.length < 6) {
            st.style.color = 'var(--re)';
            st.textContent = 'Minimum 6 characters.';
            return;
          }
          const btn = document.getElementById('rpw-save');
          btn.disabled = true;
          btn.textContent = 'Resetting…';
          try {
            await api('POST', `admin/team/${id}/reset-pw`, { password: p });
            toast('Password reset ✓', 'ok');
            closeMo('mo-rpw');
          } catch (e) {
            st.style.color = 'var(--re)';
            st.textContent = e.message;
          } finally {
            btn.disabled = false;
            btn.textContent = 'Reset Password';
          }
        });
      async function toggleTeam(id) {
        try {
          const r = await api('POST', `admin/team/${id}/toggle`);
          toast(r.active ? 'Member activated' : 'Member deactivated', 'ok');
          loadTeam();
        } catch (e) {
          toast('Error: ' + e.message, 'er');
        }
      }
      async function delTeam(id, name) {
        if (
          !confirm(`Delete ${name}?
All their timesheet and expense records will remain but they will lose access.`)
        )
          return;
        try {
          await api('DELETE', `admin/team/${id}`);
          toast(`${name} deleted`, 'in');
          loadTeam();
        } catch (e) {
          toast('Error: ' + e.message, 'er');
        }
      }

      // ── CLIENTS ──
      async function loadClients() {
        try {
          const d = await api('GET', 'admin/clients');
          ALL_CLIENTS = d.clients || [];
          renderClients();
          populateClientFilters();
        } catch (e) {
          toast('Clients load error: ' + e.message, 'er');
        }
      }
      function renderClients() {
        const el = document.getElementById('clients-tbl');
        if (!ALL_CLIENTS.length) {
          el.innerHTML =
            '<div class="mt-empty"><div class="ei">&#127981;</div><p>No clients yet.<br>Add clients so team can select them in timesheets.</p></div>';
          return;
        }
        el.innerHTML =
          `<table><thead><tr><th>Client / Matter</th><th>GSTIN</th><th>Contact</th><th>Actions</th></tr></thead><tbody>` +
          ALL_CLIENTS.map(
            (c) => `<tr>
    <td><div class="tt">${esc(c.name)}</div></td>
    <td style="font-size:.72rem;color:var(--mu2);font-family:monospace">${esc(c.gstin || '—')}</td>
    <td style="font-size:.72rem;color:var(--mu2)">${esc(c.contact || '—')}</td>
    <td><div class="ab">
      <button class="bt bt-o bt-sm" onclick="openEditClient('${c.id}')">Edit</button>
      <button class="bt bt-d bt-sm" onclick="delClient('${c.id}','${esc(c.name)}')">Remove</button>
    </div></td>
  </tr>`,
          ).join('') +
          `</tbody></table>`;
      }
      function populateClientFilters() {
        const sel = document.getElementById('ts-fc');
        const cur = sel.value;
        sel.innerHTML =
          '<option value="">All Clients</option>' +
          ALL_CLIENTS.map(
            (c) => `<option value="${c.id}">${esc(c.name)}</option>`,
          ).join('');
        sel.value = cur;
      }
      function openAddClient() {
        document.getElementById('cl-id').value = '';
        document.getElementById('cl-n').value = '';
        document.getElementById('cl-g').value = '';
        document.getElementById('cl-c').value = '';
        document.getElementById('cl-st').textContent = '';
        document.getElementById('mo-cl-ttl').textContent = 'Add Client';
        openMo('mo-client');
      }
      function openEditClient(id) {
        const c = ALL_CLIENTS.find((x) => x.id === id);
        if (!c) return;
        document.getElementById('cl-id').value = c.id;
        document.getElementById('cl-n').value = c.name;
        document.getElementById('cl-g').value = c.gstin || '';
        document.getElementById('cl-c').value = c.contact || '';
        document.getElementById('cl-st').textContent = '';
        document.getElementById('mo-cl-ttl').textContent = 'Edit Client';
        openMo('mo-client');
      }
      document.getElementById('cl-save').addEventListener('click', async () => {
        const id = document.getElementById('cl-id').value,
          n = document.getElementById('cl-n').value.trim(),
          g = document.getElementById('cl-g').value.trim(),
          c = document.getElementById('cl-c').value.trim();
        const st = document.getElementById('cl-st');
        if (!n) {
          st.style.color = 'var(--re)';
          st.textContent = 'Client name is required.';
          return;
        }
        const btn = document.getElementById('cl-save');
        btn.disabled = true;
        btn.textContent = 'Saving…';
        try {
          if (id)
            await api('POST', `admin/clients/${id}`, {
              name: n,
              gstin: g,
              contact: c,
            });
          else
            await api('POST', 'admin/clients', {
              name: n,
              gstin: g,
              contact: c,
            });
          toast('Client saved ✓', 'ok');
          closeMo('mo-client');
          loadClients();
        } catch (e) {
          st.style.color = 'var(--re)';
          st.textContent = e.message;
        } finally {
          btn.disabled = false;
          btn.textContent = 'Save Client';
        }
      });
      async function delClient(id, name) {
        if (!confirm(`Remove "${name}" from client list?`)) return;
        try {
          await api('DELETE', `admin/clients/${id}`);
          toast('Client removed', 'in');
          loadClients();
        } catch (e) {
          toast('Error: ' + e.message, 'er');
        }
      }

      // ── TIMESHEETS ──
      function setDefaultDates(fromId, toId) {
        const now = new Date(),
          y = now.getFullYear(),
          m = String(now.getMonth() + 1).padStart(2, '0');
        document.getElementById(fromId).value = `${y}-${m}-01`;
        document.getElementById(toId).value =
          `${y}-${m}-${String(new Date(y, now.getMonth() + 1, 0).getDate()).padStart(2, '0')}`;
      }
      async function loadTS() {
        const fm = document.getElementById('ts-fm').value,
          fc = document.getElementById('ts-fc').value,
          fr = document.getElementById('ts-from').value,
          to = document.getElementById('ts-to').value;
        let q = `admin/timesheets?`;
        if (fm) q += `member_id=${fm}&`;
        if (fc) q += `client_id=${fc}&`;
        if (fr) q += `from=${fr}&`;
        if (to) q += `to=${to}`;
        try {
          const d = await api('GET', q);
          const rows = d.timesheets || [];
          document.getElementById('ts-tot-h').textContent =
            (d.total_hours || 0).toFixed(2) + ' hrs';
          const el = document.getElementById('ts-tbl');
          if (!rows.length) {
            el.innerHTML =
              '<div class="mt-empty"><div class="ei">&#128336;</div><p>No timesheet entries for this filter</p></div>';
            return;
          }
          el.innerHTML =
            `<table><thead><tr><th>Date</th><th>Member</th><th>Client / Matter</th><th>Work Type</th><th>Hours</th><th>Billable</th><th>Description</th><th>Del</th></tr></thead><tbody>` +
            rows
              .map(
                (r) => `<tr>
      <td style="white-space:nowrap">${r.work_date}</td>
      <td><strong style="color:var(--cr)">${esc(r.member_name || '?')}</strong><br><span style="font-size:.62rem;color:var(--mu)">${esc(r.designation || '')}</span></td>
      <td>${esc(r.client_name)}</td>
      <td><span class="tg">${esc(r.work_type)}</span></td>
      <td><strong style="color:var(--gold);font-size:.9rem">${r.hours}h</strong></td>
      <td>${r.is_billable ? '<span class="bde bg">Billable</span>' : '<span class="bde bd_d">Non-bill</span>'}</td>
      <td style="font-size:.71rem;color:var(--mu2);max-width:180px">${esc(r.description || '—')}</td>
      <td><button class="bt bt-d bt-sm" onclick="delTS('${r.id}')">&#10005;</button></td>
    </tr>`,
              )
              .join('') +
            `</tbody></table>`;
        } catch (e) {
          toast('Load error: ' + e.message, 'er');
        }
      }
      function clearTSFilters() {
        document.getElementById('ts-fm').value = '';
        document.getElementById('ts-fc').value = '';
        setDefaultDates('ts-from', 'ts-to');
        loadTS();
      }
      async function delTS(id) {
        if (!confirm('Delete this timesheet entry?')) return;
        try {
          await api('DELETE', `admin/timesheets/${id}`);
          toast('Deleted', 'in');
          loadTS();
          loadDash();
        } catch (e) {
          toast('Error: ' + e.message, 'er');
        }
      }

      // ── EXPENSES ──
      async function loadEXP() {
        const fm = document.getElementById('ex-fm').value,
          fs = document.getElementById('ex-fs').value,
          fr = document.getElementById('ex-from').value,
          to = document.getElementById('ex-to').value;
        let q = `admin/expenses?`;
        if (fm) q += `member_id=${fm}&`;
        if (fs) q += `status=${fs}&`;
        if (fr) q += `from=${fr}&`;
        if (to) q += `to=${to}`;
        try {
          const d = await api('GET', q);
          const rows = d.expenses || [];
          document.getElementById('exp-tot-a').textContent =
            '₹' + fmt(d.total_amount || 0);
          const el = document.getElementById('exp-tbl');
          if (!rows.length) {
            el.innerHTML =
              '<div class="mt-empty"><div class="ei">&#128176;</div><p>No expenses for this filter</p></div>';
            return;
          }
          el.innerHTML =
            `<table><thead><tr><th>Date</th><th>Member</th><th>Client</th><th>Category</th><th>Amount</th><th>Status</th><th>Actions</th></tr></thead><tbody>` +
            rows
              .map(
                (r) => `<tr>
      <td style="white-space:nowrap">${r.expense_date}</td>
      <td><strong style="color:var(--cr)">${esc(r.member_name || '?')}</strong></td>
      <td>${esc(r.client_name)}</td>
      <td><span class="tg">${esc(r.category)}</span></td>
      <td><strong style="color:var(--or)">₹${fmt(r.amount)}</strong></td>
      <td>${statusBadge(r.status)}</td>
      <td><div class="ab">
        ${r.status === 'pending' ? `<button class="bt bt-s bt-sm" onclick="openExpReview('${r.id}')">Review</button>` : ''}
        ${r.receipt_path ? `<a href="download.php?receipt=${r.id}" target="_blank" class="bt bt-b bt-sm">&#128196;</a>` : ''}
        <button class="bt bt-d bt-sm" onclick="delEXP('${r.id}')">&#10005;</button>
      </div></td>
    </tr>`,
              )
              .join('') +
            `</tbody></table>`;
        } catch (e) {
          toast('Load error: ' + e.message, 'er');
        }
      }
      function clearEXPFilters() {
        document.getElementById('ex-fm').value = '';
        document.getElementById('ex-fs').value = '';
        setDefaultDates('ex-from', 'ex-to');
        loadEXP();
      }
      function statusBadge(s) {
        const map = {
          pending: '<span class="bde bo">Pending</span>',
          approved: '<span class="bde bg">Approved</span>',
          rejected: '<span class="bde br">Rejected</span>',
        };
        return map[s] || s;
      }

      // Expense Review Modal
      async function openExpReview(id) {
        CUR_EXP_ID = id;
        try {
          const d = await api('GET', 'admin/expenses?status=');
          const exp = (d.expenses || []).find((e) => e.id === id);
          if (!exp) {
            toast('Expense not found', 'er');
            return;
          }
          document.getElementById('mo-exp-ttl').textContent = 'Review Expense';
          document.getElementById('mo-exp-body').innerHTML = `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;font-size:.8rem;line-height:1.9">
        <div><span style="color:var(--mu2)">Member</span><br><strong>${esc(exp.member_name || '')}</strong></div>
        <div><span style="color:var(--mu2)">Date</span><br><strong>${exp.expense_date}</strong></div>
        <div><span style="color:var(--mu2)">Client</span><br><strong>${esc(exp.client_name)}</strong></div>
        <div><span style="color:var(--mu2)">Category</span><br><strong>${esc(exp.category)}</strong></div>
        <div><span style="color:var(--mu2)">Amount</span><br><strong style="color:var(--or);font-size:1.1rem">₹${fmt(exp.amount)}</strong></div>
        <div><span style="color:var(--mu2)">Billable</span><br>${exp.is_billable ? '<span class="bde bg">Yes</span>' : '<span class="bde bd_d">No</span>'}</div>
      </div>
      ${exp.description ? `<div style="margin-top:1rem;font-size:.78rem;color:var(--mu2)">Description<br><span style="color:var(--cr)">${esc(exp.description)}</span></div>` : ''}
      ${exp.receipt_name ? `<div style="margin-top:.8rem;font-size:.75rem;color:var(--gold)">&#128196; Receipt: ${esc(exp.receipt_name)}</div>` : ''}
      ${exp.admin_note ? `<div style="margin-top:.8rem;padding:.7rem;background:rgba(245,158,11,.08);border:1px solid rgba(245,158,11,.2);font-size:.75rem">Previous note: ${esc(exp.admin_note)}</div>` : ''}
      <div style="margin-top:1.1rem"><label style="font-size:.6rem;letter-spacing:.2em;text-transform:uppercase;color:var(--gold);display:block;margin-bottom:.4rem">Admin Note (optional)</label><textarea id="exp-note" style="width:100%;background:var(--dk3);border:1px solid var(--bd2);color:var(--cr);padding:.65rem .8rem;font-size:.78rem;height:60px;resize:vertical;outline:none" placeholder="Reason for approval/rejection…"></textarea></div>`;
          document.getElementById('exp-rej-btn').onclick = () =>
            doExpAction('rejected');
          document.getElementById('exp-apv-btn').onclick = () =>
            doExpAction('approved');
          openMo('mo-exp');
        } catch (e) {
          toast('Error: ' + e.message, 'er');
        }
      }
      async function doExpAction(status) {
        const note = document.getElementById('exp-note').value.trim();
        const apvBtn = document.getElementById('exp-apv-btn'),
          rejBtn = document.getElementById('exp-rej-btn');
        apvBtn.disabled = rejBtn.disabled = true;
        try {
          await api('POST', `admin/expenses/${CUR_EXP_ID}/${status}`, { note });
          toast(
            status === 'approved' ? 'Expense approved ✓' : 'Expense rejected',
            'ok',
          );
          closeMo('mo-exp');
          loadEXP();
          loadDash();
        } catch (e) {
          toast('Error: ' + e.message, 'er');
        } finally {
          apvBtn.disabled = rejBtn.disabled = false;
        }
      }
      async function delEXP(id) {
        if (!confirm('Delete this expense permanently?')) return;
        try {
          await api('DELETE', `admin/expenses/${id}`);
          toast('Deleted', 'in');
          loadEXP();
          loadDash();
        } catch (e) {
          toast('Error: ' + e.message, 'er');
        }
      }

      // ── CSV EXPORT ──
      function exportCSV(type) {
        window.open(`api.php/admin/export/${type}?token=${TOK}`, '_blank');
      }

      // ── CHANGE PASSWORD ──
      document.getElementById('pwbtn').addEventListener('click', async () => {
        const cur = document.getElementById('pw-c').value.trim(),
          nw = document.getElementById('pw-n').value.trim(),
          cf = document.getElementById('pw-cf').value.trim();
        const st = document.getElementById('pw-st');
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
        if (nw.length < 8) {
          st.style.color = 'var(--re)';
          st.textContent = 'Minimum 8 characters.';
          return;
        }
        try {
          const r = await api('POST', 'change-password', {
            current: cur,
            new_password: nw,
          });
          st.style.color = 'var(--gr)';
          st.textContent = '✓ ' + r.message;
          setTimeout(() => {
            clearTok();
            window.location.replace('index.html');
          }, 1800);
        } catch (e) {
          st.style.color = 'var(--re)';
          st.textContent = '✗ ' + e.message;
        }
      });

      // ── MODAL HELPERS ──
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

      // ── UTILS ──
      function esc(s) {
        return String(s || '')
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;');
      }
      function short(s, n) {
        return s && s.length > n ? s.slice(0, n) + '…' : s || '';
      }
      function fmt(n) {
        return Number(n || 0).toLocaleString('en-IN', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        });
      }

      // ── BOOT ──
      setDefaultDates('ts-from', 'ts-to');
      setDefaultDates('ex-from', 'ex-to');
      boot();


// Bind the original inline event handlers from data attributes.
var extractedInlineHandlers = {
  click: {
    1: function (event) {
      gp('ts')
    },
    2: function (event) {
      gp('exp')
    },
    3: function (event) {
      openUploadModal()
    },
    5: function (event) {
      openAddTeam()
    },
    6: function (event) {
      openAddClient()
    },
    7: function (event) {
      exportCSV('timesheets');
                    return false;
    },
    8: function (event) {
      clearTSFilters()
    },
    9: function (event) {
      exportCSV('expenses');
                    return false;
    },
    10: function (event) {
      clearEXPFilters()
    },
    11: function (event) {
      closeMo('mo-team')
    },
    12: function (event) {
      closeMo('mo-team')
    },
    13: function (event) {
      closeMo('mo-rpw')
    },
    14: function (event) {
      closeMo('mo-rpw')
    },
    15: function (event) {
      closeMo('mo-client')
    },
    16: function (event) {
      closeMo('mo-client')
    },
    17: function (event) {
      closeMo('mo-exp')
    },
    18: function (event) {
      closeMo('mo-exp')
    },
    19: function (event) {
      closeMo('mo-art')
    },
    20: function (event) {
      closeMo('mo-art')
    },
  },
  change: {
    1: function (event) {
      loadTS()
    },
    2: function (event) {
      loadTS()
    },
    3: function (event) {
      loadTS()
    },
    4: function (event) {
      loadTS()
    },
    5: function (event) {
      loadEXP()
    },
    6: function (event) {
      loadEXP()
    },
    7: function (event) {
      loadEXP()
    },
    8: function (event) {
      loadEXP()
    },
  },
  mouseover: {
    1: function (event) {
      this.style.borderColor = 'var(--gold)';
                this.style.color = 'var(--gold)';
    },
    2: function (event) {
      this.style.borderColor = 'var(--gold)';
                this.style.color = 'var(--gold)';
    },
  },
  mouseout: {
    1: function (event) {
      this.style.borderColor = 'var(--bd2)';
                this.style.color = 'var(--mu2)';
    },
    2: function (event) {
      this.style.borderColor = 'var(--bd2)';
                this.style.color = 'var(--mu2)';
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
document.querySelectorAll("[data-inline-mouseover]").forEach(function (element) {
  var handler = extractedInlineHandlers.mouseover[element.getAttribute("data-inline-mouseover")];
  if (handler) element.onmouseover = function (event) { return handler.call(this, event); };
});
document.querySelectorAll("[data-inline-mouseout]").forEach(function (element) {
  var handler = extractedInlineHandlers.mouseout[element.getAttribute("data-inline-mouseout")];
  if (handler) element.onmouseout = function (event) { return handler.call(this, event); };
});
