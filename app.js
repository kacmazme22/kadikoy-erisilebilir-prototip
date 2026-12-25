/* ==========================================================================
   Kadıköy Belediyesi — Başkana Mesaj (Erişilebilir Prototip Etkileşimleri)
   - Klavye erişimli açılır menüler (Enter, Space, ArrowDown, ArrowUp, Esc)
   - Çalışan A+ / A- / Sıfırla / Yazdır / Kopyala araç çubuğu
   - Klavye erişimli Dosya Seç + aria-live bildirim
   - Canlı role="alert" form doğrulama & 1. hatalı alana odaklanma
   - Erişilebilir "Ne Yaptık?" dialog modalı (odak tuzağı + Esc dönüşü)
   ========================================================================== */

(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     1. KLAVYE ERİŞİMLİ ÜST AÇILIR MENÜLER (WCAG 2.1.1 A & 4.1.2 A)
     ------------------------------------------------------------------------ */
  const triggers = Array.from(document.querySelectorAll(".nav-trigger"));

  function closeAllDropdowns(exceptTrigger) {
    triggers.forEach((btn) => {
      if (btn === exceptTrigger) return;
      btn.setAttribute("aria-expanded", "false");
      const menu = document.getElementById(btn.getAttribute("aria-controls"));
      if (menu) menu.hidden = true;
    });
  }

  function openDropdown(btn, focusFirstItem) {
    closeAllDropdowns(btn);
    btn.setAttribute("aria-expanded", "true");
    const menu = document.getElementById(btn.getAttribute("aria-controls"));
    if (menu) {
      menu.hidden = false;
      if (focusFirstItem) {
        const firstLink = menu.querySelector("a");
        if (firstLink) firstLink.focus();
      }
    }
  }

  triggers.forEach((btn) => {
    const menu = document.getElementById(btn.getAttribute("aria-controls"));

    btn.addEventListener("click", () => {
      const isOpen = btn.getAttribute("aria-expanded") === "true";
      if (isOpen) {
        closeAllDropdowns();
      } else {
        openDropdown(btn, false);
      }
    });

    btn.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        openDropdown(btn, true);
      } else if (e.key === "Escape") {
        closeAllDropdowns();
        btn.focus();
      }
    });

    if (menu) {
      const links = Array.from(menu.querySelectorAll("a"));
      menu.addEventListener("keydown", (e) => {
        const idx = links.indexOf(document.activeElement);
        if (e.key === "Escape") {
          e.preventDefault();
          closeAllDropdowns();
          btn.focus();
        } else if (e.key === "ArrowDown") {
          e.preventDefault();
          links[(idx + 1) % links.length].focus();
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          links[(idx - 1 + links.length) % links.length].focus();
        }
      });

      links.forEach((link) => {
        link.addEventListener("click", () => closeAllDropdowns());
      });
    }
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".has-dropdown")) {
      closeAllDropdowns();
    }
  });

  /* Mobil Hamburger Menü */
  const mobileBtn = document.getElementById("mobile-menu-btn");
  const navList = document.getElementById("ana-menu-listesi");
  if (mobileBtn && navList) {
    mobileBtn.addEventListener("click", () => {
      const isOpen = mobileBtn.getAttribute("aria-expanded") === "true";
      mobileBtn.setAttribute("aria-expanded", String(!isOpen));
      mobileBtn.setAttribute("aria-label", isOpen ? "Ana menüyü aç" : "Ana menüyü kapat");
      navList.classList.toggle("is-open", !isOpen);
    });
  }

  /* ------------------------------------------------------------------------
     2. GERÇEK ÇALIŞAN A+ / A- / SIFIRLA / YAZDIR / KOPYALA ARAÇ ÇUBUĞU
     ------------------------------------------------------------------------ */
  let fontScale = 1;
  const statusEl = document.getElementById("toolbar-status");

  function announceToolbar(msg) {
    if (!statusEl) return;
    statusEl.textContent = "";
    window.setTimeout(() => {
      statusEl.textContent = msg;
    }, 30);
  }

  function applyFontScale(next) {
    fontScale = Math.min(1.4, Math.max(0.9, Number(next.toFixed(2))));
    document.documentElement.style.setProperty("--font-scale", String(fontScale));
    const pct = Math.round(fontScale * 100);
    const resetBtn = document.getElementById("font-reset-btn");
    if (resetBtn) {
      resetBtn.textContent = `${pct}%`;
      resetBtn.setAttribute("aria-label", `${pct}% Yazı boyutunu sıfırla`);
    }
    announceToolbar(`Yazı boyutu yüzde ${pct} olarak ayarlandı.`);
  }

  document.getElementById("font-inc-btn")?.addEventListener("click", () => applyFontScale(fontScale + 0.1));
  document.getElementById("font-dec-btn")?.addEventListener("click", () => applyFontScale(fontScale - 0.1));
  document.getElementById("font-reset-btn")?.addEventListener("click", () => applyFontScale(1));
  document.getElementById("print-btn")?.addEventListener("click", () => window.print());
  document.getElementById("copy-link-btn")?.addEventListener("click", () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    announceToolbar("Sayfa bağlantısı panoya kopyalandı.");
  });

  /* ------------------------------------------------------------------------
     3. MESAJ KARAKTER SAYACI & KLAVYE ERİŞİMLİ DOSYA SEÇ (WCAG 2.1.1 & 4.1.3)
     ------------------------------------------------------------------------ */
  const mesajEl = document.getElementById("bm-mesaj");
  const sayacEl = document.getElementById("bm-mesaj-sayac");
  if (mesajEl && sayacEl) {
    mesajEl.addEventListener("input", () => {
      sayacEl.textContent = `${mesajEl.value.length} / 1000 karakter`;
    });
  }

  const dosyaInput = document.getElementById("bm-dosya");
  const dosyaDurum = document.getElementById("bm-dosya-durum");
  const dosyaTemizle = document.getElementById("bm-dosya-temizle");

  if (dosyaInput && dosyaDurum && dosyaTemizle) {
    dosyaInput.addEventListener("change", () => {
      const file = dosyaInput.files && dosyaInput.files[0];
      if (file) {
        const kb = Math.max(1, Math.round(file.size / 1024));
        dosyaDurum.textContent = `Seçilen dosya: ${file.name} (${kb} KB)`;
        dosyaTemizle.hidden = false;
      } else {
        dosyaDurum.textContent = "Henüz dosya seçilmedi.";
        dosyaTemizle.hidden = true;
      }
    });

    dosyaTemizle.addEventListener("click", () => {
      dosyaInput.value = "";
      dosyaDurum.textContent = "Seçili dosya kaldırıldı. Henüz dosya seçilmedi.";
      dosyaTemizle.hidden = true;
      dosyaInput.focus();
    });
  }

  /* ------------------------------------------------------------------------
     4. CANLI FORM DOĞRULAMA (WCAG 3.3.1 A, 3.3.2 A, 4.1.3 AA)
     ------------------------------------------------------------------------ */
  const form = document.getElementById("mesaj-formu");
  const alertBox = document.getElementById("hata-ozeti");
  const alertCount = document.getElementById("hata-ozeti-sayac");
  const alertList = document.getElementById("hata-ozeti-listesi");
  const successBox = document.getElementById("basari-mesaji");
  const successDetail = document.getElementById("basari-detay");

  const validators = [
    {
      id: "bm-ad",
      label: "Ad",
      check: (el) => (el.value.trim().length >= 2 ? "" : "Ad alanı zorunludur (en az 2 karakter).")
    },
    {
      id: "bm-soyad",
      label: "Soyad",
      check: (el) => (el.value.trim().length >= 2 ? "" : "Soyad alanı zorunludur (en az 2 karakter).")
    },
    {
      id: "bm-tc",
      label: "T.C. Kimlik No",
      check: (el) => (/^[1-9][0-9]{10}$/.test(el.value.trim()) ? "" : "T.C. Kimlik No 0 ile başlamayan 11 haneli rakam olmalıdır.")
    },
    {
      id: "bm-tel",
      label: "Telefon Numarası",
      check: (el) => {
        const digits = el.value.replace(/\D/g, "");
        return digits.length >= 10 && digits.length <= 11
          ? ""
          : "Geçerli bir telefon numarası giriniz (10 veya 11 rakam).";
      }
    },
    {
      id: "bm-eposta",
      label: "E-Posta Adresi",
      check: (el) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim()) ? "" : "Geçerli bir e-posta adresi giriniz (örn. ad@eposta.com).")
    },
    {
      id: "bm-konu",
      label: "Mesaj Başlığı",
      check: (el) => (el.value.trim().length >= 3 ? "" : "Mesaj başlığı zorunludur (en az 3 karakter).")
    },
    {
      id: "bm-mesaj",
      label: "Mesaj",
      check: (el) => (el.value.trim().length >= 10 ? "" : "Mesaj metni en az 10 karakter olmalıdır.")
    },
    {
      id: "bm-kvkk",
      label: "KVKK Onayı",
      check: (el) => (el.checked ? "" : "Devam etmek için KVKK Aydınlatma Metni onay kutusunu işaretlemelisiniz.")
    }
  ];

  function setFieldError(id, msg) {
    const input = document.getElementById(id);
    const errEl = document.getElementById(`${id}-hata`);
    if (!input || !errEl) return;
    if (msg) {
      input.setAttribute("aria-invalid", "true");
      errEl.textContent = `✕ ${msg}`;
      errEl.hidden = false;
    } else {
      input.removeAttribute("aria-invalid");
      errEl.textContent = "";
      errEl.hidden = true;
    }
  }

  validators.forEach((v) => {
    const input = document.getElementById(v.id);
    if (!input) return;
    const evt = input.type === "checkbox" ? "change" : "input";
    input.addEventListener(evt, () => {
      if (input.getAttribute("aria-invalid") === "true") {
        setFieldError(v.id, v.check(input));
      }
    });
  });

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const errors = [];
      validators.forEach((v) => {
        const input = document.getElementById(v.id);
        const msg = v.check(input);
        setFieldError(v.id, msg);
        if (msg) errors.push({ id: v.id, label: v.label, msg });
      });

      if (errors.length > 0) {
        successBox.hidden = true;
        alertList.innerHTML = "";
        errors.forEach((err) => {
          const li = document.createElement("li");
          const a = document.createElement("a");
          a.href = `#${err.id}`;
          a.textContent = `${err.label}: ${err.msg}`;
          a.addEventListener("click", (ev) => {
            ev.preventDefault();
            document.getElementById(err.id)?.focus();
          });
          li.appendChild(a);
          alertList.appendChild(li);
        });
        alertCount.textContent = `Toplam ${errors.length} alanda eksiklik bulundu. Aşağıdaki bağlantılardan ilgili alana geçebilirsiniz:`;
        alertBox.hidden = false;
        // Önce role="alert" duyurulur, ardından odak 1. hatalı alana taşınır
        const firstBad = document.getElementById(errors[0].id);
        if (firstBad) firstBad.focus();
      } else {
        alertBox.hidden = true;
        const ad = document.getElementById("bm-ad").value.trim();
        const konu = document.getElementById("bm-konu").value.trim();
        successDetail.textContent = `Teşekkürler ${ad}. "${konu}" başlıklı mesajınız erişilebilir prototip doğrulamasından başarıyla geçti (offline simülasyon, sunucuya veri gönderilmedi).`;
        successBox.hidden = false;
        successBox.focus();
      }
    });

    document.getElementById("form-temizle-btn")?.addEventListener("click", () => {
      validators.forEach((v) => setFieldError(v.id, ""));
      alertBox.hidden = true;
      successBox.hidden = true;
      if (sayacEl) sayacEl.textContent = "0 / 1000 karakter";
      if (dosyaDurum) dosyaDurum.textContent = "Henüz dosya seçilmedi.";
      if (dosyaTemizle) dosyaTemizle.hidden = true;
      document.getElementById("bm-ad")?.focus();
    });
  }

  /* Footer E-Bülten (Ayrı benzersiz ID: bulten-eposta) */
  const bultenForm = document.getElementById("bulten-formu");
  const bultenInput = document.getElementById("bulten-eposta");
  const bultenStatus = document.getElementById("bulten-durum");
  if (bultenForm && bultenInput && bultenStatus) {
    bultenForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = bultenInput.value.trim();
      if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        bultenInput.removeAttribute("aria-invalid");
        bultenStatus.textContent = `✓ ${val} adresi e-bülten listesine örnek olarak kaydedildi.`;
        bultenInput.value = "";
      } else {
        bultenInput.setAttribute("aria-invalid", "true");
        bultenStatus.textContent = "✕ Lütfen geçerli bir e-posta adresi giriniz.";
        bultenInput.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. DİNAMİK "NE YAPTIK?" MODALI & SAYFA ÜZERİ İYİLEŞTİRME İŞARETÇİLERİ
     ------------------------------------------------------------------------ */
  const backdrop = document.getElementById("neyaptik-backdrop");
  const modal = document.getElementById("neyaptik-modal");
  const openModalBtn = document.getElementById("open-neyaptik-btn");
  const closeModalBtn = document.getElementById("close-neyaptik-btn");
  const closeFooterBtn = document.getElementById("modal-close-footer");
  const topHighlightBtn = document.getElementById("toggle-highlights-btn");
  const modalHighlightBtn = document.getElementById("modal-toggle-highlights");
  const beyanLink = document.getElementById("open-beyan-link");
  let lastFocused = null;

  function setHighlights(enabled) {
    document.body.classList.toggle("show-annotations", enabled);
    if (topHighlightBtn) {
      topHighlightBtn.setAttribute("aria-pressed", String(enabled));
      topHighlightBtn.querySelector("span").textContent = enabled
        ? "İşaretçileri Gizle"
        : "İşaretçileri Aç";
    }
    if (modalHighlightBtn) {
      modalHighlightBtn.textContent = enabled
        ? "Sayfa Üzerindeki İşaretçileri Kapat"
        : "Sayfa Üzerinde 1–9 İyileştirme İşaretçilerini Aç";
    }
    announceToolbar(enabled ? "Sayfa üzerindeki 9 erişilebilirlik işaretçisi açıldı." : "İşaretçiler gizlendi.");
  }

  topHighlightBtn?.addEventListener("click", () => {
    setHighlights(!document.body.classList.contains("show-annotations"));
  });

  modalHighlightBtn?.addEventListener("click", () => {
    const next = !document.body.classList.contains("show-annotations");
    setHighlights(next);
    closeModal();
  });

  function openModal() {
    lastFocused = document.activeElement;
    backdrop.hidden = false;
    openModalBtn?.setAttribute("aria-expanded", "true");
    closeModalBtn?.focus();
  }

  function closeModal() {
    backdrop.hidden = true;
    openModalBtn?.setAttribute("aria-expanded", "false");
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
  }

  openModalBtn?.addEventListener("click", openModal);
  closeModalBtn?.addEventListener("click", closeModal);
  closeFooterBtn?.addEventListener("click", closeModal);
  beyanLink?.addEventListener("click", (e) => {
    e.preventDefault();
    openModal();
  });

  backdrop?.addEventListener("click", (e) => {
    if (e.target === backdrop) closeModal();
  });

  /* Modal içi Focus Trap + Esc ile kapanma */
  modal?.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      closeModal();
      return;
    }
    if (e.key === "Tab") {
      const focusables = Array.from(
        modal.querySelectorAll('a[href], button:not([disabled]), input, textarea, [tabindex]:not([tabindex="-1"])')
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  /* ------------------------------------------------------------------------
     7. PROTOTİP KAPSAMI DIŞI BAĞLANTI ERİŞİLEBİLİR UYARI DİYALOGU
     (Sol yan menü, üst menü, ekmek kırıntısı ve footer dış linkleri için:
      gerçek kadikoy.bel.tr sayfasına gitmeden önce açık bildirim & tercih sunar)
     ------------------------------------------------------------------------ */
  const extBackdrop = document.getElementById("dis-link-backdrop");
  const extModal = document.getElementById("dis-link-modal");
  const extNameEl = document.getElementById("dis-link-hedef-ad");
  const extStayBtn = document.getElementById("dis-link-kal-btn");
  const extCloseBtn = document.getElementById("close-dis-link-btn");
  const extGoLink = document.getElementById("dis-link-git-btn");
  let lastExtTrigger = null;

  function openExtModal(triggerEl, labelText, href) {
    lastExtTrigger = triggerEl;
    if (extNameEl) extNameEl.textContent = "«" + labelText + "»";
    if (extGoLink) {
      extGoLink.setAttribute("href", href);
      extGoLink.setAttribute("aria-label", labelText + " gerçek sayfasını yeni sekmede aç");
    }
    closeAllDropdowns();
    if (extBackdrop) extBackdrop.hidden = false;
    announceToolbar(labelText + " bağlantısı prototip kapsamı dışındadır. Bilgilendirme penceresi açıldı.");
    extStayBtn?.focus();
  }

  function closeExtModal() {
    if (extBackdrop) extBackdrop.hidden = true;
    if (lastExtTrigger && typeof lastExtTrigger.focus === "function") {
      lastExtTrigger.focus();
    }
  }

  document.querySelectorAll('a[href^="https://www.kadikoy.bel.tr"], a[href^="https://ebelediye.kadikoy.bel.tr"], a[href^="https://www.cimer.gov.tr"]').forEach((link) => {
    if (link.id === "dis-link-git-btn") return;
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const label = (link.textContent || link.getAttribute("aria-label") || "Dış Sayfa").trim();
      openExtModal(link, label, link.getAttribute("href"));
    });
  });

  extStayBtn?.addEventListener("click", closeExtModal);
  extCloseBtn?.addEventListener("click", closeExtModal);
  extGoLink?.addEventListener("click", () => {
    setTimeout(closeExtModal, 120);
  });
  extBackdrop?.addEventListener("click", (e) => {
    if (e.target === extBackdrop) closeExtModal();
  });

  extModal?.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      closeExtModal();
      return;
    }
    if (e.key === "Tab") {
      const focusables = Array.from(
        extModal.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
})();
