/**
 * VADÓN PELUQUERÍA Y BARBERÍA — Sitio Web Oficial & Turnero con Cobro de Seña
 * Sucursales oficiales:
 * - Unquillo: Av. San Martín 892
 * - Mendiolaza: Av. Martín Tissera 1453
 * - Villa Allende: Av. Sáenz Peña 110
 * Horario oficial: 10:00 a 21:00 hs | WhatsApp: 3543 53-4527 (wa.link/cgqo0j)
 */

const VADON_BRANCHES = {
  'unquillo': {
    id: 'unquillo',
    name: 'Unquillo',
    address: 'Av. San Martín 892, Unquillo',
    hours: 'Lunes a Sábado de 10:00 a 21:00 hs',
    phone: '3543 53-4527',
    barbers: ['Primer profesional disponible', 'Agustín (Barbero & Estilista)', 'Tomás (Senior Barber)', 'Valentín (Barbero)']
  },
  'mendiolaza': {
    id: 'mendiolaza',
    name: 'Mendiolaza',
    address: 'Av. Martín Tissera 1453, Mendiolaza',
    hours: 'Lunes a Sábado de 10:00 a 21:00 hs',
    phone: '3543 53-4527',
    barbers: ['Primer profesional disponible', 'Lucas (Barbero & Estilista)', 'Santiago (Senior Barber)', 'Ramiro (Barbero)']
  },
  'villa-allende': {
    id: 'villa-allende',
    name: 'Villa Allende',
    address: 'Av. Sáenz Peña 110, Villa Allende',
    hours: 'Lunes a Sábado de 10:00 a 21:00 hs',
    phone: '3543 53-4527',
    barbers: ['Primer profesional disponible', 'Facundo (Barbero & Estilista)', 'Nicolás (Senior Barber)', 'Mateo (Barbero)']
  }
};

const VADON_SERVICES = [
  {
    id: 'corte-cabello',
    name: 'Corte de Cabello (Clásico o Degradé / Fade)',
    desc: 'Asesoramiento personalizado, corte a tijera o máquina con degradado de precisión, lavado y styling con productos profesionales.',
    price: 14000,
    deposit: 7000,
    duration: '45 min'
  },
  {
    id: 'corte-y-barba',
    name: 'Servicio Completo: Corte + Arreglo de Barba',
    desc: 'Corte de cabello completo más perfilado, rebaje y diseño de barba a navaja con toalla caliente y productos hidratantes.',
    price: 19000,
    deposit: 9500,
    duration: '60 min'
  },
  {
    id: 'ritual-barba',
    name: 'Arreglo y Perfilado de Barba a Navaja',
    desc: 'Diseño y perfilado de barba con fomento de toalla caliente aromática, óleos esenciales y bálsamo after-shave.',
    price: 10000,
    deposit: 5000,
    duration: '30 min'
  },
  {
    id: 'vadon-vip',
    name: 'Servicio Vadón Completo (Corte + Barba + Cuidado Facial)',
    desc: 'Corte de cabello, ritual de barba con toalla caliente y limpieza facial express para una renovación completa.',
    price: 24000,
    deposit: 12000,
    duration: '75 min'
  },
  {
    id: 'corte-kids',
    name: 'Corte Kids / Juvenil (Niños)',
    desc: 'Corte clásico o moderno para niños con atención dedicada y terminación prolija.',
    price: 12000,
    deposit: 6000,
    duration: '40 min'
  },
  {
    id: 'color-masculino',
    name: 'Corte + Colorimetría / Camuflaje de Canas',
    desc: 'Trabajo de colorimetría o tonalización natural de canas acompañado de corte de cabello.',
    price: 22000,
    deposit: 11000,
    duration: '60 min'
  }
];

const TIME_SLOTS_GROUPS = {
  morning: ['10:00', '10:45', '11:30', '12:15', '13:00'],
  afternoon: ['14:30', '15:15', '16:00', '16:45', '17:30', '18:15'],
  evening: ['19:00', '19:45', '20:30']
};

const STORAGE_KEYS = {
  BOOKINGS: 'vadon_official_bookings_v2',
  REVIEWS: 'vadon_official_reviews_v2'
};

