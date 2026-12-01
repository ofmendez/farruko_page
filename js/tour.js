document.addEventListener("DOMContentLoaded", () => {


  const upcomingTab = document.getElementById("tab-upcoming");
  const pastTab = document.getElementById("tab-past");
  const list = document.getElementById("tour-events");
  const months = ["ENE", "FEB", "MAR", "ABR", "MAY", "JUN", "JUL", "AGO", "SEP", "OCT", "NOV", "DIC"];
  let selectedTab = "upcoming";

  function parseDate(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
    return date;
  }
  function todayLocal() { const now = new Date(); return new Date(now.getFullYear(), now.getMonth(), now.getDate()); }
  function el(tag, className, content) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content != null) node.textContent = content;
    return node;
  }
  const arrowSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  function makeRow(event, date, isPast) {
    const row = el("article", "tour-event" + (isPast ? " is-past" : ""));
    const dateBox = el("div", "tour-date");
    dateBox.append(el("span", "tour-day", String(date.getDate()).padStart(2, "0")), el("span", "tour-month", months[date.getMonth()]));
    const details = el("div", "tour-details");
    details.append(el("span", "tour-city", event.city || "POR CONFIRMAR"), el("span", "tour-venue", event.venue || "Lugar por confirmar"));
    row.append(dateBox, details);
    const status = String(event.status || "coming-soon").toLowerCase();
    const canBuy = !isPast && (status === "tickets" || status === "new") && /^https?:\/\//i.test(event.url || "");
    const action = el(canBuy ? "a" : "div", "tour-action");
    if (canBuy) { action.href = event.url; action.target = "_blank"; action.rel = "noopener noreferrer"; action.setAttribute("aria-label", `Comprar tickets: ${event.city}, ${event.date}`); }
    if (canBuy) { const icon = el("span", "tour-action-icon"); icon.innerHTML = arrowSvg; action.append(icon); }
    const statusText = isPast ? "FINALIZADO" : status === "sold-out" ? "SOLD OUT" : status === "coming-soon" ? "COMING SOON" : status === "new" ? (canBuy ? "TICKETS" : "NEW DATE") : (canBuy ? "TICKETS" : "COMING SOON");
    action.append(el("span", "tour-status" + ((isPast || status === "sold-out" || statusText === "COMING SOON") ? " is-muted" : "") + (status === "sold-out" && !isPast ? " is-sold-out" : ""), statusText));
    row.append(action);
    if (!isPast && status === "new") row.append(el("span", "tour-new", "NEW DATE"));
    return row;
  }
  function render() {
    const today = todayLocal();
    const records = (Array.isArray(window.FARRUKO_TOUR_DATES) ? window.FARRUKO_TOUR_DATES : [])
      .map(event => ({ event, date: parseDate(event.date) }))
      .filter(item => item.date !== null);
    const upcoming = records.filter(item => item.date >= today).sort((a, b) => a.date - b.date);
    const past = records.filter(item => item.date < today).sort((a, b) => b.date - a.date);
    const selected = selectedTab === "upcoming" ? upcoming : past;
    list.replaceChildren();
    if (!selected.length) list.append(el("p", "tour-empty", selectedTab === "upcoming" ? "NO HAY PRÓXIMAS FECHAS ANUNCIADAS." : "NO HAY FECHAS PASADAS PARA MOSTRAR."));
    else selected.forEach(item => list.append(makeRow(item.event, item.date, selectedTab === "past")));
    upcomingTab.classList.toggle("is-active", selectedTab === "upcoming");
    pastTab.classList.toggle("is-active", selectedTab === "past");
    upcomingTab.setAttribute("aria-selected", String(selectedTab === "upcoming"));
    pastTab.setAttribute("aria-selected", String(selectedTab === "past"));
    list.setAttribute("aria-labelledby", selectedTab === "upcoming" ? "tab-upcoming" : "tab-past");
  }
  function switchTab(next) {
    selectedTab = next;
    render();
    const scroller = document.querySelector(".tour-content");
    if (window.innerWidth > 767) scroller.scrollTo({ top: 0, behavior: "smooth" });
  }
  upcomingTab.addEventListener("click", () => switchTab("upcoming"));
  pastTab.addEventListener("click", () => switchTab("past"));
  render();
  // Recalcular al regresar a la pestaña, por si cambió el día.
  document.addEventListener("visibilitychange", () => { if (!document.hidden) render(); });
});
