// Checks the booking form, then opens WhatsApp with the details filled in.
// The customer presses Send in WhatsApp. Nothing is stored on a server yet.
(function () {
  const t = (k) => window.MotaI18n.t(k);
  const form = document.getElementById("booking-form");
  const done = document.getElementById("booking-done");
  const link = document.getElementById("wa-link");

  const now = new Date();
  const today = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  form.elements.date.min = today;

  function openMap(fieldName) {
    const value = form.elements[fieldName].value.trim();
    const query = value || (fieldName === "from" ? "Kamareddy, Telangana" : "Telangana");
    window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`, "_blank", "noopener");
  }

  document.getElementById("choose-from")?.addEventListener("click", () => openMap("from"));
  document.getElementById("choose-to")?.addEventListener("click", () => openMap("to"));

  document.getElementById("use-location")?.addEventListener("click", () => {
    if (!navigator.geolocation) {
      window.alert("Location is not supported on this device.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        form.elements.from.value = `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
        form.elements.from.dispatchEvent(new Event("input", { bubbles: true }));
      },
      () => window.alert("Please allow location access and try again."),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  });

  const rules = {
    from: (v) => v ? "" : "errRequired",
    to: (v) => v ? "" : "errRequired",
    date: (v) => !v ? "errRequired" : v < today ? "errDate" : "",
    goods: (v) => v ? "" : "errRequired",
    weight: (v) => Number(v) > 0 ? "" : "errWeight",
    name: (v) => v ? "" : "errRequired",
    phone: (v) => /^(\+?91)?[6-9]\d{9}$/.test(v.replace(/[\s-]/g, "")) ? "" : "errPhone",
  };
  const errors = {};

  function show(name) {
    const field = form.elements[name];
    document.getElementById("err-" + name).textContent = errors[name] ? t(errors[name]) : "";
    field.setAttribute("aria-invalid", String(Boolean(errors[name])));
  }

  form.addEventListener("input", (e) => {
    done.hidden = true; // details changed, so the old message is out of date
    const n = e.target.name;
    if (errors[n]) { errors[n] = rules[n](e.target.value.trim()); show(n); }
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const v = {};
    let firstBad = null;
    Object.keys(rules).forEach((n) => {
      v[n] = form.elements[n].value.trim();
      errors[n] = rules[n](v[n]);
      show(n);
      if (errors[n] && !firstBad) firstBad = form.elements[n];
    });
    if (firstBad) { done.hidden = true; firstBad.focus(); return; }

    const unit = form.elements.unit.value === "kg" ? t("kg") : t("tonnes");
    const notes = form.elements.notes.value.trim();
    const lines = [
      t("msgTitle"),
      `${t("fName")}: ${v.name}`,
      `${t("fPhone")}: ${v.phone}`,
      `${t("fFrom")}: ${v.from}`,
      `Pickup map: https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(v.from)}`,
      `${t("fTo")}: ${v.to}`,
      `Destination map: https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(v.to)}`,
      `${t("fDate")}: ${v.date.split("-").reverse().join("-")}`,
      `${t("fGoods")}: ${v.goods}`,
      `${t("fWeight")}: ${v.weight} ${unit}`,
    ];
    if (notes) lines.push(`${t("fNotes")}: ${notes}`);
    link.href = `https://wa.me/${window.MOTA_CONFIG.whatsapp}?text=${encodeURIComponent(lines.join("\n"))}`;
    done.hidden = false;
    window.open(link.href, "_blank", "noopener");
    done.scrollIntoView({ block: "nearest" });
  });

  document.addEventListener("languagechange:mota", () => {
    Object.keys(errors).forEach(show);
    done.hidden = true;
  });
})();