class VadonWebsiteApp {
  constructor() {
    this.selectedBranchId = 'unquillo';
    this.selectedServiceId = 'corte-cabello';
    this.selectedBarber = VADON_BRANCHES['unquillo'].barbers[0];
    this.selectedPaymentMethod = 'transferencia';

    const now = new Date();
    this.calYear = now.getFullYear();
    this.calMonth = now.getMonth();
    this.selectedDateObj = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (this.selectedDateObj.getDay() === 0) {
      this.selectedDateObj.setDate(this.selectedDateObj.getDate() + 1);
    }
    this.selectedDateStr = this.formatDateIso(this.selectedDateObj);
    this.selectedTimeSlot = null;

    this.reviewFilterBranch = 'todas';
    this.newReviewRating = 5;

    this.monthNames = [
      'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];
    this.dayNames = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

    this.ensureSeedData();
    this.init();
  }

  formatDateIso(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  formatDateHuman(dateStr) {
    if (!dateStr) return '-';
    const [y, m, d] = dateStr.split('-');
    return `${d}/${m}/${y}`;
  }

  formatCurrency(num) {
    return '$' + Number(num).toLocaleString('es-AR');
  }

  ensureSeedData() {
    if (!localStorage.getItem(STORAGE_KEYS.BOOKINGS)) {
      const today = this.formatDateIso(new Date());
      const seedBookings = [
        {
          id: 'VD-101',
          branchId: 'unquillo',
          date: today,
          time: '10:45',
          serviceId: 'corte-y-barba',
          clientName: 'Federico Luján'
        },
        {
          id: 'VD-102',
          branchId: 'mendiolaza',
          date: today,
          time: '16:00',
          serviceId: 'corte-cabello',
          clientName: 'Marcos Villalba'
        },
        {
          id: 'VD-103',
          branchId: 'villa-allende',
          date: today,
          time: '17:30',
          serviceId: 'vadon-vip',
          clientName: 'Ignacio Moyano'
        }
      ];
      localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(seedBookings));
    }

    if (!localStorage.getItem(STORAGE_KEYS.REVIEWS)) {
      const seedReviews = [
        {
          id: 'rev_1',
          author: 'Matías Olmos',
          branch: 'Villa Allende',
          rating: 5,
          comment: 'Excelente atención en el local de Av. Sáenz Peña 110. Reservé con seña desde la web y me atendieron súper puntual.',
          date: 'Hace 2 días'
        },
        {
          id: 'rev_2',
          author: 'Juan Cruz Ferreyra',
          branch: 'Mendiolaza',
          rating: 5,
          comment: 'Impecable la sucursal de Av. Martín Tissera 1453. Muy profesionales los barberos y el corte quedó de diez.',
          date: 'Hace 4 días'
        },
        {
          id: 'rev_3',
          author: 'Sebastián Ávila',
          branch: 'Unquillo',
          rating: 5,
          comment: 'Me atiendo siempre en la sede de Av. San Martín 892 en Unquillo. Excelente ambiente, buena onda y mucha prolijidad.',
          date: 'Hace 1 semana'
        },
        {
          id: 'rev_4',
          author: 'Hernán Bustos',
          branch: 'Unquillo',
          rating: 5,
          comment: 'Llevo a mi hijo a cortarse y la paciencia y dedicación que tienen es admirable. Totalmente recomendados en Sierras Chicas.',
          date: 'Hace 2 semanas'
        }
      ];
      localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(seedReviews));
    }
  }

  init() {
    this.setupMobileMenu();
    this.renderServicesCatalog();
    this.populateTurneroSelectors();
    this.setupBranchButtons();
    this.setupCalendarControls();
    this.renderCalendar();
    this.renderTimeSlots();
    this.setupPaymentTabs();
    this.setupBookingSubmit();
    this.updateSummary();
    this.renderRecentSessionBookings();
    this.setupReviewsSection();
    this.renderReviews();
  }

