// Sorteerbare beheerlijsten: rijen dragen hun sorteerwaarde in data-sort-<key>.
const SORT_LISTS = {
  laptops:    { target: 'manage-laptop-list',   dateKeys: ['linkedAt'],   numberKeys: [] },
  students:   { target: 'manage-student-list',  dateKeys: ['lastImport'], numberKeys: [] },
  kasten:     { target: 'manage-cabinet-list',  dateKeys: [],             numberKeys: ['laptopCount', 'capacity'] },
  magazijnen: { target: 'manage-magazijn-list', dateKeys: [],             numberKeys: ['laptopCount', 'capacity'] },
};
const SORT_COLLATOR = new Intl.Collator('nl', { numeric: true, sensitivity: 'base' });

function loadManageSort() {
  const sort = Object.fromEntries(Object.keys(SORT_LISTS).map(k => [k, { key: '', dir: 'asc' }]));
  try {
    const saved = JSON.parse(localStorage.getItem('manageSort') || '{}');
    for (const k of Object.keys(sort)) {
      if (saved[k] && typeof saved[k].key === 'string') {
        sort[k] = { key: saved[k].key, dir: saved[k].dir === 'desc' ? 'desc' : 'asc' };
      }
    }
  } catch (_) { /* geen opgeslagen sortering */ }
  return sort;
}

function saveManageSort(sort) {
  try { localStorage.setItem('manageSort', JSON.stringify(sort)); } catch (_) { /* negeren */ }
}

