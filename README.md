# KASA//LAB — Bütçene Uygun Oyun Bilgisayarı

Sade, 3 adımlı Türkçe PC toplama ve FPS simülasyonu sitesi. Kurulum gerektirmez: `index.html` dosyasını tarayıcıda açman yeterlidir.

## Nasıl kullanılır?

1. **Bütçe & Hedef:** Bütçeni, çözünürlüğünü, kaliteyi ve hedef FPS'i ayarla. "Bütçeme Uygun Sistemi Kur" ile tek tıkla uyumlu kasa oluşturur ve **sonuçları doğrudan öne çıkarır** ya da kendim seçerek başla.
2. **Parçalar:** 8 kategoride (İşlemci, Ekran Kartı, Bellek, Anakart, Depolama, Güç Kaynağı, Kasa, Soğutucu) marka/model/fiyat listesinden seçim yap. Sağ panelde **canlı FPS önizlemesi**, uyumluluk, animasyonlu kasa ve bütçe anlık güncellenir; aşağı kaydırman gerekmez.
3. **Performans:** 19 oyun için tahmini FPS grafiği **sayfanın en başında**; ortalama/en düşük FPS, bileşen tablosu ve uyum raporu hemen altında. İstersen sistemi "Sistemlerim"e kaydet.

## Diğer özellikler

- **Sol Panel / Sistemlerim:** Kayıtlı kasalar, detay görünümü (bileşenler, tüm oyun FPS grafiği, uyum ve güç raporu), ad değiştirme, JSON indirme ve silme.
- **Oyun Kütüphanesi:** Tüm oyunların kapak görselleri, aktif sistemle çözünürlük bazlı FPS karşılaştırması ve donanım önerileri.
- **Görseller:** Her parça ve oyun için stüdyo ışıklı, internet gerektirmeyen yerel SVG görseller; animasyonlu fanlar, RGB ve cam yansıması.
- **3 Tema:** Üst bardan **Açık (Resmi)**, **Koyu (Gece)** ve **Mavi (Kurumsal)** temaları arasında tek tıkla geçiş; seçim tarayıcıda saklanır.
- **Hesap & Google Girişi:** E-posta ile kayıt/giriş ve "Google ile Giriş Yap". Gerçek Google OAuth için giriş penceresindeki **Client ID ayarla** bağlantısından Google Cloud OAuth İstemci Kimliği ekle; eklenmezse örnek Google hesaplarıyla demo girişi sunulur.

## Dosyalar

| Dosya | İçerik |
|---|---|
| `index.html` | Sol panel, üst bar ve 3 adımlı akış kabuğu |
| `styles.css` | 3 tema, resmi mağaza tasarımı ve kasa/sayfa animasyonları |
| `data.js` | Donanım, oyun ve örnek sistem verileri |
| `art.js` | Ürün/kapak SVG görselleri ve animasyonlu kasa render'ı |
| `engine.js` | Uyumluluk, FPS tahmini ve bütçe optimizasyonu |
| `app.js` | Arayüz, adımlar, hesaplar ve yerel kayıt |

Fiyatlar ve FPS tahminleri yaklaşık değerlerdir; tarayıcıda `localStorage` üzerinde saklanır.

## GitHub Pages ile yayınlama

Proje tamamen statik olduğu için GitHub Pages'te doğrudan çalışır (sunucu/derleme gerekmez):

1. GitHub'da yeni bir **public repository** oluştur (adı örn. `kasalab`).
2. Bu klasördeki tüm dosyaları (`index.html`, `styles.css`, `data.js`, `art.js`, `engine.js`, `app.js`, `favicon.svg`, `.nojekyll`, `README.md`) repoya yükle.
3. **Settings → Pages → Build and deployment** bölümünde Source: `Deploy from a branch`, Branch: `main` / `/ (root)` seç ve kaydet.
4. Birkaç dakika sonra site `https://<kullanici>.github.io/kasalab/` adresinde yayında olur.

> Not: Google ile gerçek giriş için GitHub Pages adresini Google Cloud Console → OAuth istemcisinin **Authorized JavaScript origins** listesine eklemen gerekir.