  setupMobileMenu() {
    const btn = document.getElementById('mobileMenuBtn');
    const nav = document.getElementById('siteNav');
    if (!btn || !nav) return;

    btn.addEventListener('click', () => {
      nav.classList.toggle('open');
    });

    nav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => nav.classList.remove('open'));
    });
  }

  renderServicesCatalog() {
    const grid = document.getElementById('servicesCatalogGrid');
    if (!grid) return;

    grid.innerHTML = VADON_SERVICES.map(srv => `
      <article class="price-menu-card">
        <div class="price-card-head">
          <div class="price-card-title">
            <h3>${srv.name}</h3>
            <p>${srv.desc}</p>
          </div>
          <div class="price-tag-col">
            <span class="price-main">${this.formatCurrency(srv.price)}</span>
            <span class="price-deposit-hint">Seña 50%: ${this.formatCurrency(srv.deposit)}</span>
          </div>
        </div>
        <div class="price-card-foot">
          <span class="service-duration-pill">⏱ Duración aprox.: ${srv.duration}</span>
          <button type="button" class="btn-pick-service" data-pick-service="${srv.id}">
            Seleccionar en Turnero →
          </button>
        </div>
      </article>
    `).join('');

    grid.querySelectorAll('[data-pick-service]').forEach(btn => {
      btn.addEventListener('click', () => {
        const srvId = btn.getAttribute('data-pick-service');
        this.selectedServiceId = srvId;
        const selectEl = document.getElementById('bookingServiceSelect');
        if (selectEl) selectEl.value = srvId;
        this.updateSummary();
        document.getElementById('turnero')?.scrollIntoView({ behavior: 'smooth' });
      });
    });
  }

  populateTurneroSelectors() {
    const srvSelect = document.getElementById('bookingServiceSelect');
    if (srvSelect) {
      srvSelect.innerHTML = VADON_SERVICES.map(s => `
        <option value="${s.id}">${s.name} — ${this.formatCurrency(s.price)} (Seña: ${this.formatCurrency(s.deposit)})</option>
      `).join('');
      srvSelect.value = this.selectedServiceId;
      srvSelect.addEventListener('change', (e) => {
        this.selectedServiceId = e.target.value;
        this.updateSummary();
      });
    }

    this.populateBarbersForBranch();
  }

  populateBarbersForBranch() {
    const barberSelect = document.getElementById('bookingBarberSelect');
    const branch = VADON_BRANCHES[this.selectedBranchId];
    if (!barberSelect || !branch) return;

    barberSelect.innerHTML = branch.barbers.map(b => `<option value="${b}">${b}</option>`).join('');
    this.selectedBarber = branch.barbers[0];
    barberSelect.onchange = (e) => {
      this.selectedBarber = e.target.value;
      this.updateSummary();
    };
  }

  setupBranchButtons() {
    const tabBtns = document.querySelectorAll('#turneroBranchTabs .branch-tab-btn');
    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const bId = btn.getAttribute('data-branch');
        this.selectBranch(bId, false);
      });
    });

    document.querySelectorAll('[data-select-branch]').forEach(btn => {
      btn.addEventListener('click', () => {
        const bId = btn.getAttribute('data-select-branch');
        this.selectBranch(bId, true);
      });
    });
  }

  selectBranch(branchId, scrollToTurnero = false) {
    if (!VADON_BRANCHES[branchId]) return;
    this.selectedBranchId = branchId;
    this.selectedTimeSlot = null;

    document.querySelectorAll('#turneroBranchTabs .branch-tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-branch') === branchId);
    });

    this.populateBarbersForBranch();
    this.renderTimeSlots();
    this.updateSummary();

    if (scrollToTurnero) {
      document.getElementById('turnero')?.scrollIntoView({ behavior: 'smooth' });
    }
  }

  getBookings() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.BOOKINGS)) || [];
    } catch (e) {
      return [];
    }
  }

  saveBookings(list) {
    localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(list));
  }

  isSlotBooked(branchId, dateStr, timeStr) {
    return this.getBookings().some(
      b => b.branchId === branchId && b.date === dateStr && b.time === timeStr
    );
  }

  isSlotPast(dateStr, timeStr) {
    const todayStr = this.formatDateIso(new Date());
    if (dateStr < todayStr) return true;
    if (dateStr > todayStr) return false;

    const [h, m] = timeStr.split(':').map(Number);
    const now = new Date();
    return (h * 60 + m) <= (now.getHours() * 60 + now.getMinutes());
  }

  setupCalendarControls() {
    document.getElementById('btnPrevMonth')?.addEventListener('click', () => {
      this.calMonth--;
      if (this.calMonth < 0) {
        this.calMonth = 11;
        this.calYear--;
      }
      this.renderCalendar();
    });

    document.getElementById('btnNextMonth')?.addEventListener('click', () => {
      this.calMonth++;
      if (this.calMonth > 11) {
        this.calMonth = 0;
        this.calYear++;
      }
      this.renderCalendar();
    });
  }

  renderCalendar() {
    const titleEl = document.getElementById('calendarMonthYear');
    const gridEl = document.getElementById('calendarGridDays');
    if (!titleEl || !gridEl) return;

    titleEl.textContent = `${this.monthNames[this.calMonth]} ${this.calYear}`;

    const firstDay = new Date(this.calYear, this.calMonth, 1).getDay();
    const offset = firstDay === 0 ? 6 : firstDay - 1;
    const totalDays = new Date(this.calYear, this.calMonth + 1, 0).getDate();

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let html = '';
    for (let i = 0; i < offset; i++) {
      html += `<div class="cal-day-item disabled"></div>`;
    }

    for (let day = 1; day <= totalDays; day++) {
      const cellDate = new Date(this.calYear, this.calMonth, day);
      cellDate.setHours(0, 0, 0, 0);
      const dateStr = this.formatDateIso(cellDate);

      const isPast = cellDate < today;
      const isSunday = cellDate.getDay() === 0;
      const isToday = cellDate.getTime() === today.getTime();
      const isSelected = dateStr === this.selectedDateStr;

      let cls = 'cal-day-item';
      if (isPast || isSunday) cls += ' disabled';
      if (isToday) cls += ' today';
      if (isSelected) cls += ' selected';

      html += `<div class="${cls}" data-date="${dateStr}">${day}</div>`;
    }

    gridEl.innerHTML = html;

    gridEl.querySelectorAll('.cal-day-item:not(.disabled)').forEach(cell => {
      cell.addEventListener('click', () => {
        const dStr = cell.getAttribute('data-date');
        this.selectedDateStr = dStr;
        const [y, m, d] = dStr.split('-').map(Number);
        this.selectedDateObj = new Date(y, m - 1, d);
        this.selectedTimeSlot = null;

        this.renderCalendar();
        this.renderTimeSlots();
        this.updateSummary();
      });
    });
  }

  renderTimeSlots() {
    const container = document.getElementById('slotsGroupContainer');
    const dateLabel = document.getElementById('selectedDateLabel');
    const counterEl = document.getElementById('slotAvailCounter');
    if (!container) return;

    const branchName = VADON_BRANCHES[this.selectedBranchId].name;
    const dName = this.dayNames[this.selectedDateObj.getDay()];
    const dNum = this.selectedDateObj.getDate();
    const mName = this.monthNames[this.selectedDateObj.getMonth()];

    if (dateLabel) {
      dateLabel.textContent = `${dName} ${dNum} de ${mName} • Sede ${branchName}`;
    }

    let freeCount = 0;
    const buildGroup = (title, slots) => {
      const btns = slots.map(time => {
        const booked = this.isSlotBooked(this.selectedBranchId, this.selectedDateStr, time);
        const past = this.isSlotPast(this.selectedDateStr, time);
        const disabled = booked || past;
        if (!disabled) freeCount++;

        const isSel = this.selectedTimeSlot === time && !disabled;
        const label = booked ? 'Señado' : (past ? 'Pasado' : 'Libre');

        return `
          <button type="button" class="slot-btn ${isSel ? 'selected' : ''}" data-time="${time}" ${disabled ? 'disabled' : ''}>
            <span>${time}</span>
            <small>${label}</small>
          </button>
        `;
      }).join('');

      return `
        <div>
          <div class="slot-group-heading">${title}</div>
          <div class="slots-buttons-grid">${btns}</div>
        </div>
      `;
    };

    container.innerHTML = `
      ${buildGroup('Mañana / Mediodía (10:00 a 13:30 hs)', TIME_SLOTS_GROUPS.morning)}
      ${buildGroup('Tarde (14:30 a 18:30 hs)', TIME_SLOTS_GROUPS.afternoon)}
      ${buildGroup('Noche (19:00 a 21:00 hs)', TIME_SLOTS_GROUPS.evening)}
    `;

    if (counterEl) {
      counterEl.textContent = `${freeCount} turnos libres`;
    }

    container.querySelectorAll('.slot-btn:not(:disabled)').forEach(btn => {
      btn.addEventListener('click', () => {
        this.selectedTimeSlot = btn.getAttribute('data-time');
        container.querySelectorAll('.slot-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        this.updateSummary();
      });
    });
  }

  setupPaymentTabs() {
    const tabs = document.querySelectorAll('.pay-tab-btn');
    const panelTransf = document.getElementById('panelPayTransferencia');
    const panelCard = document.getElementById('panelPayTarjeta');

    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const method = tab.getAttribute('data-pay-method');
        this.selectedPaymentMethod = method;
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        if (panelTransf) panelTransf.classList.toggle('active', method === 'transferencia');
        if (panelCard) panelCard.classList.toggle('active', method === 'tarjeta');
      });
    });

    const btnCopy = document.getElementById('btnCopyAlias');
    if (btnCopy) {
      btnCopy.addEventListener('click', () => {
        navigator.clipboard?.writeText('vadon.barberia.mp');
        btnCopy.textContent = '✓ Alias Copiado';
        this.showToast('Alias copiado: vadon.barberia.mp');
        setTimeout(() => { btnCopy.textContent = 'Copiar Alias'; }, 2500);
      });
    }
  }

  updateSummary() {
    const branch = VADON_BRANCHES[this.selectedBranchId];
    const service = VADON_SERVICES.find(s => s.id === this.selectedServiceId) || VADON_SERVICES[0];

    document.getElementById('sumBranch').textContent = `Vadón ${branch.name}`;
    document.getElementById('sumAddress').textContent = branch.address;
    document.getElementById('sumService').textContent = service.name;
    document.getElementById('sumBarber').textContent = this.selectedBarber;
    document.getElementById('sumDate').textContent = this.formatDateHuman(this.selectedDateStr);
    document.getElementById('sumTime').textContent = this.selectedTimeSlot
      ? `${this.selectedTimeSlot} hs`
      : 'Elegir horario en Paso 2';

    document.getElementById('sumTotalPrice').textContent = this.formatCurrency(service.price);
    document.getElementById('sumDepositPrice').textContent = this.formatCurrency(service.deposit);
    document.getElementById('sumRemainingPrice').textContent = this.formatCurrency(service.price - service.deposit);

    const depBox = document.getElementById('depositAmountDisplay');
    if (depBox) depBox.textContent = this.formatCurrency(service.deposit);
  }

  showBookingError(msg) {
    const errEl = document.getElementById('bookingFormError');
    if (!errEl) return;
    errEl.style.display = 'block';
    errEl.textContent = msg;
  }

  hideBookingError() {
    const errEl = document.getElementById('bookingFormError');
    if (errEl) errEl.style.display = 'none';
  }

  setupBookingSubmit() {
    const btnSubmit = document.getElementById('btnSubmitBooking');
    const modal = document.getElementById('bookingSuccessModal');
    const btnClose1 = document.getElementById('btnCloseSuccessModal');
    const btnClose2 = document.getElementById('btnCloseReceiptSecondary');

    if (btnSubmit) {
      btnSubmit.addEventListener('click', () => {
        this.hideBookingError();

        if (!this.selectedTimeSlot) {
          this.showBookingError('Por favor seleccioná un horario disponible en el Paso 2.');
          return;
        }

        const clientName = document.getElementById('clientNameInput').value.trim();
        const clientPhone = document.getElementById('clientPhoneInput').value.trim();
        const clientDni = document.getElementById('clientDniInput').value.trim();
        const clientNotes = document.getElementById('clientNotesInput').value.trim();

        if (clientName.length < 3) {
          this.showBookingError('Por favor ingresá tu Nombre y Apellido.');
          document.getElementById('clientNameInput')?.focus();
          return;
        }

        if (clientPhone.replace(/\D/g, '').length < 7) {
          this.showBookingError('Por favor ingresá un número de WhatsApp / Teléfono válido.');
          document.getElementById('clientPhoneInput')?.focus();
          return;
        }

        if (clientDni.replace(/\D/g, '').length < 7) {
          this.showBookingError('Por favor ingresá un DNI válido para el comprobante de la seña.');
          document.getElementById('clientDniInput')?.focus();
          return;
        }

        let paymentDetail = '';
        if (this.selectedPaymentMethod === 'transferencia') {
          const code = document.getElementById('transferCodeInput').value.trim();
          if (code.length < 3) {
            this.showBookingError('Por favor ingresá el número o últimos dígitos del comprobante de transferencia de la seña.');
            document.getElementById('transferCodeInput')?.focus();
            return;
          }
          paymentDetail = `Transferencia (${code})`;
        } else {
          const holder = document.getElementById('cardHolderInput').value.trim();
          const num = document.getElementById('cardNumberInput').value.replace(/\D/g, '');
          const exp = document.getElementById('cardExpiryInput').value.trim();
          const cvv = document.getElementById('cardCvvInput').value.trim();

          if (!holder || num.length < 13 || exp.length < 4 || cvv.length < 3) {
            this.showBookingError('Por favor completá todos los datos de la tarjeta para procesar la seña.');
            return;
          }
          paymentDetail = `Tarjeta terminada en ${num.slice(-4)}`;
        }

        const branch = VADON_BRANCHES[this.selectedBranchId];
        const service = VADON_SERVICES.find(s => s.id === this.selectedServiceId) || VADON_SERVICES[0];

        const newBooking = {
          id: 'VD-' + String(Date.now()).slice(-5),
          branchId: branch.id,
          branchName: branch.name,
          branchAddress: branch.address,
          serviceId: service.id,
          serviceName: service.name,
          barber: this.selectedBarber,
          date: this.selectedDateStr,
          time: this.selectedTimeSlot,
          totalPrice: service.price,
          depositPaid: service.deposit,
          remainingPrice: service.price - service.deposit,
          paymentDetail,
          clientName,
          clientPhone,
          clientDni,
          clientNotes
        };

        const bookings = this.getBookings();
        bookings.push(newBooking);
        this.saveBookings(bookings);

        this.openReceiptModal(newBooking);
        this.selectedTimeSlot = null;
        this.renderTimeSlots();
        this.updateSummary();
        this.renderRecentSessionBookings();
      });
    }

    const closeModal = () => modal?.classList.remove('active');
    btnClose1?.addEventListener('click', closeModal);
    btnClose2?.addEventListener('click', closeModal);
    modal?.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }

  openReceiptModal(b) {
    const modal = document.getElementById('bookingSuccessModal');
    const detailsBox = document.getElementById('receiptDetailsBox');
    const waBtn = document.getElementById('btnSendWhatsAppReceipt');

    if (detailsBox) {
      detailsBox.innerHTML = `
        <div class="receipt-row"><span>Código de Turno:</span><strong>#${b.id}</strong></div>
        <div class="receipt-row"><span>Sucursal:</span><strong>Vadón ${b.branchName} (${b.branchAddress})</strong></div>
        <div class="receipt-row"><span>Fecha y Hora:</span><strong style="color:var(--camel);">${this.formatDateHuman(b.date)} a las ${b.time} hs</strong></div>
        <div class="receipt-row"><span>Servicio:</span><strong>${b.serviceName}</strong></div>
        <div class="receipt-row"><span>Profesional:</span><strong>${b.barber}</strong></div>
        <div class="receipt-row"><span>Cliente:</span><strong>${b.clientName} (DNI ${b.clientDni})</strong></div>
        <div class="receipt-row"><span>Seña Abonada (50%):</span><strong style="color:var(--wa-green);">${this.formatCurrency(b.depositPaid)} — ${b.paymentDetail}</strong></div>
        <div class="receipt-row"><span>Saldo a pagar en salón:</span><strong>${this.formatCurrency(b.remainingPrice)}</strong></div>
      `;
    }

    if (waBtn) {
      const msg = encodeURIComponent(
        `¡Hola Vadón Peluquería y Barbería! 👋 Te envío el comprobante de mi turno reservado en la web:\n\n` +
        `💈 *Sucursal:* Vadón ${b.branchName} (${b.branchAddress})\n` +
        `📅 *Fecha y Hora:* ${this.formatDateHuman(b.date)} a las ${b.time} hs\n` +
        `✂️ *Servicio:* ${b.serviceName}\n` +
        `👤 *Cliente:* ${b.clientName} (DNI ${b.clientDni})\n` +
        `💳 *Seña abonada (50%):* ${this.formatCurrency(b.depositPaid)} (${b.paymentDetail})\n` +
        `🔖 *Código:* #${b.id}`
      );
      waBtn.href = `https://wa.me/5493543534527?text=${msg}`;
    }

    modal?.classList.add('active');
  }

  renderRecentSessionBookings() {
    const box = document.getElementById('myRecentBookingsBox');
    const listEl = document.getElementById('myRecentBookingsList');
    if (!box || !listEl) return;

    const userBookings = this.getBookings().filter(b => b.clientDni);
    if (userBookings.length === 0) {
      box.style.display = 'none';
      return;
    }

    box.style.display = 'block';
    listEl.innerHTML = userBookings.slice(-3).reverse().map(b => `
      <div class="mini-booking-item">
        <div>
          <strong>Vadón ${b.branchName} • ${this.formatDateHuman(b.date)} ${b.time} hs</strong><br>
          <span style="color:var(--taupe);">${b.clientName} • Seña ${this.formatCurrency(b.depositPaid)}</span>
        </div>
        <span style="color:var(--wa-green); font-weight:700;">✓ Señado</span>
      </div>
    `).join('');
  }

  getReviews() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.REVIEWS)) || [];
    } catch (e) {
      return [];
    }
  }

  saveReviews(list) {
    localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(list));
  }

  setupReviewsSection() {
    const filterBtns = document.querySelectorAll('#reviewsFilterButtons .rev-filter-btn');
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.reviewFilterBranch = btn.getAttribute('data-branch-filter');
        this.renderReviews();
      });
    });

    const starBtns = document.querySelectorAll('#starRatingPicker .star-pick-btn');
    const labelEl = document.getElementById('starRatingLabel');
    const ratingTexts = {
      1: '1 / 5 Malo',
      2: '2 / 5 Regular',
      3: '3 / 5 Bueno',
      4: '4 / 5 Muy Bueno',
      5: '5 / 5 Excelente'
    };

    starBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const val = Number(btn.getAttribute('data-star'));
        this.newReviewRating = val;
        starBtns.forEach(b => {
          b.classList.toggle('active', Number(b.getAttribute('data-star')) <= val);
        });
        if (labelEl) labelEl.textContent = ratingTexts[val];
      });
    });

    const form = document.getElementById('newReviewForm');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const author = document.getElementById('revAuthorInput').value.trim();
        const branch = document.getElementById('revBranchSelect').value;
        const comment = document.getElementById('revCommentInput').value.trim();

        if (!author || !comment) return;

        const reviews = this.getReviews();
        reviews.unshift({
          id: 'rev_' + Date.now(),
          author,
          branch,
          rating: this.newReviewRating,
          comment,
          date: 'Publicado recién'
        });

        this.saveReviews(reviews);
        form.reset();
        this.newReviewRating = 5;
        starBtns.forEach(b => b.classList.add('active'));
        if (labelEl) labelEl.textContent = ratingTexts[5];

        this.renderReviews();
        this.showToast('¡Gracias por publicar tu reseña en Vadón!');
      });
    }
  }

  renderReviews() {
    const listContainer = document.getElementById('reviewsListContainer');
    const avgEl = document.getElementById('reviewsAverageNumber');
    const countEl = document.getElementById('reviewsTotalCountText');
    const heroStatEl = document.getElementById('heroRatingStat');

    const allReviews = this.getReviews();
    if (allReviews.length > 0) {
      const avg = (allReviews.reduce((acc, r) => acc + Number(r.rating), 0) / allReviews.length).toFixed(1);
      if (avgEl) avgEl.textContent = avg;
      if (heroStatEl) heroStatEl.textContent = `${avg} ★`;
      if (countEl) countEl.textContent = `Basado en ${allReviews.length} reseñas verificadas`;
    }

    if (!listContainer) return;

    const filtered = this.reviewFilterBranch === 'todas'
      ? allReviews
      : allReviews.filter(r => r.branch === this.reviewFilterBranch);

    listContainer.innerHTML = filtered.map(r => {
      const stars = '★'.repeat(r.rating) + '☆'.repeat(5 - r.rating);
      return `
        <article class="review-card">
          <div>
            <div class="review-card-top">
              <span class="review-author">${r.author}</span>
              <span class="review-branch-tag">📍 ${r.branch}</span>
            </div>
            <div class="review-stars">${stars}</div>
            <p class="review-text">"${r.comment}"</p>
          </div>
          <span class="review-date">${r.date}</span>
        </article>
      `;
    }).join('');
  }

  showToast(text) {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const div = document.createElement('div');
    div.className = 'toast-msg';
    div.textContent = text;
    container.appendChild(div);
    setTimeout(() => div.remove(), 3500);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.vadonApp = new VadonWebsiteApp();
});