function laptopApp() {
  return {
    // ── State ──────────────────────────────────────────────
    theme:              localStorage.getItem('theme') || 'dark',
    activeTab:          'laptops',
    selectedStamnummer: null,
    selectedLaptopId:   null,
    selectedEigen:      false,
    selectedLeerkracht: false,
    selectedLabel:      'Geen leerling geselecteerd.',
    laptopSearch:       '',
    serialValue:        '',
    linkStatus:         { text: '', type: '' },
    showUnlinkModal:    false,
    unlinkLaptopId:     null,
    unlinkAccessories:  { hoes: true, oplader: true },
    manageSearch:       '',
    showUitgeschreven:  false,
    manageStatus:       { text: '', type: '' },
    _visibleCount:      0,
    // Global scanbar
    globalScanValue:    '',
    // Laptop tracker
    ltSearch:           '',
    ltStatusFilter:     ['aangemeld', 'open'],
    ltSelectedSerial:   null,
    ltStudentInfo:      null,
    ltLaptopType:       null,
    issueStatus:        { text: '', type: '' },
    showNewIssueModal:  false,
    newIssueSerial:     '',
    newIssueDescription:'',
    newIssueDate:       new Date().toISOString().slice(0, 10),
    newIssueCategory:   '',
    newIssueSuggestions:[],
    newIssueCreatedId:  null,
    showEditIssueModal: false,
    editIssueId:        null,
    editIssueSerial:    '',
    editIssueDescription:'',
    editIssueDate:      '',
    editIssueStatus:    'open',
    editIssueSolution:  '',
    editIssueCategory:  '',
    // Reserve laptop (issue modals)
    newIssueReserveLaptopId:  '',
    editIssueReserveLaptopId: '',
    availableReserves:        [],
    // Photo tab
    photoSearch:        '',
    photoSuggestions:   [],
    photoStatus:        { text: '', type: '' },
    // Laptop info / rapport tab
    rapportSearch:      '',
    rapportSuggestions: [],
    rapportData:        null,
    rapportStatus:      { text: '', type: '' },
    // Recent links (session)
    recentLinks:        [],
    // Studenten sidebar
    stuSideFilter:      'all',
    stuCounts:          { all: null, leerlingen: null, leerkrachten: null, met: null, zonder: null, eigen: null, oud: null },
    // Instellingen
    instellingenSection: 'laptops',
    laptopManageSearch: '',
    laptopManageFilter: 'all',
    laptopManageKind:   'all',
    laptopManageCols:   { serial: '', student: '', klas: '', status: '', acc: '', date: '' },
    laptopManageCount:  null,  // aantal laptops dat aan de huidige filters voldoet
    showNewLaptopForm:  false,
    newLaptopSerial:    '',
    newLaptopStamnummer:'',
    newLaptopType:      'normal', // 'normal' | 'reserve' | 'cabinet' | 'magazijn'
    newLaptopAlias:     '',
    newLaptopCabinetId: '',
    newLaptopMagazijnId:'',
    // Personenkiezer in het Nieuw-formulier: leerlingen én leerkrachten.
    newLaptopPersonQuery: '',
    showPersonDropdown:   false,
    peopleOptions:        [],
    peopleLoaded:         false,
    // Oud toestel dat pas bij het inleveren geregistreerd wordt.
    newLaptopReturned:   false,
    newLaptopReturnedAt: '',
    newLaptopLinkedAt:   '',
    newLaptopHoes:       true,
    newLaptopOplader:    true,
    newLaptopStatus:    { text: '', type: '' },
    // Bulk laptops toevoegen
    showBulkLaptopForm: false,
    bulkLaptopType:     'reserve', // 'reserve' | 'cabinet' | 'magazijn'
    bulkLaptopCabinetId:'',
    bulkLaptopMagazijnId:'',
    bulkLaptopSerials:  '',
    bulkLaptopStatus:   { text: '', type: '' },
    // Studenten CRUD
    showNewStudentForm: false,
    newStudent:         { stamnummer: '', voornaam: '', naam: '', klas: '', klasnummer: '', klascode: '', gebruikersnaam: '', instellingsnummer: '', afkorting: '', is_leerkracht: false },
    newStudentStatus:   { text: '', type: '' },
    showEditStudentModal: false,
    editStudent:        { stamnummer: '', voornaam: '', naam: '', klas: '', klasnummer: '', klascode: '', gebruikersnaam: '', instellingsnummer: '', pointer: '' },
    editStudentStatus:  { text: '', type: '' },
    // Uitleenkasten CRUD
    cabinetSearch:        '',
    cabinetOptions:       [],
    showNewCabinetForm:   false,
    newCabinet:           { name: '', location: '', description: '', capacity: '' },
    newCabinetStatus:     { text: '', type: '' },
    showEditCabinetModal: false,
    editCabinet:          { id: null, name: '', location: '', description: '', capacity: '' },
    editCabinetStatus:    { text: '', type: '' },
    // Magazijnen CRUD
    magazijnSearch:       '',
    magazijnOptions:      [],
    showNewMagazijnForm:  false,
    newMagazijn:          { name: '', location: '', description: '', capacity: '' },
    newMagazijnStatus:    { text: '', type: '' },
    showHelpModal:        false,
    // Sortering lijsten in Instellingen (key '' = standaardvolgorde van de server)
    manageSort: loadManageSort(),

    // ── Lifecycle ──────────────────────────────────────────
    toggleTheme() {
      this.theme = this.theme === 'dark' ? 'light' : 'dark';
      localStorage.setItem('theme', this.theme);
      document.documentElement.setAttribute('data-theme', this.theme);
    },

    init() {
      // Laat de losse ltManage*-functies de lijst herladen mét actieve filters.
      window.ltRefreshManage = () => this.refreshLaptopManage();
      // Na elke HTMX-refresh van een beheerlijst de gekozen sortering opnieuw toepassen.
      document.body.addEventListener('htmx:afterSwap', (e) => {
        const list = Object.keys(SORT_LISTS).find(k => SORT_LISTS[k].target === e.detail.target.id);
        if (list) this.applySort(list);
        if (e.detail.target.id === 'manage-laptop-list') {
          this.laptopManageCount = e.detail.target.querySelectorAll('tr.lt-manage-row').length;
        }
      });
      document.documentElement.setAttribute('data-theme', this.theme);
      this.newLaptopReturnedAt = this.todayISO();
      this.activeTab         = sessionStorage.getItem('activeTab') || 'laptops';
      this.manageSearch      = sessionStorage.getItem('manageSearch') || '';
      this.showUitgeschreven = sessionStorage.getItem('showUitgeschreven') === 'true';

      this.$nextTick(() => {
        this._countVisible();
        this.filterManage();
        this._computeStuCounts();
        this.applySort('students');
        renderAllBarcodes();
      });

      this.$watch('activeTab', (tab) => {
        if (tab === 'laptops') this.refreshLaptopSidebar();
        if (tab === 'instellingen') this.$nextTick(() => this._computeStuCounts());
        if (tab === 'fotos') {
          if (!this.photoSearch.trim()) this.loadLatestPhotos();
          this.$nextTick(() => this.focusPhotoSearch());
        }
      });
      if (this.activeTab === 'laptops') this.refreshLaptopSidebar();
      if (this.activeTab === 'fotos') {
        if (!this.photoSearch.trim()) this.loadLatestPhotos();
        this.$nextTick(() => this.focusPhotoSearch());
      }

      document.body.addEventListener('htmx:beforeRequest', (e) => {
        const id = e.detail.target?.id;
        if (id === 'lt-sidebar-list' || id === 'lt-detail') {
          e.detail.target.innerHTML = '<div class="lt-loading"><div class="lt-spinner"></div></div>';
        }
      });

      // Global scanbar keyboard shortcut
      const sc = document.getElementById('globalScan');
      const scIn = document.getElementById('globalScanInput');
      if (sc && scIn) {
        scIn.addEventListener('focus', () => sc.classList.add('active'));
        scIn.addEventListener('blur', () => sc.classList.remove('active'));
      }
      document.addEventListener('keydown', (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
          e.preventDefault();
          scIn?.focus();
        }
      });
    },

    // ── Tabs ───────────────────────────────────────────────
    setTab(tab) {
      this.activeTab = tab;
      sessionStorage.setItem('activeTab', tab);
    },

    // ── Global scanbar ─────────────────────────────────────
    handleGlobalScan() {
      const val = normalizeSerial(this.globalScanValue);
      if (!val) return;
      this.openNewIssueModal(val);
      this.globalScanValue = '';
    },

    // ── Student list filtering ─────────────────────────────
    filterStudents() {
      const q = this.laptopSearch.trim().toLowerCase();
      let count = 0;
      document.querySelectorAll('.student-option').forEach(el => {
        const match = !q || el.dataset.filter.toLowerCase().includes(q);
        el.hidden = !match;
        if (match) count++;
      });
      this._visibleCount = count;
    },

    get filterSummary() { return `${this._visibleCount} leerling(en) zichtbaar`; },

    _countVisible() {
      this._visibleCount = document.querySelectorAll('.student-option:not([hidden])').length;
    },

    // ── Student selection ──────────────────────────────────
    selectStudent(stamnummer, label) {
      document.querySelectorAll('.student-option.active').forEach(el => {
        el.classList.remove('active'); el.setAttribute('aria-selected', 'false');
      });
      const option = document.querySelector(`.student-option[data-stamnummer="${stamnummer}"]`);
      if (option) {
        option.classList.add('active'); option.setAttribute('aria-selected', 'true');
      }
      this.selectedStamnummer = stamnummer;
      this.selectedLaptopId   = option?.dataset.laptopId ? parseInt(option.dataset.laptopId) : null;
      this.selectedEigen      = option?.dataset.eigen === '1';
      this.selectedLeerkracht = option?.dataset.leerkracht === '1';
      this.selectedLabel      = `Geselecteerd: ${label}`;
      this.$nextTick(() => document.getElementById('serial_number').focus());
    },

    // ── Navigation barcode handling ────────────────────────
    handleScanInput() {
      const val = this.serialValue.trim().replace(/\s+/g, ' ').toUpperCase();
      if (val.endsWith('1UP'))               { this.moveSelection(-1); this.serialValue = ''; }
      else if (val.endsWith('1DOWN'))        { this.moveSelection(1);  this.serialValue = ''; }
      else if (val.endsWith('EIGEN LAPTOP')) { this.serialValue = 'eigen laptop'; }
      else if (val.endsWith('CLEAR'))        { this.serialValue = ''; }
      else if (val.endsWith('INLEVEREN')) {
        this.serialValue = '';
        if (this.selectedLaptopId) this.unlinkLaptop(this.selectedLaptopId);
        else this.linkStatus = { text: 'Geen laptop gekoppeld om in te leveren.', type: 'error' };
      }
    },

    moveSelection(step) {
      const opts = [...document.querySelectorAll('.student-option:not([hidden])')];
      if (!opts.length) return;
      const idx = opts.findIndex(o => o.dataset.stamnummer === this.selectedStamnummer);
      const next = idx === -1
        ? opts[step > 0 ? 0 : opts.length - 1]
        : opts[Math.min(Math.max(idx + step, 0), opts.length - 1)];
      this.selectStudent(next.dataset.stamnummer, next.dataset.label);
      next.scrollIntoView({ block: 'nearest' });
    },

    // ── Laptop linking ─────────────────────────────────────
    async submitLink() {
      if (!this.selectedStamnummer) {
        this.linkStatus = { text: 'Selecteer eerst een leerling.', type: 'error' }; return;
      }
      const serial = this.serialValue.trim();
      if (!serial) {
        this.linkStatus = { text: 'Voer een serienummer in.', type: 'error' }; return;
      }
      const upper = serial.toUpperCase();
      if (['1UP', '1DOWN', 'CLEAR', 'INLEVEREN'].includes(upper)) {
        this.handleScanInput(); return;
      }
      // Lenovo QR code / long barcode → bare serial (see serial.js).
      if (upper !== 'EIGEN LAPTOP') this.serialValue = normalizeSerial(serial);
      await this._doLink(false);
    },

    async _doLink(overwrite) {
      this.linkStatus = { text: 'Bezig met koppelen…', type: '' };
      const res = await fetch('/api/laptops/link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stamnummer: this.selectedStamnummer,
          serial_number: this.serialValue.trim(),
          overwrite_existing: overwrite,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        const detail = data.detail;
        if (detail?.requires_confirmation) {
          const serials = (detail.existing_serials || []).join(', ');
          if (confirm(`Leerling heeft al laptop(s): ${serials}.\nOverschrijven met "${this.serialValue.trim()}"?`)) {
            await this._doLink(true); return;
          }
          this.linkStatus = { text: 'Koppeling geannuleerd.', type: '' };
          document.getElementById('serial_number').focus(); return;
        }
        this.linkStatus = { text: detail?.message || detail || 'Koppelen mislukt.', type: 'error' }; return;
      }

      // Update student row
      const option = document.querySelector(`.student-option[data-stamnummer="${data.stamnummer}"]`);
      if (option) {
        const serialEl = option.querySelector('.student-option-serial');
        if (serialEl) {
          const display = data.eigen_laptop ? 'Eigen laptop' : (data.serial_number || 'Niet gekoppeld');
          serialEl.textContent = `Laptop serienummer: ${display}`;
        }
        let ownBadge = option.querySelector('.badge-own');
        if (data.eigen_laptop && !ownBadge) {
          ownBadge = document.createElement('span');
          ownBadge.className = 'badge badge-own'; ownBadge.textContent = 'Eigen laptop';
          option.appendChild(ownBadge);
        } else if (!data.eigen_laptop && ownBadge) { ownBadge.remove(); }
        const baseFilter = option.dataset.baseFilter || '';
        const serialStr = data.eigen_laptop ? 'eigen laptop eigen toestel' : (data.serial_number || '');
        option.dataset.filter = `${baseFilter} ${serialStr}`.trim();
        option.dataset.laptopId = data.id || '';
        option.dataset.eigen = data.eigen_laptop ? '1' : '';
      }
      this.selectedLaptopId = data.id || null;
      this.selectedEigen = !!data.eigen_laptop;

      const statusSerial = data.eigen_laptop ? 'eigen laptop' : data.serial_number;
      this.linkStatus = { text: `✓ Laptop "${statusSerial}" gekoppeld.`, type: 'success' };

      // Add to recent links
      this.recentLinks.unshift({
        serial: data.eigen_laptop ? null : data.serial_number,
        label: this.selectedLabel.replace('Geselecteerd: ', ''),
        eigen: !!data.eigen_laptop,
        ts: Date.now(),
      });
      if (this.recentLinks.length > 10) this.recentLinks.length = 10;

      // Auto-advance
      const visible = [...document.querySelectorAll('.student-option:not([hidden])')];
      const currentIdx = visible.findIndex(o => o.dataset.stamnummer === this.selectedStamnummer);
      if (currentIdx !== -1 && currentIdx < visible.length - 1) {
        const next = visible[currentIdx + 1];
        this.selectStudent(next.dataset.stamnummer, next.dataset.label);
        next.scrollIntoView({ block: 'nearest' });
      }

      this.serialValue = '';
      this.$nextTick(() => document.getElementById('serial_number').focus());
    },

    // ── Time helper ────────────────────────────────────────
    timeAgo(ts) {
      const s = Math.floor((Date.now() - ts) / 1000);
      if (s < 60) return `${s}s geleden`;
      if (s < 3600) return `${Math.floor(s/60)}m geleden`;
      return `${Math.floor(s/3600)}u geleden`;
    },

    // ── HTMX import callback ───────────────────────────────
    onImportComplete(event) {
      if (event.detail.successful) {
        // De personenkiezer heeft een gecachte lijst; die is na een import verouderd.
        this.peopleLoaded = false;
        htmx.ajax('GET', '/ui/students/list',   { target: '#student-list',        swap: 'innerHTML' });
        htmx.ajax('GET', '/ui/students/manage', { target: '#manage-student-list', swap: 'innerHTML' });
        this.$nextTick(() => { this._countVisible(); this.filterManage(); this._computeStuCounts(); });
      }
    },

    // ── Manage tab filtering ───────────────────────────────
    filterManage() {
      const q = this.manageSearch.trim().toLowerCase();
      sessionStorage.setItem('manageSearch', this.manageSearch);
      sessionStorage.setItem('showUitgeschreven', String(this.showUitgeschreven));

      const specialTokens = ['__met_laptop__', '__zonder_laptop__', '__eigen_laptop__', '__leerlingen__', '__leerkrachten__'];
      const isSpecial = specialTokens.includes(q);

      document.querySelectorAll('.manage-row').forEach(row => {
        let matchesQ;
        if (!q) {
          matchesQ = true;
        } else if (q === '__met_laptop__') {
          matchesQ = (row.dataset.laptop || '').includes('met');
        } else if (q === '__zonder_laptop__') {
          matchesQ = (row.dataset.laptop || '') === 'zonder';
        } else if (q === '__eigen_laptop__') {
          matchesQ = (row.dataset.laptop || '').includes('eigen');
        } else if (q === '__leerlingen__') {
          matchesQ = row.dataset.group === 'leerling';
        } else if (q === '__leerkrachten__') {
          matchesQ = row.dataset.group === 'leerkracht';
        } else {
          matchesQ = row.dataset.manageFilter.toLowerCase().includes(q);
        }
        const matchesOld = !this.showUitgeschreven || row.dataset.oldImport === 'true';
        row.hidden = !(matchesQ && matchesOld);
      });
    },

    toggleUitgeschreven() {
      this.showUitgeschreven = !this.showUitgeschreven;
      this.stuSideFilter = this.showUitgeschreven ? 'oud' : 'all';
      this.filterManage();
    },

    // ── Studenten sidebar filters ──────────────────────────
    setStuFilter(key, specialFilter) {
      this.stuSideFilter = key;
      this.showUitgeschreven = false;
      if (specialFilter === '__met_laptop__') {
        this.manageSearch = '__met_laptop__';
      } else if (specialFilter === '__zonder_laptop__') {
        this.manageSearch = '__zonder_laptop__';
      } else if (specialFilter === '__eigen_laptop__') {
        this.manageSearch = '__eigen_laptop__';
      } else if (specialFilter === '__leerlingen__' || specialFilter === '__leerkrachten__') {
        this.manageSearch = specialFilter;
      } else {
        this.manageSearch = '';
      }
      this.filterManage();
    },

    setStuFilterUitgeschreven() {
      this.stuSideFilter = 'oud';
      this.manageSearch = '';
      this.showUitgeschreven = true;
      this.filterManage();
    },

    _computeStuCounts() {
      const rows = [...document.querySelectorAll('.manage-row')];
      this.stuCounts.all    = rows.length;
      this.stuCounts.leerlingen   = rows.filter(r => r.dataset.group === 'leerling').length;
      this.stuCounts.leerkrachten = rows.filter(r => r.dataset.group === 'leerkracht').length;
      this.stuCounts.oud    = rows.filter(r => r.dataset.oldImport === 'true').length;
      this.stuCounts.met    = rows.filter(r => (r.dataset.laptop || '').includes('met')).length;
      this.stuCounts.zonder = rows.filter(r => r.dataset.laptop === 'zonder').length;
      this.stuCounts.eigen  = rows.filter(r => (r.dataset.laptop || '').includes('eigen')).length;
    },

    // ── Manage: select all visible ─────────────────────────
    selectAllVisible() {
      document.querySelectorAll('.manage-row:not([hidden]) .manage-checkbox').forEach(cb => { cb.checked = true; });
    },

    // ── Manage: delete selected ────────────────────────────
    async deleteSelected() {
      const checked = [...document.querySelectorAll('.manage-checkbox:checked')];
      const stamnummers = checked.map(cb => cb.value);
      if (!stamnummers.length) {
        this.manageStatus = { text: 'Selecteer eerst minstens één leerling.', type: 'error' }; return;
      }
      if (!confirm(`Wil je ${stamnummers.length} leerling(en) verwijderen?`)) return;
      this.manageStatus = { text: 'Verwijderen…', type: '' };

      const res = await fetch('/api/students', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stamnummers }),
      });
      const data = await res.json();

      if (!res.ok) {
        this.manageStatus = { text: data.detail || 'Verwijderen mislukt.', type: 'error' }; return;
      }
      this.manageStatus = { text: `✓ ${data.deleted} leerling(en) verwijderd.`, type: 'success' };
      htmx.ajax('GET', '/ui/students/list',   { target: '#student-list',        swap: 'innerHTML' });
      htmx.ajax('GET', '/ui/students/manage', { target: '#manage-student-list', swap: 'innerHTML' });
      this.$nextTick(() => { this._countVisible(); this.filterManage(); });
    },

    // ── Laptop unlink ──────────────────────────────────────
    unlinkLaptop(laptopId) {
      this.unlinkLaptopId = laptopId;
      this.unlinkAccessories = { hoes: true, oplader: true };
      this.showUnlinkModal = true;
    },

    closeUnlinkModal() {
      this.showUnlinkModal = false;
      this.unlinkLaptopId = null;
    },

    async confirmUnlink() {
      const laptopId = this.unlinkLaptopId;
      const accessories = {
        hoes_ingeleverd: this.unlinkAccessories.hoes,
        oplader_ingeleverd: this.unlinkAccessories.oplader,
      };
      this.closeUnlinkModal();
      if (!laptopId) return;
      const res = await fetch(`/api/laptops/${laptopId}/unlink`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(accessories),
      });
      if (res.ok) {
        const missing = [];
        if (!accessories.hoes_ingeleverd) missing.push('hoes');
        if (!accessories.oplader_ingeleverd) missing.push('oplader');
        const note = missing.length
          ? ` Ontbrekend: ${missing.join(', ')} — issue aangemaakt.`
          : '';
        this.linkStatus = { text: `✓ Laptop ingeleverd.${note}`, type: 'success' };
        this.selectedLaptopId = null;
        // Update student row in-place to preserve filter and selection
        const option = document.querySelector(`.student-option[data-stamnummer="${this.selectedStamnummer}"]`);
        if (option) {
          const serialEl = option.querySelector('.student-option-serial');
          if (serialEl) serialEl.textContent = 'Laptop serienummer: Niet gekoppeld';
          option.querySelector('.badge-own')?.remove();
          option.dataset.laptopId = '';
          option.dataset.eigen = '';
          const baseFilter = option.dataset.baseFilter || '';
          option.dataset.filter = baseFilter;
        }
        this._countVisible();
        this.filterStudents();
        document.getElementById('serial_number').focus();
      } else {
        const data = await res.json();
        this.linkStatus = { text: data.detail || 'Inleveren mislukt.', type: 'error' };
      }
    },

    // ── Laptop tracker ─────────────────────────────────────
    toggleStatusFilter(status) {
      const idx = this.ltStatusFilter.indexOf(status);
      if (idx === -1) this.ltStatusFilter.push(status);
      else this.ltStatusFilter.splice(idx, 1);
      this.refreshLaptopSidebar();
    },

    refreshLaptopSidebar() {
      this.ltSearch = scannedSerial(this.ltSearch);
      const params = new URLSearchParams({ search: this.ltSearch });
      this.ltStatusFilter.forEach(s => params.append('statuses', s));
      htmx.ajax('GET', `/ui/laptop-tracker/sidebar?${params}`, {
        target: '#lt-sidebar-list', swap: 'innerHTML',
      });
    },

    selectLaptop(serial) {
      this.ltSelectedSerial = serial;
      document.querySelectorAll('.lt-item').forEach(el => el.classList.remove('lt-item-active'));
      const item = document.querySelector(`.lt-item[data-serial="${CSS.escape(serial)}"]`);
      if (item) item.classList.add('lt-item-active');
      htmx.ajax('GET', `/ui/laptop-tracker/detail?serial=${encodeURIComponent(serial)}`, {
        target: '#lt-detail', swap: 'innerHTML',
      });
      // Load student info for context pane
      this._loadStudentInfo(serial);
    },

    async _loadStudentInfo(serial) {
      this.ltStudentInfo = null;
      this.ltLaptopType = null;
      try {
        const [searchRes, infoRes] = await Promise.all([
          fetch(`/api/laptops/search?q=${encodeURIComponent(serial)}`),
          fetch(`/api/laptops/info?serial=${encodeURIComponent(serial)}`),
        ]);
        if (searchRes.ok) {
          const list = await searchRes.json();
          const match = list.find(s => s.serial_number === serial);
          if (match) {
            this.ltStudentInfo = {
              naam_volledig: `${match.voornaam || ''} ${match.naam || ''}`.trim(),
              klas: match.klas || '',
            };
          }
        }
        if (infoRes.ok) {
          const info = await infoRes.json();
          this.ltLaptopType = info.laptop_type || null;
        }
      } catch(e) {}
    },

    get ltStudentInitials() {
      if (!this.ltStudentInfo) return '??';
      const parts = (this.ltStudentInfo.naam_volledig || '').split(' ');
      return parts.filter(Boolean).map(p => p[0]).join('').slice(0,2).toUpperCase() || '??';
    },

    refreshLaptopDetail() {
      if (this.ltSelectedSerial) {
        htmx.ajax('GET', `/ui/laptop-tracker/detail?serial=${encodeURIComponent(this.ltSelectedSerial)}`, {
          target: '#lt-detail', swap: 'innerHTML',
        });
      }
    },

    // ── Laptop info (rapport) tab ──────────────────────────
    async fetchRapportSuggestions() {
      const q = this.rapportSearch = scannedSerial(this.rapportSearch);
      if (q.length < 2) { this.rapportSuggestions = []; return; }
      try {
        const r = await fetch(`/api/laptops/search?q=${encodeURIComponent(q)}`);
        this.rapportSuggestions = r.ok ? await r.json() : [];
      } catch (e) {
        this.rapportSuggestions = [];
      }
    },

    async loadRapport(input) {
      const raw = scannedSerial(input);
      if (!raw) { this.rapportData = null; this.rapportStatus = { text: '', type: '' }; return; }
      // If user typed/selected a name rather than a serial, resolve via search
      let serial = raw;
      const matches = this.rapportSuggestions.filter(s =>
        s.serial_number === raw ||
        ((s.voornaam || '') + ' ' + (s.naam || '')).trim().toLowerCase() === raw.toLowerCase()
      );
      if (matches.length > 0) serial = matches[0].serial_number;
      this.rapportData = null;
      this.rapportStatus = { text: 'Laden…', type: '' };
      try {
        const r = await fetch(`/api/laptops/report?serial=${encodeURIComponent(serial)}`);
        if (!r.ok) {
          this.rapportStatus = { text: 'Geen laptop gevonden voor deze zoekopdracht.', type: 'error' };
          return;
        }
        const data = await r.json();
        const empty = !data.student && (!data.history || data.history.length === 0)
          && (!data.issues || data.issues.length === 0)
          && (!data.photos || data.photos.length === 0);
        if (empty) {
          this.rapportStatus = { text: 'Geen gegevens voor dit serienummer.', type: 'error' };
          return;
        }
        this.rapportData = data;
        this.rapportStatus = { text: '', type: '' };
      } catch (e) {
        this.rapportStatus = { text: 'Fout bij laden.', type: 'error' };
      }
    },

    formatRapportDate(value) {
      if (!value) return '—';
      // Accept Date, ISO datetime, or yyyy-mm-dd; render as dd-mm-yyyy
      const d = (typeof value === 'string') ? new Date(value) : value;
      if (!d || isNaN(d.getTime?.() ?? d)) {
        // Fallback: yyyy-mm-dd → dd-mm-yyyy
        if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value)) {
          const [y, m, day] = value.slice(0, 10).split('-');
          return `${day}-${m}-${y}`;
        }
        return String(value);
      }
      const dd = String(d.getDate()).padStart(2, '0');
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      return `${dd}-${mm}-${d.getFullYear()}`;
    },

    rapportTicketTitle(description) {
      if (!description) return '(geen omschrijving)';
      const firstLine = String(description).split('\n')[0].trim();
      return firstLine.length > 90 ? firstLine.slice(0, 87) + '…' : firstLine;
    },

    openIssueInTicketsTab(serial, issueId) {
      this.setTab('laptops');
      this.$nextTick(() => {
        this.selectLaptop(serial);
        const onSwap = (ev) => {
          if (ev.detail.target?.id !== 'lt-detail') return;
          document.body.removeEventListener('htmx:afterSwap', onSwap);
          requestAnimationFrame(() => {
            let el = document.querySelector(`#issue-${issueId}`);
            if (!el) return;
            // If the target is a closed issue hidden behind the toggle, expand first.
            if (el.classList.contains('lt-issue-card-closed') && el.offsetParent === null) {
              const toggle = document.querySelector('.lt-section [x-data] .lt-link, .lt-section button.lt-toggle-closed, .lt-section [\\@click*="showClosed"]');
              // Fallback: try the section-level toggle button (first match within the issues section)
              const altToggle = Array.from(document.querySelectorAll('.lt-section button, .lt-section a'))
                .find(b => /toon\s+gesloten/i.test(b.textContent || ''));
              (toggle || altToggle)?.click();
            }
            // Re-query after potential reflow
            requestAnimationFrame(() => {
              el = document.querySelector(`#issue-${issueId}`);
              if (!el) return;
              el.scrollIntoView({ behavior: 'smooth', block: 'start' });
              el.classList.add('issue-highlight');
              setTimeout(() => el.classList.remove('issue-highlight'), 2000);
            });
          });
        };
        document.body.addEventListener('htmx:afterSwap', onSwap);
      });
    },

    openNewIssueModal(serial = '') {
      this.newIssueSerial            = scannedSerial(serial);
      this.newIssueDescription       = '';
      this.newIssueDate              = new Date().toISOString().slice(0, 10);
      this.newIssueCategory          = '';
      this.newIssueSuggestions       = [];
      this.newIssueReserveLaptopId   = '';
      this.newIssueCreatedId         = null;
      this.showNewIssueModal         = true;
      this.loadAvailableReserves();
      this.$nextTick(() => document.getElementById('new-issue-serial').focus());
    },

    async loadAvailableReserves() {
      try {
        const res = await fetch('/api/laptops/reserves/available');
        this.availableReserves = res.ok ? await res.json() : [];
      } catch (e) {
        this.availableReserves = [];
      }
    },

    reserveOptionLabel(r, currentIssueId) {
      const base = r.alias
        ? (r.serial_number ? `${r.alias} (${r.serial_number})` : r.alias)
        : (r.serial_number || `#${r.id}`);
      if (
        r.in_use_by_issue_id !== null &&
        r.in_use_by_issue_id !== undefined &&
        r.in_use_by_issue_id !== currentIssueId
      ) {
        return `${base} · in gebruik bij ${r.in_use_by_student || 'andere leerling'}`;
      }
      return base;
    },

    closeNewIssueModal() { this.showNewIssueModal = false; this.newIssueCreatedId = null; },

    printContract() {
      if (!this.selectedStamnummer) return;
      window.open(`/contract/${encodeURIComponent(this.selectedStamnummer)}`, '_blank');
    },

    printIssueFiche(id) { window.open(`/laptop-issues/${id}/fiche`, '_blank'); },

    async fetchLaptopSuggestions() {
      const q = this.newIssueSerial = scannedSerial(this.newIssueSerial);
      if (q.length < 2) { this.newIssueSuggestions = []; return; }
      const res = await fetch(`/api/laptops/search?q=${encodeURIComponent(q)}`);
      this.newIssueSuggestions = res.ok ? await res.json() : [];
    },

    async submitNewIssue() {
      const serial = this.newIssueSerial = scannedSerial(this.newIssueSerial);
      const desc   = this.newIssueDescription.trim();
      if (!serial) { this.issueStatus = { text: 'Serienummer is verplicht.', type: 'error' }; return; }
      if (!desc)   { this.issueStatus = { text: 'Beschrijving is verplicht.', type: 'error' }; return; }

      const reserveId = this.newIssueReserveLaptopId
        ? parseInt(this.newIssueReserveLaptopId, 10) : null;
      const res = await fetch('/api/laptop-issues', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serial_number: serial, description: desc,
          reported_date: this.newIssueDate,
          category: this.newIssueCategory || null,
          reserve_laptop_id: reserveId,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        this.issueStatus = { text: data.detail || 'Opslaan mislukt.', type: 'error' }; return;
      }
      const created = await res.json();
      this.issueStatus = { text: '✓ Probleem gemeld.', type: 'success' };
      // Keep the modal open on a confirmation step that offers to print the fiche.
      this.newIssueCreatedId = created.id;
      this.refreshLaptopDetail();
      this.refreshLaptopSidebar();
      // Also clear global scan value
      this.globalScanValue = '';
    },

    startEditIssue(dataset) {
      this.editIssueId               = parseInt(dataset.issueId);
      this.editIssueSerial           = dataset.serial;
      this.editIssueDescription      = dataset.description;
      this.editIssueDate             = dataset.date;
      this.editIssueStatus           = dataset.status;
      this.editIssueSolution         = dataset.solution || '';
      this.editIssueCategory         = dataset.category || '';
      this.editIssueReserveLaptopId  = dataset.reserveLaptopId || '';
      this.showEditIssueModal        = true;
      this.loadAvailableReserves();
    },

    closeEditIssueModal() { this.showEditIssueModal = false; },

    async submitEditIssue() {
      const reserveId = this.editIssueReserveLaptopId
        ? parseInt(this.editIssueReserveLaptopId, 10) : null;
      const res = await fetch(`/api/laptop-issues/${this.editIssueId}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description:        this.editIssueDescription.trim(),
          reported_date:      this.editIssueDate,
          status:             this.editIssueStatus,
          category:           this.editIssueCategory || null,
          solution:           this.editIssueStatus === 'gesloten'
                                ? (this.editIssueSolution.trim() || null) : null,
          reserve_laptop_id:  reserveId,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        this.issueStatus = { text: data.detail || 'Opslaan mislukt.', type: 'error' }; return;
      }
      this.issueStatus = { text: '✓ Probleem opgeslagen.', type: 'success' };
      this.closeEditIssueModal();
      this.refreshLaptopDetail();
      this.refreshLaptopSidebar();
    },

    async deleteIssue(id) {
      if (!confirm('Wil je dit probleem verwijderen?')) return;
      const res = await fetch(`/api/laptop-issues/${id}`, { method: 'DELETE' });
      if (!res.ok && res.status !== 204) {
        this.issueStatus = { text: 'Verwijderen mislukt.', type: 'error' }; return;
      }
      this.issueStatus = { text: '✓ Probleem verwijderd.', type: 'success' };
      this.refreshLaptopDetail();
      this.refreshLaptopSidebar();
    },

    async setIssueStatus(id, status, currentStatus) {
      if (status === currentStatus) return;
      const body = { status };
      if (status === 'gesloten') body.solution = null;
      const res = await fetch(`/api/laptop-issues/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        this.issueStatus = { text: data.detail || 'Status wijzigen mislukt.', type: 'error' };
        return;
      }
      const labels = { aangemeld: 'Aangemeld', open: 'Open', gesloten: 'Gesloten' };
      this.issueStatus = { text: `✓ Status gewijzigd naar ${labels[status]}.`, type: 'success' };
      this.refreshLaptopDetail();
      this.refreshLaptopSidebar();
    },

    // ── Photo tab ──────────────────────────────────────────
    async fetchPhotoSuggestions() {
      const q = this.photoSearch = scannedSerial(this.photoSearch);
      if (q.length < 2) { this.photoSuggestions = []; return; }
      const res = await fetch(`/api/laptops/search?q=${encodeURIComponent(q)}`);
      this.photoSuggestions = res.ok ? await res.json() : [];
    },

    loadPhotoGallery() {
      const serial = this.photoSearch = scannedSerial(this.photoSearch);
      if (!serial) { this.photoStatus = { text: 'Voer een serienummer in.', type: 'error' }; return; }
      this.photoStatus = { text: '', type: '' };
      htmx.ajax('GET', `/ui/photos/gallery?serial=${encodeURIComponent(serial)}`, {
        target: '#photo-gallery', swap: 'innerHTML',
      });
    },

    focusPhotoSearch() {
      const el = document.getElementById('photo-search-input');
      if (!el) return;
      el.focus();
      el.select();
    },

    async loadLatestPhotos() {
      try {
        const res = await fetch('/api/photos/latest/serial');
        if (!res.ok) return;
        const data = await res.json();
        if (data.serial_number) {
          this.photoSearch = data.serial_number;
          this.loadPhotoGallery();
          this.$nextTick(() => this.focusPhotoSearch());
        }
      } catch (_) { /* ignore */ }
    },

    // ── Sorteren beheerlijsten (Instellingen) ──────────────
    setSort(list, key) {
      const sort = this.manageSort[list];
      if (sort.key === key) {
        sort.dir = sort.dir === 'asc' ? 'desc' : 'asc';
      } else {
        sort.key = key;
        sort.dir = 'asc';
      }
      this.applySort(list);
    },

    toggleSortDir(list) {
      const sort = this.manageSort[list];
      sort.dir = sort.dir === 'asc' ? 'desc' : 'asc';
      this.applySort(list);
    },

    sortIcon(list, key) {
      const sort = this.manageSort[list];
      if (sort.key !== key) return '↕';
      return sort.dir === 'asc' ? '▲' : '▼';
    },

    sortDirLabel(list) {
      const { key, dir } = this.manageSort[list];
      if (SORT_LISTS[list].dateKeys.includes(key)) return dir === 'asc' ? '▲ Oud → nieuw' : '▼ Nieuw → oud';
      if (SORT_LISTS[list].numberKeys.includes(key)) return dir === 'asc' ? '▲ Laag → hoog' : '▼ Hoog → laag';
      return dir === 'asc' ? '▲ A → Z' : '▼ Z → A';
    },

    applySort(list) {
      saveManageSort(this.manageSort);
      const { key, dir } = this.manageSort[list];
      const container = document.getElementById(SORT_LISTS[list].target);
      if (!container || !key) return;
      const attr = 'sort' + key.charAt(0).toUpperCase() + key.slice(1);
      const rows = [...container.children].filter(el => attr in el.dataset);
      const factor = dir === 'asc' ? 1 : -1;
      rows.sort((a, b) => {
        const va = a.dataset[attr], vb = b.dataset[attr];
        // Lege waarden altijd achteraan, ongeacht de richting.
        if (!va || !vb) return (va ? 0 : 1) - (vb ? 0 : 1);
        return factor * SORT_COLLATOR.compare(va, vb);
      });
      rows.forEach(row => container.appendChild(row));
    },

    // ── Laptop management (Instellingen) ───────────────────
    laptopManageParams() {
      const params = new URLSearchParams({
        active: this.laptopManageFilter,
        kind:   this.laptopManageKind || 'all',
      });
      if (this.laptopManageSearch.trim()) params.set('q', this.laptopManageSearch.trim());
      for (const [key, value] of Object.entries(this.laptopManageCols)) {
        if (value.trim()) params.set(`c_${key}`, value.trim());
      }
      return params;
    },

    hasLaptopColumnFilters() {
      return Object.values(this.laptopManageCols).some(v => v.trim());
    },

    clearLaptopColumnFilters() {
      for (const key of Object.keys(this.laptopManageCols)) this.laptopManageCols[key] = '';
      this.refreshLaptopManage();
    },

    refreshLaptopManage() {
      this.laptopManageSearch = scannedSerial(this.laptopManageSearch);
      htmx.ajax('GET', `/ui/laptops/manage?${this.laptopManageParams()}`, {
        target: '#manage-laptop-list', swap: 'innerHTML',
      });
    },

    onLaptopImportComplete(event) {
      if (event.detail.successful) this.refreshLaptopManage();
    },

    // ── Personenkiezer (Nieuw-formulier) ───────────────────
    async ensurePeopleLoaded() {
      if (this.peopleLoaded) return;
      try {
        const res = await fetch('/api/students');
        if (!res.ok) return;
        this.peopleOptions = await res.json();
        this.peopleLoaded = true;
      } catch (_) { /* veld blijft bruikbaar als vrij invoerveld */ }
    },

    personMatches() {
      const q = this.newLaptopPersonQuery.trim().toLowerCase();
      if (!q) return [];
      return this.peopleOptions
        .filter(p => [p.naam, p.voornaam, p.stamnummer, p.gebruikersnaam, p.afkorting, p.klas]
          .filter(Boolean).join(' ').toLowerCase().includes(q))
        .slice(0, 8);
    },

    personLabel(p) {
      const naam = [p.naam, p.voornaam].filter(Boolean).join(', ');
      const groep = p.klas || p.afkorting || (p.is_leerkracht ? 'Leerkracht' : '');
      // Leerkrachten zonder stamnummer zijn gesleuteld op hun gebruikersnaam;
      // toon dan de pointer, net als in de beheerlijst.
      const nummer = (p.gebruikersnaam && p.stamnummer === p.gebruikersnaam)
        ? (p.pointer || p.stamnummer) : p.stamnummer;
      return [naam, groep, nummer].filter(Boolean).join(' — ');
    },

    pickPerson(p) {
      this.newLaptopStamnummer = p.stamnummer;
      this.newLaptopPersonQuery = this.personLabel(p);
      this.showPersonDropdown = false;
    },

    onPersonInput() {
      // Typen maakt een eerdere keuze ongeldig, zodat er nooit een oude sleutel meegaat.
      this.newLaptopStamnummer = '';
      this.showPersonDropdown = true;
      this.ensurePeopleLoaded();
    },

    resolvePersonKey() {
      const picked = (this.newLaptopStamnummer || '').trim();
      if (picked) return picked;
      // Niets uit de lijst gekozen: aanvaard een exact getypte of geplakte sleutel.
      const typed = (this.newLaptopPersonQuery || '').trim();
      if (!typed) return '';
      const exact = this.peopleOptions.find(
        p => p.stamnummer === typed || (p.gebruikersnaam && p.gebruikersnaam === typed));
      return exact ? exact.stamnummer : typed;
    },

    todayISO() {
      // Lokale datum, niet UTC: toISOString() zou 's avonds de vorige dag geven.
      const d = new Date();
      return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
        .toISOString().slice(0, 10);
    },

    async createLaptop() {
      const serial = this.newLaptopSerial.trim();
      const type = this.newLaptopType || 'normal';
      const alias = this.newLaptopAlias.trim();
      const stamnummer = this.resolvePersonKey();
      const cabinetId = this.newLaptopCabinetId;

      let payload;
      let label;
      if (type === 'reserve') {
        if (!alias) {
          this.newLaptopStatus = { text: 'Alias is verplicht voor een reserve-laptop.', type: 'error' }; return;
        }
        payload = { serial_number: serial || null, is_reserve: true, alias };
        label = alias;
      } else if (type === 'cabinet') {
        if (!serial || !cabinetId) {
          this.newLaptopStatus = { text: 'Serienummer en kast zijn verplicht voor een kast-laptop.', type: 'error' }; return;
        }
        payload = { serial_number: serial, storage_cabinet_id: Number(cabinetId) };
        label = serial;
      } else if (type === 'magazijn') {
        const magazijnId = this.newLaptopMagazijnId;
        if (!serial || !magazijnId) {
          this.newLaptopStatus = { text: 'Serienummer en magazijn zijn verplicht voor een magazijn-laptop.', type: 'error' }; return;
        }
        payload = { serial_number: serial, storage_cabinet_id: Number(magazijnId) };
        label = serial;
      } else {
        if (!serial || !stamnummer) {
          this.newLaptopStatus = { text: 'Serienummer en een persoon zijn verplicht.', type: 'error' }; return;
        }
        payload = { serial_number: serial, stamnummer };
        label = serial;
        if (this.newLaptopReturned) {
          const returnedAt = this.newLaptopReturnedAt || this.todayISO();
          if (this.newLaptopLinkedAt && this.newLaptopLinkedAt > returnedAt) {
            this.newLaptopStatus = { text: 'De inleverdatum ligt voor de koppeldatum.', type: 'error' }; return;
          }
          payload.unlinked_at = returnedAt;
          payload.linked_at = this.newLaptopLinkedAt || null;
          payload.hoes_ingeleverd = this.newLaptopHoes;
          payload.oplader_ingeleverd = this.newLaptopOplader;
        }
      }

      this.newLaptopStatus = { text: 'Bezig…', type: '' };
      const res = await fetch('/api/laptops', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        this.newLaptopStatus = { text: data.detail || 'Aanmaken mislukt.', type: 'error' }; return;
      }
      const wasReturned = type === 'normal' && this.newLaptopReturned;
      this.newLaptopStatus = {
        text: wasReturned
          ? `✓ Oud toestel "${label}" geregistreerd als ingeleverd.`
          : `✓ Laptop "${label}" aangemaakt.`,
        type: 'success',
      };
      this.newLaptopSerial = '';
      this.newLaptopStamnummer = '';
      this.newLaptopPersonQuery = '';
      this.newLaptopAlias = '';
      this.newLaptopCabinetId = '';
      this.newLaptopMagazijnId = '';
      // newLaptopReturned en de inleverdatum blijven staan: tijdens een
      // inleverronde registreer je er meerdere na elkaar. De koppeldatum en de
      // accessoires verschillen wel per toestel.
      this.newLaptopLinkedAt = '';
      this.newLaptopHoes = true;
      this.newLaptopOplader = true;
      if (!wasReturned) this.newLaptopType = 'normal';
      this.refreshLaptopManage();
    },

    async bulkCreateLaptops() {
      const serials = (this.bulkLaptopSerials || '')
        .split('\n')
        .map(s => normalizeSerial(s))
        .filter(Boolean);
      const type = this.bulkLaptopType;
      const isReserve = type === 'reserve';

      if (serials.length === 0) {
        this.bulkLaptopStatus = { text: 'Voer minstens één serienummer in.', type: 'error' }; return;
      }
      const targetId = type === 'magazijn' ? this.bulkLaptopMagazijnId : this.bulkLaptopCabinetId;
      if (!isReserve && !targetId) {
        this.bulkLaptopStatus = {
          text: type === 'magazijn' ? 'Kies een magazijn.' : 'Kies een uitleenkast.',
          type: 'error',
        }; return;
      }

      const payload = {
        serials,
        is_reserve: isReserve,
        storage_cabinet_id: isReserve ? null : Number(targetId),
      };

      this.bulkLaptopStatus = { text: 'Bezig…', type: '' };
      const res = await fetch('/api/laptops/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        this.bulkLaptopStatus = { text: data.detail || 'Toevoegen mislukt.', type: 'error' }; return;
      }
      const errPart = data.errors.length ? ` (${data.errors.length} fout(en))` : '';
      this.bulkLaptopStatus = {
        text: `✓ ${data.created} aangemaakt, ${data.skipped} overgeslagen${errPart}.`,
        type: 'success',
      };
      this.bulkLaptopSerials = '';
      this.refreshLaptopManage();
    },

    // ── Uitleenkasten CRUD (Instellingen) ──────────────────
    async ensureCabinetsLoaded() {
      if (this.cabinetOptions.length > 0) return;
      const res = await fetch('/api/storage-cabinets?kind=kast');
      this.cabinetOptions = res.ok ? await res.json() : [];
    },

    async ensureMagazijnenLoaded() {
      if (this.magazijnOptions.length > 0) return;
      const res = await fetch('/api/storage-cabinets?kind=magazijn');
      this.magazijnOptions = res.ok ? await res.json() : [];
    },

    refreshCabinetManage() {
      const params = new URLSearchParams({ kind: 'kast' });
      const q = (this.cabinetSearch || '').trim();
      if (q) params.set('q', q);
      htmx.ajax('GET', `/ui/storage-cabinets/manage?${params}`, {
        target: '#manage-cabinet-list', swap: 'innerHTML',
      });
      // Refresh dropdown options too
      fetch('/api/storage-cabinets?kind=kast').then(r => r.ok ? r.json() : []).then(d => { this.cabinetOptions = d; });
    },

    refreshMagazijnManage() {
      const params = new URLSearchParams({ kind: 'magazijn' });
      const q = (this.magazijnSearch || '').trim();
      if (q) params.set('q', q);
      htmx.ajax('GET', `/ui/storage-cabinets/manage?${params}`, {
        target: '#manage-magazijn-list', swap: 'innerHTML',
      });
      fetch('/api/storage-cabinets?kind=magazijn').then(r => r.ok ? r.json() : []).then(d => { this.magazijnOptions = d; });
    },

    async createMagazijn() {
      const name = (this.newMagazijn.name || '').trim();
      if (!name) {
        this.newMagazijnStatus = { text: 'Naam is verplicht.', type: 'error' }; return;
      }
      this.newMagazijnStatus = { text: 'Bezig…', type: '' };
      const payload = {
        name,
        kind: 'magazijn',
        location: (this.newMagazijn.location || '').trim() || null,
        description: (this.newMagazijn.description || '').trim() || null,
        capacity: this.newMagazijn.capacity === '' || this.newMagazijn.capacity === null
          ? null : Number(this.newMagazijn.capacity),
      };
      const res = await fetch('/api/storage-cabinets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        this.newMagazijnStatus = { text: data.detail || 'Aanmaken mislukt.', type: 'error' }; return;
      }
      this.newMagazijnStatus = { text: `✓ Magazijn "${name}" aangemaakt.`, type: 'success' };
      this.newMagazijn = { name: '', location: '', description: '', capacity: '' };
      this.refreshMagazijnManage();
    },

    async createCabinet() {
      const name = (this.newCabinet.name || '').trim();
      if (!name) {
        this.newCabinetStatus = { text: 'Naam is verplicht.', type: 'error' }; return;
      }
      this.newCabinetStatus = { text: 'Bezig…', type: '' };
      const payload = {
        name,
        location: (this.newCabinet.location || '').trim() || null,
        description: (this.newCabinet.description || '').trim() || null,
        capacity: this.newCabinet.capacity === '' || this.newCabinet.capacity === null
          ? null : Number(this.newCabinet.capacity),
      };
      const res = await fetch('/api/storage-cabinets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        this.newCabinetStatus = { text: data.detail || 'Aanmaken mislukt.', type: 'error' }; return;
      }
      this.newCabinetStatus = { text: `✓ Kast "${name}" aangemaakt.`, type: 'success' };
      this.newCabinet = { name: '', location: '', description: '', capacity: '' };
      this.refreshCabinetManage();
    },

    openEditCabinetModal(row) {
      const d = row.dataset;
      this.editCabinet = {
        id: Number(d.id),
        name: d.name || '',
        location: d.location || '',
        description: d.description || '',
        capacity: d.capacity === '' ? '' : Number(d.capacity),
      };
      this.editCabinetStatus = { text: '', type: '' };
      this.showEditCabinetModal = true;
    },

    async submitEditCabinet() {
      const id = this.editCabinet.id;
      if (!id) return;
      this.editCabinetStatus = { text: 'Bezig…', type: '' };
      const payload = {
        name: (this.editCabinet.name || '').trim(),
        location: (this.editCabinet.location || '').trim() || null,
        description: (this.editCabinet.description || '').trim() || null,
        capacity: this.editCabinet.capacity === '' || this.editCabinet.capacity === null
          ? null : Number(this.editCabinet.capacity),
      };
      const res = await fetch(`/api/storage-cabinets/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        this.editCabinetStatus = { text: data.detail || 'Opslaan mislukt.', type: 'error' }; return;
      }
      this.editCabinetStatus = { text: '✓ Opgeslagen.', type: 'success' };
      this.showEditCabinetModal = false;
      this.refreshCabinetManage();
      this.refreshMagazijnManage();
    },

    async deleteCabinet(id, label) {
      if (!confirm(`Locatie "${label}" verwijderen?`)) return;
      const res = await fetch('/api/storage-cabinets', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: [id] }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        alert(data.detail || 'Verwijderen mislukt.');
        return;
      }
      this.refreshCabinetManage();
      this.refreshMagazijnManage();
    },

    // ── Studenten CRUD (Instellingen) ──────────────────────
    refreshManageStudentList() {
      Promise.all([
        htmx.ajax('GET', '/ui/students/manage', {
          target: '#manage-student-list', swap: 'innerHTML',
        }),
        htmx.ajax('GET', '/ui/students/list', {
          target: '#student-list', swap: 'innerHTML',
        }),
      ]).then(() => {
        this.$nextTick(() => {
          this.filterManage();
          this.filterStudents();
          this._countVisible();
          this._computeStuCounts();
        });
      });
    },

    async createStudent() {
      const stam = (this.newStudent.stamnummer || '').trim();
      if (!stam) {
        this.newStudentStatus = { text: 'Stamnummer is verplicht.', type: 'error' };
        return;
      }
      this.newStudentStatus = { text: 'Bezig…', type: '' };
      const res = await fetch('/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(this.newStudent),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        this.newStudentStatus = { text: data.detail || 'Aanmaken mislukt.', type: 'error' };
        return;
      }
      this.newStudentStatus = { text: `✓ ${this.newStudent.is_leerkracht ? 'Leerkracht' : 'Leerling'} ${stam} aangemaakt.`, type: 'success' };
      this.newStudent = { stamnummer: '', voornaam: '', naam: '', klas: '', klasnummer: '', klascode: '', gebruikersnaam: '', instellingsnummer: '', afkorting: '', is_leerkracht: false };
      this.refreshManageStudentList();
    },

    openEditStudentModal(row) {
      const d = row.dataset;
      this.editStudent = {
        stamnummer:        d.stamnummer || '',
        voornaam:          d.voornaam || '',
        naam:              d.naam || '',
        klas:              d.klas || '',
        klasnummer:        d.klasnummer || '',
        klascode:          d.klascode || '',
        gebruikersnaam:    d.gebruikersnaam || '',
        instellingsnummer: d.instellingsnummer || '',
        pointer:           d.pointer || '',
      };
      this.editStudentStatus = { text: '', type: '' };
      this.showEditStudentModal = true;
    },

    async submitEditStudent() {
      const stam = this.editStudent.stamnummer;
      if (!stam) return;
      this.editStudentStatus = { text: 'Bezig…', type: '' };
      const { stamnummer, ...payload } = this.editStudent;
      const res = await fetch(`/api/students/${encodeURIComponent(stam)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        this.editStudentStatus = { text: data.detail || 'Opslaan mislukt.', type: 'error' };
        return;
      }
      this.editStudentStatus = { text: '✓ Opgeslagen.', type: 'success' };
      this.showEditStudentModal = false;
      this.refreshManageStudentList();
    },

    async deleteStudentByStamnummer(stamnummer, label) {
      if (!confirm(`Leerling "${label}" definitief verwijderen?`)) return;
      const res = await fetch('/api/students', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stamnummers: [stamnummer] }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        alert(data.detail || 'Verwijderen mislukt.');
        return;
      }
      this.manageStatus = { text: `✓ ${label} verwijderd.`, type: 'success' };
      this.refreshManageStudentList();
    },
  };
}

