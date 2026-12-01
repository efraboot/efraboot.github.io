(() => {
  'use strict';

  const root = document.getElementById('booking-root');
  if (!root) return;

  const locale = 'es-EC';
  const baseZone = 'America/Guayaquil';
  const contactEmail = window.MAREA_CONFIG?.booking?.contactEmail || 'contacto@alejandrobonifaz.com';
  const apiBase = window.MAREA_CONFIG?.booking?.apiBase;
  const services = {
    revision: { name: 'Revisión y consulta', price: 'USD 60', copy: 'Revisamos tu trabajo y resolvemos tus dudas.' },
    clase: { name: 'Clase personalizada', price: 'USD 90', copy: 'Preparo una clase sobre el tema que quieres dominar.' }
  };
  const zones = new Map([
    [baseZone, 'Quito / Guayaquil'], ['America/Bogota', 'Bogotá'], ['America/Lima', 'Lima'],
    ['America/Mexico_City', 'Ciudad de México'], ['America/New_York', 'Nueva York'],
    ['America/Los_Angeles', 'Los Ángeles'], ['America/Argentina/Buenos_Aires', 'Buenos Aires'],
    ['America/Santiago', 'Santiago'], ['Europe/Madrid', 'Madrid'], ['UTC', 'UTC']
  ]);
  const browserZone = Intl.DateTimeFormat().resolvedOptions().timeZone || baseZone;
  if (!zones.has(browserZone)) zones.set(browserZone, browserZone.replaceAll('_', ' '));

  const dateFormatters = new Map();
  const state = {
    service: 'revision', zone: browserZone, step: 'date', date: '', month: '', slot: null,
    loading: true, published: false, loadError: false, slots: [], receipt: null,
    busy: false, notice: '', request: null, draft: { name: '', email: '', whatsapp: '', context: '' }
  };
  let availabilityRequest;

  function fetchBooking(path, options) {
    if (!apiBase) return fetch(path, options);
    return fetch(new URL(path, apiBase), { ...options, credentials: 'omit' });
  }

  function dateKey(date, zone = state.zone) {
    if (!dateFormatters.has(zone)) {
      dateFormatters.set(zone, new Intl.DateTimeFormat('en-CA', {
        timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit'
      }));
    }
    const parts = dateFormatters.get(zone).formatToParts(date);
    const read = (name) => parts.find((part) => part.type === name).value;
    return `${read('year')}-${read('month')}-${read('day')}`;
  }

  function format(date, options, timeZone = state.zone) {
    return new Intl.DateTimeFormat(locale, { ...options, timeZone }).format(date);
  }

  const dateForKey = (value) => new Date(`${value}T12:00:00Z`);
  const capitalize = (value) => value.charAt(0).toLocaleUpperCase(locale) + value.slice(1);

  function formatDate(date, year = false) {
    return capitalize(format(dateForKey(date), { weekday: 'long', day: 'numeric', month: 'long', ...(year && { year: 'numeric' }) }, 'UTC'));
  }

  function formatTime(time) {
    return format(time, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  }

  function formatSlot(slot) {
    const day = formatDate(dateKey(slot.start), true);
    const zone = new Intl.DateTimeFormat(locale, { timeZone: state.zone, timeZoneName: 'shortOffset' })
      .formatToParts(slot.start).find((part) => part.type === 'timeZoneName')?.value;
    return `${day} · ${formatTime(slot.start)}–${formatTime(slot.end)}${zone ? ` (${zone})` : ''}`;
  }

  function changeMonth(month, increment) {
    const date = dateForKey(`${month}-01`);
    date.setUTCMonth(date.getUTCMonth() + increment);
    return dateKey(date, 'UTC').slice(0, 7);
  }

  function groupSlots() {
    const groups = new Map();
    for (const slot of state.slots) {
      const day = dateKey(slot.start);
      if (!groups.has(day)) groups.set(day, []);
      groups.get(day).push(slot);
    }
    return groups;
  }

  function selectInitialDate() {
    const firstDate = groupSlots().keys().next().value;
    state.date = firstDate || '';
    state.month = (firstDate || dateKey(new Date())).slice(0, 7);
    state.slot = null;
  }

  function renderServices() {
    return `<aside class="rh-booking-services" aria-labelledby="booking-service-title">
      <h3 id="booking-service-title">Modalidades de asesoría</h3>
      <p class="rh-booking-meta">60 minutos <span aria-hidden="true"></span> Google Meet</p>
      <div class="rh-booking-options">
        ${Object.entries(services).map(([id, service]) => `<button type="button" class="rh-booking-service" data-booking-service="${id}" aria-pressed="${state.service === id}" ${state.busy ? 'disabled' : ''}>
          <span class="rh-booking-service-main"><strong>${service.name}</strong><span>${service.copy}</span></span>
          <span class="rh-booking-price">${service.price}</span>
        </button>`).join('')}
      </div>
    </aside>`;
  }

  function renderCalendar(groups) {
    const month = state.month;
    const start = dateForKey(`${month}-01`);
    const last = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 0)).getUTCDate();
    const offset = (start.getUTCDay() + 6) % 7;
    const presentMonth = dateKey(new Date()).slice(0, 7);
    const furthestMonth = Array.from(groups.keys()).at(-1)?.slice(0, 7) || presentMonth;
    const days = Array.from({ length: last }, (_, index) => {
      const number = index + 1;
      const day = `${month}-${String(number).padStart(2, '0')}`;
      if (!groups.has(day)) return `<span class="rh-booking-date-disabled" aria-hidden="true">${number}</span>`;
      return `<button type="button" class="rh-booking-date" data-booking-date="${day}" aria-label="${formatDate(day, true)}" aria-pressed="${state.date === day}">${number}</button>`;
    });

    return `<div class="rh-booking-calendar">
      <div class="rh-booking-month">
        <strong>${capitalize(format(start, { month: 'long', year: 'numeric' }, 'UTC'))}</strong>
        <div class="rh-booking-month-nav">
          <button type="button" data-booking-month="prev" aria-label="Anterior, ver el mes anterior" ${month <= presentMonth || state.loading ? 'disabled' : ''}>Anterior</button>
          <button type="button" data-booking-month="next" aria-label="Siguiente, ver el mes siguiente" ${month >= furthestMonth || state.loading ? 'disabled' : ''}>Siguiente</button>
        </div>
      </div>
      <div class="rh-booking-calendar-grid" aria-label="Fechas disponibles">
        ${['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do'].map((name) => `<span class="rh-booking-weekday" aria-hidden="true">${name}</span>`).join('')}
        ${'<span aria-hidden="true"></span>'.repeat(offset)}${days.join('')}
      </div>
    </div>`;
  }

  function renderSchedule() {
    const groups = groupSlots();
    const times = groups.get(state.date) || [];
    let emptyCopy = 'Elige un día disponible para ver sus horarios.';
    if (state.loading) emptyCopy = 'Consultando la agenda…';
    else if (state.loadError) emptyCopy = 'La agenda no está disponible en este momento.';
    else if (!state.published) emptyCopy = 'Aún no hay horarios publicados para esta modalidad.';
    else if (!groups.size) emptyCopy = 'Por el momento no hay horarios disponibles para esta modalidad.';

    return `<div class="rh-booking-head"><h3 tabindex="-1" data-booking-heading>Elige fecha y hora.</h3></div>
      <p class="rh-booking-notice" data-booking-notice role="status"${state.notice ? '' : ' hidden'}></p>
      <div class="rh-booking-schedule">
        ${renderCalendar(groups)}
        <div class="rh-booking-times">
          ${state.date ? `<strong>${formatDate(state.date)}</strong>` : ''}
          ${times.length ? `<div class="rh-booking-slots" aria-label="Horarios disponibles">${times.map((slot) => `<button type="button" class="rh-booking-slot" data-booking-slot="${slot.start}" aria-pressed="${slot.start === state.slot?.start}">${formatTime(slot.start)}</button>`).join('')}</div>` : `<p role="status">${emptyCopy}</p>`}
          ${state.loadError ? '<button type="button" class="rh-booking-secondary" data-booking-action="retry">Intentar de nuevo</button>' : ''}
        </div>
      </div>
      <div class="rh-booking-actions rh-booking-schedule-actions">
        <label for="booking-zone" class="rh-booking-zone">Tu zona horaria
          <select id="booking-zone" name="zone">${Array.from(zones, ([zone, label]) => `<option value="${zone}"${state.zone === zone ? ' selected' : ''}>${label}</option>`).join('')}</select>
        </label>
        <button class="rh-booking-primary" type="button" data-booking-action="continue" ${state.slot ? '' : 'disabled'}>Continuar</button>
      </div>`;
  }

  function renderSummary(slot) {
    const service = services[state.service];
    return `<p class="rh-booking-summary"><strong>${service.name} · ${service.price}</strong><span>${formatSlot(slot)}</span><span>60 minutos · Google Meet</span></p>`;
  }

  function renderForm() {
    return `<div class="rh-booking-head"><h3 tabindex="-1" data-booking-heading>Tus datos para la asesoría.</h3></div>
      ${renderSummary(state.slot)}
      <form id="booking-request-form" class="rh-booking-form">
        <div class="rh-booking-form-row">
          <label>Nombre completo <input name="name" autocomplete="name" minlength="2" maxlength="100" required></label>
          <label>Correo electrónico <input name="email" type="email" autocomplete="email" maxlength="160" required></label>
        </div>
        <label>Número de WhatsApp <span class="rh-booking-muted">(opcional)</span><input name="whatsapp" type="tel" autocomplete="tel" maxlength="32"></label>
        <label>¿Qué quieres revisar o aprender? <span class="rh-booking-muted">(opcional)</span><textarea name="context" rows="3" maxlength="1000"></textarea></label>
        <p class="rh-booking-form-message" data-booking-form-error role="alert" hidden></p>
        <div class="rh-booking-actions">
          <button type="button" class="rh-booking-secondary" data-booking-action="back">Editar horario</button>
          <button type="submit" class="rh-booking-primary">Enviar solicitud</button>
        </div>
      </form>`;
  }

  function renderReceipt() {
    const confirmed = state.receipt.status === 'confirmed';
    return `<div class="rh-booking-head"><h3 tabindex="-1" data-booking-heading>${confirmed ? 'Asesoría confirmada.' : 'Solicitud registrada.'}</h3></div>
      ${renderSummary(state.receipt)}
      ${confirmed ? '' : '<p class="rh-booking-muted">La asesoría queda pendiente de confirmación. Puedes avisarle a Alejandro con un correo que ya incluye el resumen.</p>'}
      <p class="rh-booking-reference">Referencia <strong data-booking-request-id></strong></p>
      <div class="rh-booking-actions"><button type="button" class="rh-booking-secondary" data-booking-action="reset">Volver a la agenda</button>
        <a class="rh-booking-primary" data-booking-contact>Escribir sobre mi solicitud</a></div>`;
  }

  function renderReceiptDetails() {
    const { id, contact } = state.receipt;
    const service = services[state.service];
    const subject = `Solicitud de asesoría ${id}`;
    const lines = [
      'Hola Alejandro,', '', `Te escribo sobre mi solicitud de ${service.name}.`,
      `Horario: ${formatSlot(state.receipt)}`, `Referencia: ${id}`, '',
      `Nombre: ${contact.name}`, `Correo: ${contact.email}`,
    ];
    if (contact.whatsapp) lines.push(`WhatsApp: ${contact.whatsapp}`);
    if (contact.context) lines.push(`Tema: ${contact.context}`);
    root.querySelector('[data-booking-request-id]').textContent = id;
    root.querySelector('[data-booking-contact]').href = `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
  }

  function render(focusSelector) {
    root.innerHTML = `<section class="rh-booking" aria-label="Agenda de asesorías de RecapHouse">
      ${renderServices()}
      <div class="rh-booking-main">${state.step === 'form' ? renderForm() : state.step === 'receipt' ? renderReceipt() : renderSchedule()}</div>
    </section>`;

    const form = root.querySelector('#booking-request-form');
    if (form) {
      for (const [key, value] of Object.entries(state.draft)) form.elements[key].value = value;
    }
    if (state.receipt && state.step === 'receipt') renderReceiptDetails();
    const notice = root.querySelector('[data-booking-notice]');
    if (notice) notice.textContent = state.notice;
    if (focusSelector) {
      const target = root.querySelector(focusSelector);
      const heading = root.querySelector('[data-booking-heading]');
      (target && !target.disabled ? target : heading)?.focus({ preventScroll: focusSelector !== '[data-booking-heading]' });
    }
  }

  function restoreActiveFocus(callback) {
    const active = document.activeElement;
    const key = active?.dataset.bookingService;
    let focus = '';
    if (key) focus = `[data-booking-service="${key}"]`;
    else if (active?.id === 'booking-zone') focus = '#booking-zone';
    else if (active?.hasAttribute('data-booking-heading')) focus = '[data-booking-heading]';
    callback(focus);
  }

  async function loadAvailability() {
    availabilityRequest?.abort();
    const request = new AbortController();
    availabilityRequest = request;
    const requestedService = state.service;
    state.loading = true;
    state.loadError = false;
    state.slots = [];
    state.slot = null;
    state.date = '';
    restoreActiveFocus(render);

    try {
      const response = await fetchBooking(`/api/booking/availability?service=${requestedService}`, { signal: request.signal, cache: 'no-store' });
      if (!response.ok) throw new Error('Availability request failed');
      const data = await response.json();
      if (!Array.isArray(data.slots)) throw new Error('Invalid availability');
      if (request.signal.aborted) return;
      state.published = data.published === true;
      const seen = new Set();
      state.slots = state.published ? data.slots.flatMap((slot) => {
        if (!slot) return [];
        const start = Date.parse(slot.start);
        const end = Date.parse(slot.end);
        if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start || start <= Date.now() || seen.has(start)) return [];
        seen.add(start);
        return [{ start, end }];
      }).sort((left, right) => left.start - right.start) : [];
    } catch {
      if (request.signal.aborted) return;
      state.loadError = true;
    }

    state.loading = false;
    selectInitialDate();
    restoreActiveFocus(render);
  }

  function selectService(service) {
    if (state.busy || !Object.hasOwn(services, service) || (service === state.service && state.step === 'date')) return;
    state.service = service;
    state.step = 'date';
    state.notice = '';
    state.receipt = null;
    state.request = null;
    void loadAvailability();
  }

  function navigateMonth(direction) {
    state.month = changeMonth(state.month, direction === 'next' ? 1 : -1);
    state.date = Array.from(groupSlots().keys()).find((date) => date.startsWith(state.month)) || '';
    state.slot = null;
    render(`[data-booking-month="${direction}"]`);
  }

  function setZone(zone) {
    if (!zones.has(zone)) return;
    state.zone = zone;
    if (state.slot) {
      state.date = dateKey(state.slot.start);
      state.month = state.date.slice(0, 7);
    } else if (!groupSlots().has(state.date)) {
      selectInitialDate();
    }
    render('#booking-zone');
  }

  function createRequestId() {
    if (crypto.randomUUID) return crypto.randomUUID();
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 15) | 64;
    bytes[8] = (bytes[8] & 63) | 128;
    const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
    return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-');
  }

  function setSubmitting(form, busy) {
    state.busy = busy;
    if (busy) form.setAttribute('aria-busy', 'true');
    else form.removeAttribute('aria-busy');
    for (const control of root.querySelectorAll('button, input, textarea')) control.disabled = busy;
    form.querySelector('button[type="submit"]').textContent = busy ? 'Enviando…' : 'Enviar solicitud';
  }

  function showFormError(form, message) {
    const error = form.querySelector('[data-booking-form-error]');
    error.textContent = message;
    error.hidden = false;
  }

  async function submitRequest(form) {
    if (state.busy || !state.slot) return;
    const fields = new FormData(form);
    for (const name of Object.keys(state.draft)) state.draft[name] = String(fields.get(name) || '').trim();
    const { name, whatsapp } = state.draft;
    const phoneDigits = whatsapp.replace(/\D/g, '');
    form.elements.name.setCustomValidity(name.length >= 2 ? '' : 'Escribe tu nombre completo.');
    const validPhone = !whatsapp || (/^[+\d() .-]+$/.test(whatsapp) && phoneDigits.length >= 7 && phoneDigits.length <= 15);
    form.elements.whatsapp.setCustomValidity(validPhone ? '' : 'Escribe un número de WhatsApp válido, con código de país si corresponde.');
    if (!form.reportValidity()) return;

    const payload = { service: state.service, start: new Date(state.slot.start).toISOString(), ...state.draft };
    const signature = JSON.stringify(payload);
    if (state.request?.signature !== signature) state.request = { signature, id: createRequestId() };
    const submitButton = form.querySelector('button[type="submit"]');
    const keepFocus = document.activeElement === submitButton;
    form.querySelector('[data-booking-form-error]').hidden = true;
    setSubmitting(form, true);

    try {
      const response = await fetchBooking('/api/booking/requests', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, requestId: state.request.id })
      });
      const result = await response.json().catch(() => ({}));
      if (response.status === 409) {
        state.step = 'date';
        state.notice = 'Ese horario ya no está disponible. Elige otro para continuar.';
        state.request = null;
        void loadAvailability();
        root.querySelector('[data-booking-heading]')?.focus();
        return;
      }

      if (!response.ok || !['pending', 'confirmed'].includes(result.status) || typeof result.id !== 'string' || !result.id) {
        const error = response.status >= 400 && response.status < 500 && typeof result.error === 'string' ? result.error : '';
        showFormError(form, error || 'No pudimos verificar la solicitud. Intenta enviarla de nuevo.');
        return;
      }

      state.receipt = { ...state.slot, id: result.id, status: result.status, contact: state.draft };
      state.step = 'receipt';
      state.request = null;
      state.draft = { name: '', email: '', whatsapp: '', context: '' };
      state.busy = false;
      render('[data-booking-heading]');
    } catch {
      showFormError(form, 'No pudimos verificar la solicitud. Intenta enviarla de nuevo.');
    } finally {
      if (form.isConnected) {
        setSubmitting(form, false);
        if (keepFocus) submitButton.focus({ preventScroll: true });
      } else {
        state.busy = false;
        for (const control of root.querySelectorAll('[data-booking-service]')) control.disabled = false;
      }
    }
  }

  root.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button || button.disabled || state.busy) return;
    const { bookingService: service, bookingDate: date, bookingSlot: slot, bookingMonth: month, bookingAction: action } = button.dataset;
    if (service) selectService(service);
    else if (date) {
      state.date = date;
      state.slot = null;
      render(`[data-booking-date="${date}"]`);
    } else if (slot) {
      state.slot = state.slots.find((item) => item.start === Number(slot));
      render(`[data-booking-slot="${slot}"]`);
    } else if (month) navigateMonth(month);
    else if (action === 'retry') void loadAvailability();
    else if (action === 'continue' && state.slot) {
      state.step = 'form';
      state.notice = '';
      render('[data-booking-heading]');
    } else if (action === 'back') {
      state.step = 'date';
      render('[data-booking-action="continue"]');
    } else if (action === 'reset') selectService(state.service);
  });

  root.addEventListener('change', (event) => {
    if (event.target.id === 'booking-zone') setZone(event.target.value);
  });

  root.addEventListener('input', (event) => {
    const field = event.target;
    if (field.form?.id !== 'booking-request-form' || !Object.hasOwn(state.draft, field.name)) return;
    state.draft[field.name] = field.value;
    field.setCustomValidity('');
  });

  root.addEventListener('submit', (event) => {
    if (event.target.id !== 'booking-request-form') return;
    event.preventDefault();
    void submitRequest(event.target);
  });

  window.MareaBooking = {
    open(service) {
      if (Object.hasOwn(services, service)) selectService(service);
      else if (service === 'auditoria') selectService('revision');
    }
  };

  selectInitialDate();
  void loadAvailability();
})();
