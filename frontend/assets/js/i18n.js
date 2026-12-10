// All website text in both languages. Every key must exist in "en" and "te".
// In HTML: data-i18n="key" sets text, data-i18n-label="key" sets aria-label.
(function () {
  const STRINGS = {
    en: {
      brand: "Mota Traders",
      photoSoon: "Photo coming soon",
      catAll: "All", catCattle: "Cattle feed", catFish: "Fish feed", catHens: "Hen feed",
      productsTitle: "Feed products", productsText: "Prices change often. Call or message us for today’s price.",
      searchLabel: "Search products", searchHint: "Search by product name", noResults: "No products match. Try another name or choose All.",
      weight: "Weight", callPrice: "Call for price", askWhatsapp: "Ask on WhatsApp", askMessage: "Hello Mota Traders, please tell me the price and availability of:",
      cart: "Cart", cartTitle: "Your cart", emptyCart: "Your cart is empty.", quantity: "Quantity", increaseQuantity: "Increase quantity", decreaseQuantity: "Decrease quantity", viewProduct: "View product", back: "← Back", close: "Close", delivery: "Delivery", deliveryTitle: "Delivery details", deliveryName: "Name", deliveryPhone: "Phone number", deliveryAddress: "Destination address", continueWhatsapp: "Continue on WhatsApp", feedOrderTitle: "New feed order",
      bookTitle: "Book transportation", bookText: "Fill in the trip details. WhatsApp opens with your request ready, and you press Send.",
      fFrom: "From (pickup place)", fTo: "Destination", fDate: "Date", fGoods: "Purpose or type of goods", fWeight: "Weight", fName: "Your name", fPhone: "Your phone number", fNotes: "Other instructions (optional)",
      unit: "Unit", kg: "kg", tonnes: "tonnes", send: "Send request on WhatsApp",
      doneText: "Your request is not sent yet. Press Send in WhatsApp. The booking is confirmed only after we reply.", openWhatsapp: "Open WhatsApp",
      msgTitle: "New transport booking request",
      errRequired: "Please fill in this field.", errDate: "Choose today or a later date.", errWeight: "Enter a weight greater than 0.", errPhone: "Enter a 10-digit mobile number.",
      title: "Mota Traders – Feed, Fleet & Logistics",
      metaDesc: "Animal and cattle feed sales and DCM transportation services from Mota Traders.",
      skip: "Skip to content",
      skipIntro: "Skip intro",
      tagline: "Feed, Fleet & Logistics",
      navHome: "Home", navFeed: "Animal Feed", navTransport: "Transport", navAbout: "About Us", navContact: "Contact",
      menu: "Menu", language: "Language",
      heroText: "Animal feed and DCM transportation in Kamareddy.",
      feedTitle: "Animal & Cattle Feed",
      feedText: "Cattle feed, Growel fish feed and layer powder for hens.",
      feedBtn: "Explore Feed Products",
      truckTitle: "Transportation & Logistics",
      truckText: "DCM vehicles and drivers for our feed deliveries and for your goods.",
      truckBtn: "Book Transportation",
      aboutTitle: "One business, two services",
      aboutText: "We supply feed to people who raise animals, and we run the vehicles that deliver it. The same fleet is available to other customers who need goods moved.",
      point1Title: "Our own vehicles", point1Text: "DCM trucks for local deliveries and customer loads.",
      point2Title: "Our own drivers", point2Text: "The people who carry your goods work with us.",
      point3Title: "Simple payment", point3Text: "UPI, bank transfer or cash on delivery.",
      contactTitle: "Contact us",
      contactText: "Ask about today’s feed prices or tell us what you need to move.",
      contactMissing: "Our contact details will be added here soon.",
      call1: "Call 1", call2: "Call 2", whatsapp: "WhatsApp", email: "Email", address: "Address",
      footerText: "Animal feed sales and transportation services.",
      footerServices: "Services", footerCompany: "Company", rights: "All rights reserved.",
      backHome: "Back to home", contactUs: "Contact us",
      chooseFromMap: "Choose pickup on map", chooseToMap: "Choose destination on map", useLocation: "Use my current location",
    },
    te: {
      brand: "మోటా ట్రేడర్స్",
      photoSoon: "ఫోటో త్వరలో",
      catAll: "అన్నీ", catCattle: "పశువుల దాణా", catFish: "చేపల దాణా", catHens: "కోళ్ళ దాణా",
      productsTitle: "దాణా ఉత్పత్తులు", productsText: "ధరలు తరచుగా మారుతాయి. ఈ రోజు ధర కోసం కాల్ చేయండి లేదా మెసేజ్ పంపండి.",
      searchLabel: "ఉత్పత్తులను వెతకండి", searchHint: "ఉత్పత్తి పేరుతో వెతకండి", noResults: "ఉత్పత్తులు కనబడలేదు. వేరే పేరు ప్రయత్నించండి లేదా అన్నీ ఎంచుకోండి.",
      weight: "బరువు", callPrice: "ధర కోసం కాల్ చేయండి", askWhatsapp: "వాట్సాప్‌లో అడగండి", askMessage: "నమస్తే మోటా ట్రేడర్స్, దీని ధర మరియు లభ్యత చెప్పండి:",
      cart: "కార్ట్", cartTitle: "మీ కార్ట్", emptyCart: "మీ కార్ట్ ఖాళీగా ఉంది.", quantity: "పరిమాణం", increaseQuantity: "పరిమాణాన్ని పెంచండి", decreaseQuantity: "పరిమాణాన్ని తగ్గించండి", viewProduct: "ఉత్పత్తిని చూడండి", back: "← వెనక్కి", close: "మూసివేయి", delivery: "డెలివరీ", deliveryTitle: "డెలివరీ వివరాలు", deliveryName: "పేరు", deliveryPhone: "ఫోన్ నంబర్", deliveryAddress: "గమ్యస్థానం చిరునామా", continueWhatsapp: "వాట్సాప్‌లో కొనసాగించండి", feedOrderTitle: "కొత్త దాణా ఆర్డర్",
      bookTitle: "రవాణా బుక్ చేయండి", bookText: "ప్రయాణ వివరాలు నింపండి. మీ అభ్యర్థనతో వాట్సాప్ తెరుచుకుంటుంది, మీరు Send నొక్కండి.",
      fFrom: "ఎక్కడి నుండి (పికప్ స్థలం)", fTo: "గమ్యస్థానం", fDate: "తేదీ", fGoods: "ఉద్దేశ్యం లేదా సరుకు రకం", fWeight: "బరువు", fName: "మీ పేరు", fPhone: "మీ ఫోన్ నంబర్", fNotes: "ఇతర సూచనలు (ఐచ్ఛికం)",
      unit: "కొలత", kg: "కిలోలు", tonnes: "టన్నులు", send: "వాట్సాప్‌లో అభ్యర్థన పంపండి",
      doneText: "మీ అభ్యర్థన ఇంకా పంపబడలేదు. వాట్సాప్‌లో Send నొక్కండి. మేము జవాబిచ్చిన తర్వాతే బుకింగ్ ఖరారవుతుంది.", openWhatsapp: "వాట్సాప్ తెరవండి",
      msgTitle: "కొత్త రవాణా బుకింగ్ అభ్యర్థన",
      errRequired: "ఈ వివరం నింపండి.", errDate: "ఈ రోజు లేదా తర్వాతి తేదీ ఎంచుకోండి.", errWeight: "0 కంటే ఎక్కువ బరువు రాయండి.", errPhone: "10 అంకెల మొబైల్ నంబర్ రాయండి.",
      title: "మోటా ట్రేడర్స్ – దాణా, వాహనాలు & రవాణా",
      metaDesc: "మోటా ట్రేడర్స్ నుండి పశువుల దాణా అమ్మకాలు మరియు DCM రవాణా సేవలు.",
      skip: "ముఖ్య విషయానికి వెళ్ళండి",
      skipIntro: "పరిచయాన్ని దాటవేయండి",
      tagline: "దాణా, వాహనాలు & రవాణా",
      navHome: "హోమ్", navFeed: "పశువుల దాణా", navTransport: "రవాణా", navAbout: "మా గురించి", navContact: "సంప్రదించండి",
      menu: "మెనూ", language: "భాష",
      heroText: "కామారెడ్డిలో పశువుల దాణా మరియు DCM రవాణా సేవలు.",
      feedTitle: "పశువుల దాణా",
      feedText: "పశువుల దాణా, గ్రోవెల్ చేపల దాణా మరియు కోళ్ళకు లేయర్ పౌడర్.",
      feedBtn: "దాణా ఉత్పత్తులను చూడండి",
      truckTitle: "రవాణా సేవలు",
      truckText: "మా దాణా డెలివరీలకు మరియు మీ సరుకుకు DCM వాహనాలు, డ్రైవర్లు.",
      truckBtn: "రవాణా బుక్ చేయండి",
      aboutTitle: "ఒకే సంస్థ, రెండు సేవలు",
      aboutText: "పశుపోషకులకు మేము దాణా సరఫరా చేస్తాము, దాన్ని చేరవేసే వాహనాలను మేమే నడుపుతాము. సరుకు రవాణా అవసరమైన ఇతర వినియోగదారులకు కూడా ఈ వాహనాలు అందుబాటులో ఉంటాయి.",
      point1Title: "సొంత వాహనాలు", point1Text: "స్థానిక డెలివరీలకు, వినియోగదారుల సరుకుకు DCM లారీలు.",
      point2Title: "సొంత డ్రైవర్లు", point2Text: "మీ సరుకును తీసుకెళ్ళేవారు మా దగ్గరే పని చేస్తారు.",
      point3Title: "సులభమైన చెల్లింపు", point3Text: "UPI, బ్యాంక్ బదిలీ లేదా సరుకు అందినప్పుడు నగదు.",
      contactTitle: "మమ్మల్ని సంప్రదించండి",
      contactText: "ఈ రోజు దాణా ధరలు అడగండి లేదా మీరు ఏమి రవాణా చేయాలో చెప్పండి.",
      contactMissing: "మా సంప్రదింపు వివరాలు త్వరలో ఇక్కడ చేర్చబడతాయి.",
      call1: "కాల్ 1", call2: "కాల్ 2", whatsapp: "వాట్సాప్", email: "ఇమెయిల్", address: "చిరునామా",
      footerText: "పశువుల దాణా అమ్మకాలు మరియు రవాణా సేవలు.",
      footerServices: "సేవలు", footerCompany: "సంస్థ", rights: "అన్ని హక్కులు ప్రత్యేకించబడ్డాయి.",
      backHome: "హోమ్‌కు తిరిగి వెళ్ళండి", contactUs: "మమ్మల్ని సంప్రదించండి",
      chooseFromMap: "మ్యాప్‌లో పికప్ ఎంచుకోండి", chooseToMap: "మ్యాప్‌లో గమ్యస్థానం ఎంచుకోండి", useLocation: "నా ప్రస్తుత స్థానం ఉపయోగించండి",
    },
  };

  const KEY = "mota-lang";
  let lang = "en"; // English is the default
  try { if (localStorage.getItem(KEY) === "te") lang = "te"; } catch (e) { /* storage blocked */ }

  function t(key) { return STRINGS[lang][key] ?? STRINGS.en[key] ?? key; }

  function apply() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll("[data-i18n-label]").forEach((el) => { el.setAttribute("aria-label", t(el.dataset.i18nLabel)); });
    document.querySelectorAll("[data-i18n-alt]").forEach((el) => { el.alt = t(el.dataset.i18nAlt); });
    document.querySelectorAll("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    const titleKey = document.body.dataset.titleKey;
    document.title = titleKey ? t(titleKey) + " | Mota Traders" : t("title");
    document.querySelector('meta[name="description"]')?.setAttribute("content", t("metaDesc"));
    document.dispatchEvent(new CustomEvent("languagechange:mota", { detail: lang }));
  }

  function set(next) {
    if (!STRINGS[next]) return;
    lang = next;
    try { localStorage.setItem(KEY, next); } catch (e) { /* storage blocked */ }
    apply();
  }

  window.MotaI18n = { t, set, apply, get lang() { return lang; }, STRINGS };
})();