// ── Studenten manage row helpers (used via inline onclick) ───
function stuManageEdit(btn) {
  const row = btn.closest('.manage-row');
  const app = window.Alpine && Alpine.$data(document.querySelector('[x-data]'));
  if (app) app.openEditStudentModal(row);
}

function stuManageDelete(stamnummer, label) {
  const app = window.Alpine && Alpine.$data(document.querySelector('[x-data]'));
  if (app) app.deleteStudentByStamnummer(stamnummer, label);
}

// ── Uitleenkast manage row helpers ────────────────────────────
function cabinetManageEdit(btn) {
  const row = btn.closest('.manage-row');
  const app = window.Alpine && Alpine.$data(document.querySelector('[x-data]'));
  if (app) app.openEditCabinetModal(row);
}

function cabinetManageDelete(id, label) {
  const app = window.Alpine && Alpine.$data(document.querySelector('[x-data]'));
  if (app) app.deleteCabinet(id, label);
}

// ── Laptop manage table: inline edit/delete ───────────────────
function ltManageEdit(btn) {
  const row = btn.closest('tr');
  const isReserve = row.dataset.isReserve === '1';
  const inCabinet = row.dataset.inCabinet === '1';
  row.querySelectorAll('.lt-manage-display').forEach(el => el.style.display = 'none');
  row.querySelectorAll('.lt-manage-edit-serial').forEach(el => el.style.display = '');
  if (isReserve) {
    row.querySelectorAll('.lt-manage-edit-alias').forEach(el => el.style.display = '');
  } else if (!inCabinet) {
    row.querySelectorAll('.lt-manage-edit-stamnummer').forEach(el => el.style.display = '');
  }
  row.querySelector('.lt-manage-btn-edit').style.display = 'none';
  row.querySelector('.lt-manage-btn-delete').style.display = 'none';
  row.querySelector('.lt-manage-btn-save').style.display = '';
  row.querySelector('.lt-manage-btn-cancel').style.display = '';
}

