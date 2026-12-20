<div align="center">

# BitigYurt

**Kaynaklarından bilgiye, bilgiden öğrenmeye.**

Türk kültüründen ilham alan, kaynak odaklı, yerel öncelikli araştırma ve öğrenme çalışma alanı.

`v0.1.1` · JavaScript · HTML · CSS · Local-first

[Kurulum](#kurulum) · [Modüller](#modüller) · [Screenshots](#ekran-görüntüleri) · [Yol haritası](#yol-haritası)

![BitigYurt ana ekran](dist/screenshots/bitigyurt-01-dashboard.jpg)

</div>

## İsim ve marka

Eski Türkçede **bitig**, yazılı belge, yazı veya kitap anlamlarında kullanılmıştır. **Yurt** ile birleştirilen BitigYurt adı, kaynaklarımızı bir araya getirdiğimiz kişisel bilgi alanını temsil eder. Kültürel referans: [TDV İslâm Ansiklopedisi – Bitik](https://islamansiklopedisi.org.tr/bitik).

## Modüller

| Modül | İşlev |
| --- | --- |
| Defterler | Ayrı çalışma alanları oluşturma ve arama |
| Kaynak yönetimi | Metin, TXT, Markdown, CSV içe aktarma, kaynak düzenleme, seçme ve silme |
| Araştırma | Seçili kaynaklarda ilgili pasajları bulma ve referans gösterme |
| Özet | Kaynak pasajlarını derleme ve Markdown dışa aktarma |
| Bilgi kartları | Kaynaklardan hatırlama kartları ve JSON dışa aktarma |
| Test | Otomatik boşluk doldurma ve doğru/yanlış değerlendirme |
| Zihin haritası | Kaynak ve kavramların hiyerarşik görünümü |
| Sesli özet | Tarayıcı yerleşik metin okuma |
| Notlar | Otomatik kaydedilen kişisel notlar |
| Ayarlar | Açık/koyu tema ve JSON yedekleme |

## Kurulum

Bağımlılık kurulumu veya API anahtarı gerekmez. Python 3 veya eşdeğer statik HTTP sunucusu kullanın.

```bash
git clone https://github.com/cavusogluercument/bitigyurt.git
cd bitigyurt
python3 -m http.server 8000 --directory dist
```

Tarayıcıda http://localhost:8000 adresini açın.

### Testler

Node.js 20+ önerilir.

```bash
npm test
```

## Mimari

```text
dist/
  index.html          Uygulama giriş noktası
  app.js              UI, durum ve tarayıcı depolaması
  engine.js           Kaynak arama, özet, kart ve test motoru
  style.css           Duyarlı tema ve tasarım
  gallery.html        Uygulama ekran görüntüleri galerisi
  screenshots/        Gerçek tarayıcı ekran görüntüleri
tests/                Motor birim testleri
docs/QA.md            Doğrulama ve sınırlamalar
README.md             Türkçe proje dokümantasyonu
README.en.md          English project documentation
CHANGELOG.md          Sürüm değişiklikleri
```

## Ekran görüntüleri

Aşağıdaki ekran görüntüleri çalışan BitigYurt uygulamasından alınmıştır.

### Kaynaklı araştırma

![Kaynaklı araştırma](dist/screenshots/bitigyurt-02-research.jpg)

### Kaynak kütüphanesi

![Kaynak kütüphanesi](dist/screenshots/bitigyurt-03-sources.jpg)

### Kaynak özeti

![Kaynak özeti](dist/screenshots/bitigyurt-04-summary.jpg)

### Bilgi kartları

![Bilgi kartları](dist/screenshots/bitigyurt-05-flashcards.jpg)

### Test

![Test](dist/screenshots/bitigyurt-06-quiz.jpg)

### Zihin haritası

![Zihin haritası](dist/screenshots/bitigyurt-07-mindmap.jpg)

### Sesli özet

![Sesli özet](dist/screenshots/bitigyurt-08-audio.jpg)

### Kişisel notlar

![Kişisel notlar](dist/screenshots/bitigyurt-09-notes.jpg)

### Defterler

![Defterler](dist/screenshots/bitigyurt-10-library.jpg)

### Ayarlar

![Ayarlar](dist/screenshots/bitigyurt-11-settings.jpg)

### Yeni defter

![Yeni defter](dist/screenshots/bitigyurt-12-new-notebook.jpg)

### Kaynak ekleme

![Kaynak ekleme](dist/screenshots/bitigyurt-13-add-source.jpg)

## Gizlilik ve sınırlar

- Güncel sürüm üretken yapay zekâ yerine deterministik kaynak eşleştirmesi kullanır. Yanıtlar metin pasajlarıdır; özetler sentezlenmiş LLM yanıtı değildir.
- PDF/PPTX ayrıştırma, URL içerik çekme, ses transkripsiyonu, yapay zekâ podcast üretimi ve bulut eşitleme henüz yoktur.
- Tarayıcı localStorage kullanılır; şifrelenmiş veri kasası değildir. Tarayıcı verilerini silmeden önce JSON yedeği alın.
- Seslendirme tarayıcının ve cihazın sunduğu seslere bağlıdır.
- Önceki Nuvorynth sürümünün localStorage anahtarı uyumluluk için korunmuştur.

## Yol haritası

- [ ] PDF, DOCX ve PPTX metin çıkarma
- [ ] API üzerinden isteğe bağlı üretken yapay zekâ ve kaynak doğrulama
- [ ] Zaman aralıklı tekrar ve çalışma performansı
- [ ] Gelişmiş soru üretimi ve vaka temelli çalışma
- [ ] Sesli podcast ve erişilebilirlik geliştirmeleri
- [ ] İsteğe bağlı güvenli cihazlar arası eşitleme

## Geliştirici

Ercüment Çavuşoğlu — [@cavusogluercument](https://github.com/cavusogluercument)

English documentation: [README.en.md](README.en.md).
