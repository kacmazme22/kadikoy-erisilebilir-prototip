# Küçük Uygulama (Erişilebilir Prototip) — S09 & S10

Bu klasör, hedef kurumsal web sitesi kesinleştikten sonra (7 Aralık Pazartesi — `S09`) geliştirilecek **offline çalışabilen erişilebilir HTML5 / CSS3 / JS + WAI-ARIA prototipi** için ayrılmıştır.

## Prototip Standartları (Referans Çıtasının Üstü)
- İlk Tab durağında görünür **Ana İçeriğe Geç (Skip to Content)** bağlantısı (`WCAG 2.4.1 A`)
- Eksiksiz anlamsal HTML5 landmark'lar (`<header>`, `<nav>`, `<main>`, `<form role="search">`, `<footer>`) ve seviye atlamayan `H1 → H2 → H3` başlık hiyerarşisi (`WCAG 1.3.1 A`)
- Varsayılan modda tüm metin, buton ve placeholder'larda **≥4.5:1** (tercihen ≥7:1 AAA) kontrast (`WCAG 1.4.3 AA`)
- Tüm etkileşimli öğelerde bastırılmamış, yüksek kontrastlı `:focus-visible` odak çerçevesi (`WCAG 2.1.1 A`, `2.4.7 AA`)
- `<label for>`, `aria-required`, `aria-describedby` ve `role="alert"` / `aria-live="polite"` canlı doğrulamalı erişilebilir form (`WCAG 3.3.1`, `3.3.2`, `4.1.3`)
- Tüm görsellerde anlamlı `alt`, ikon butonlarda `aria-label` ve `aria-expanded` (`WCAG 1.1.1`, `4.1.2`)
- `%200–%400` yakınlaştırma ve `320px` genişlikte sıfır yatay taşma ve sıfır öğe çakışması (`WCAG 1.4.10 AA`)
- Doğrulama hedefi: **Lighthouse Masaüstü & Mobil ≥95–100**, **WAVE 0 Error / 0 Contrast Error**, **axe 0 Critical/Serious**.