function ltManageCancel(btn) {
  const row = btn.closest('tr');
  row.querySelectorAll('.lt-manage-display').forEach(el => el.style.display = '');
  row.querySelectorAll('.lt-manage-edit-serial, .lt-manage-edit-stamnummer, .lt-manage-edit-alias')
     .forEach(el => el.style.display = 'none');
  row.querySelector('.lt-manage-btn-edit').style.display = '';
  row.querySelector('.lt-manage-btn-delete').style.display = '';
  row.querySelector('.lt-manage-btn-save').style.display = 'none';
  row.querySelector('.lt-manage-btn-cancel').style.display = 'none';
}

async function ltManageSave(btn, laptopId) {
  const row = btn.closest('tr');
  const isReserve = row.dataset.isReserve === '1';
  const inCabinet = row.dataset.inCabinet === '1';
  const serial = row.querySelector('.lt-manage-edit-serial').value.trim();
  const aliasEl = row.querySelector('.lt-manage-edit-alias');
  const stamnummerEl = row.querySelector('.lt-manage-edit-stamnummer');
  const alias = aliasEl ? aliasEl.value.trim() : null;
  const stamnummer = stamnummerEl ? stamnummerEl.value.trim() : null;
  btn.textContent = '…';
  btn.disabled = true;
  let payload;
  if (isReserve) {
    payload = { serial_number: serial || null, alias: alias || null };
  } else if (inCabinet) {
    payload = { serial_number: serial || null };
  } else {
    payload = { serial_number: serial || null, stamnummer: stamnummer || null };
  }
  const res = await fetch(`/api/laptops/${laptopId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  btn.textContent = 'Opslaan';
  btn.disabled = false;
  if (!res.ok) {
    const data = await res.json();
    alert(data.detail || 'Opslaan mislukt.');
    return;
  }
  window.ltRefreshManage();
}

async function ltManageDelete(btn, laptopId, serial) {
  if (!confirm(`Laptop "${serial}" permanent verwijderen?`)) return;
  btn.disabled = true;
  const res = await fetch(`/api/laptops/${laptopId}`, { method: 'DELETE' });
  if (!res.ok && res.status !== 204) {
    const data = await res.json().catch(() => ({}));
    alert(data.detail || 'Verwijderen mislukt.');
    btn.disabled = false;
    return;
  }
  window.ltRefreshManage();
}

function deleteGalleryPhoto(photoId, serial) {
  if (!confirm('Foto verwijderen?')) return;
  fetch(`/api/photos/${photoId}`, { method: 'DELETE' }).then(res => {
    if (res.ok || res.status === 204) {
      htmx.ajax('GET', `/ui/photos/gallery?serial=${encodeURIComponent(serial)}`, {
        target: '#photo-gallery', swap: 'innerHTML',
      });
    }
  });
}

// ── Lightbox ─────────────────────────────────────────────────
// Listeners are only attached while the lightbox is open, so background
// scrolling/clicking pays no overhead.
var _lb = { scale: 1, panX: 0, panY: 0, dragging: false, didDrag: false, startX: 0, startY: 0, startPanX: 0, startPanY: 0 };

function _lbTransform() {
  document.getElementById('lightbox-img').style.transform =
    'scale(' + _lb.scale + ') translate(' + _lb.panX + 'px, ' + _lb.panY + 'px)';
}

function _lbOnKey(e) {
  if (e.key === 'Escape') closeLightbox(true);
}
function _lbOnWheel(e) {
  e.preventDefault();
  _lb.scale = Math.max(0.5, Math.min(_lb.scale + (e.deltaY < 0 ? 0.2 : -0.2), 8));
  if (_lb.scale <= 1) { _lb.panX = 0; _lb.panY = 0; }
  _lbTransform();
}
function _lbOnMouseDown(e) {
  if (_lb.scale <= 1) return;
  if (!document.querySelector('.lightbox-content').contains(e.target)) return;
  e.preventDefault(); _lb.dragging = true; _lb.didDrag = false;
  _lb.startX = e.clientX; _lb.startY = e.clientY;
  _lb.startPanX = _lb.panX; _lb.startPanY = _lb.panY;
  document.getElementById('lightbox-img').style.cursor = 'grabbing';
}
function _lbOnMouseMove(e) {
  if (!_lb.dragging) return; e.preventDefault(); _lb.didDrag = true;
  _lb.panX = _lb.startPanX + (e.clientX - _lb.startX) / _lb.scale;
  _lb.panY = _lb.startPanY + (e.clientY - _lb.startY) / _lb.scale;
  _lbTransform();
}
function _lbOnMouseUp() {
  if (_lb.dragging) { _lb.dragging = false; document.getElementById('lightbox-img').style.cursor = ''; }
}
function _lbOnTouchStart(e) {
  if (_lb.scale <= 1 || e.touches.length !== 1) return;
  if (!document.querySelector('.lightbox-content').contains(e.target)) return;
  _lb.dragging = true; _lb.startX = e.touches[0].clientX; _lb.startY = e.touches[0].clientY;
  _lb.startPanX = _lb.panX; _lb.startPanY = _lb.panY;
}
function _lbOnTouchMove(e) {
  if (!_lb.dragging || e.touches.length !== 1) return; e.preventDefault();
  _lb.panX = _lb.startPanX + (e.touches[0].clientX - _lb.startX) / _lb.scale;
  _lb.panY = _lb.startPanY + (e.touches[0].clientY - _lb.startY) / _lb.scale;
  _lbTransform();
}
function _lbOnTouchEnd() { _lb.dragging = false; }

function _lbAttachListeners() {
  document.addEventListener('keydown', _lbOnKey);
  document.addEventListener('wheel', _lbOnWheel, { passive: false });
  document.addEventListener('mousedown', _lbOnMouseDown);
  document.addEventListener('mousemove', _lbOnMouseMove);
  document.addEventListener('mouseup', _lbOnMouseUp);
  document.addEventListener('touchstart', _lbOnTouchStart, { passive: true });
  document.addEventListener('touchmove', _lbOnTouchMove, { passive: false });
  document.addEventListener('touchend', _lbOnTouchEnd);
}
function _lbDetachListeners() {
  document.removeEventListener('keydown', _lbOnKey);
  document.removeEventListener('wheel', _lbOnWheel);
  document.removeEventListener('mousedown', _lbOnMouseDown);
  document.removeEventListener('mousemove', _lbOnMouseMove);
  document.removeEventListener('mouseup', _lbOnMouseUp);
  document.removeEventListener('touchstart', _lbOnTouchStart);
  document.removeEventListener('touchmove', _lbOnTouchMove);
  document.removeEventListener('touchend', _lbOnTouchEnd);
}

function openLightbox(url) {
  document.getElementById('lightbox-img').src = url;
  _lb.scale = 1; _lb.panX = 0; _lb.panY = 0; _lb.dragging = false;
  _lbTransform();
  document.getElementById('photo-lightbox').style.display = 'flex';
  document.body.style.overflow = 'hidden';
  _lbAttachListeners();
}
function closeLightbox(force) {
  if (!force && (_lb.dragging || _lb.didDrag)) { _lb.didDrag = false; return; }
  _lb.dragging = false;
  document.getElementById('photo-lightbox').style.display = 'none';
  document.body.style.overflow = '';
  _lbDetachListeners();
}
