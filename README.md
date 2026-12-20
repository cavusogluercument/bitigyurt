<div align="center">

# BitigYurt

**Kaynaklarından bilgiye, bilgiden öğrenmeye.**

Türk kültüründen ilham alan, kaynak odaklı, yerel öncelikli araştırma ve öğrenme çalışma alanı.

`v1.0.0` · JavaScript · Node.js · PDF.js · Local-first

[Kurulum](#kurulum) · [Modüller](#modüller) · [Screenshots](#ekran-görüntüleri) · [Yol haritası](#yol-haritası)

![BitigYurt ana ekran](dist/screenshots/bitigyurt-01-dashboard.jpg)

</div>

## İsim ve marka

Eski Türkçede **bitig**, yazılı belge, yazı veya kitap anlamlarında kullanılmıştır. **Yurt** ile birleştirilen BitigYurt adı, kaynaklarımızı bir araya getirdiğimiz kişisel bilgi alanını temsil eder. Kültürel referans: [TDV İslâm Ansiklopedisi – Bitik](https://islamansiklopedisi.org.tr/bitik).

## Modüller

| Modül | İşlev |
| --- | --- |
| Defterler | Ayrı çalışma alanları oluşturma ve arama |
| Kaynak yönetimi | PDF, DOCX, PPTX, TXT, Markdown, CSV, JSON içe aktarma; kaynak düzenleme, seçme ve silme |
| Araştırma | Yerel pasaj arama; Ollama veya OpenAI ile kaynaklı sohbet ve sözlü prova |
| Özet | Yerel pasaj özeti veya isteğe bağlı üretken özet; Markdown dışa aktarma |
| Bilgi kartları | Kaynaklardan hatırlama kartları ve JSON dışa aktarma |
| Test | Otomatik boşluk doldurma, doğru/yanlış değerlendirme ve kalıcı başarı kaydı |
| Tekrar | Dört düzeyli kart değerlendirmesi, aralıklı tekrar kuyruğu ve performans |
| Zihin haritası | Kaynak ve kavramların hiyerarşik görünümü |
| Sesli özet | Tarayıcı yerleşik metin okuma |
| Notlar | Otomatik kaydedilen kişisel notlar |
| Ayarlar | Açık/koyu tema, JSON yedekleme, sağlayıcı seçimi ve bağlantı durumu |

## Kurulum

Node.js **22.13+** gereklidir. Yerel kaynak araması ve Ollama için OpenAI anahtarı gerekmez.

```bash
git clone https://github.com/cavusogluercument/bitigyurt.git
cd bitigyurt
npm ci
npm start
```

Tarayıcıda http://127.0.0.1:8000 adresini açın. PDF.js dosyaları kurulumda yerel olarak hazırlanır.

### Windows — tek tıklamayla başlat

Depo klasöründeki **Start-BitigYurt.cmd** dosyasına çift tıklayın. Başlatıcı doğru dizine geçer, Node.js sürümünü denetler, gerekli bağımlılıkları eksik olduğunda kurar ve yerel sunucu hazır olduğunda tarayıcıyı açar. İndirilecek bağımlılıklar için ilk kurulumda internet gerekir. Ollama ve model dosyalarını otomatik indirmez; kullanıcı kararına bırakır.

PowerShell 5.1 içerisinde `npm.ps1` imza engeline takılmadan çalışmak için `npm.cmd` kullanın. Güvenlik politikasını değiştirmek gerekmez.

```powershell
cd "$env:USERPROFILE\bitigyurt"
git pull --ff-only
npm.cmd ci
npm.cmd test
npm.cmd run doctor
.\Start-BitigYurt.cmd
```

Önceki sunucu açıksa önce Ctrl+C ile durdurun. Başlatıcı `.env.local` dosyasını değiştirmez. `doctor` anahtarın değerini yazdırmadan Node.js, PDF.js, yerel sunucu ve Ollama model durumunu kontrol eder; hiçbir ücretli API isteği veya model üretimi yapmaz. Başka bir port kullanmak için `.env.local` içindeki PORT ayarını değiştirin (tarayıcı depolaması origin'e bağlı olduğundan defterleri önceden yedekleyin).

### Ollama ile yerel yapay zekâ (varsayılan)

Windows için [Ollama'yı resmi siteden indirin](https://ollama.com/download/windows) ve kurun. Ollama uygulamasını açın.

```powershell
ollama pull qwen3:4b
ollama list
```

Varsayılan Qwen3 4B modeli yaklaşık 2,5 GB model dosyasına sahiptir. GPU belleği, RAM ve hız donanıma ve bağlam boyutuna bağlıdır. Daha hafif seçenek `qwen3:1.7b`; daha büyük seçenek `qwen3:8b`. Farklı desteklenen modeli indirdikten sonra `.env.local` dosyanıza `OLLAMA_MODEL=qwen3:1.7b` veya `OLLAMA_MODEL=qwen3:8b` satırını ekleyebilirsiniz.

Yerel modun bulut özelliklerini kapatmak için [Ollama'nın yerel çalışma ayarları](https://docs.ollama.com/faq#how-do-i-disable-ollamas-cloud-features) uyarınca Ollama'yı kapatın, Windows kullanıcı ortam değişkenlerine `OLLAMA_NO_CLOUD=1` ekleyin ve Ollama'yı yeniden açın. Sunucu 127.0.0.1:11434 adresinde kalmalıdır; internete açık port veya tünel kurmayın. Ollama modeli indirildikten sonra yerel yürütme için OpenAI API anahtarı/kredisi gerekmez. Model kalitesi cihaza ve modele bağlıdır.

Windows PowerShell'de BitigYurt'u başlatmak için:

```powershell
cd "$env:USERPROFILE\bitigyurt"
npm.cmd ci
npm.cmd start
```

Ayarlar → Yapay zekâ sağlayıcısı → Ollama · cihazda → Durumu kontrol et. Araştırma → Yapay zekâ modu; yerel modele gönderimi onaylayın. Kaynak sohbeti, özet ve sözlü sınav provası çalışır. OpenAI otomatik yedek sağlayıcı değildir, bilinçli olarak seçilmelidir. Seçim tarayıcıda saklanır. Hazır durumu modelin yerel listesinde bulunduğunu gösterir; gerçek üretim ayrı bir istekte doğrulanır.

**Mevcut kullanıcılar:** sunucuyu Ctrl+C ile durdurup `git pull --ff-only`, `npm.cmd ci` ve `npm.cmd start` çalıştırın. Var olan `.env.local` dosyasını yeniden kopyalamayın.

### İsteğe bağlı OpenAI bağlantısı

1. [OpenAI API anahtarları](https://platform.openai.com/api-keys) sayfasından yetkisi kısıtlı proje anahtarı oluşturun. Responses yazma yetkisi yeterlidir; model listeleme okuma izni isteğe bağlıdır. Bu sürüm Audio veya Embeddings çağrısı yapmaz.
2. `.env.example` dosyasını `.env.local` adıyla kopyalayın.

   Windows PowerShell:

   ```powershell
   Copy-Item .env.example .env.local
   notepad .env.local
   ```

   macOS/Linux: `cp .env.example .env.local`, ardından yerel metin düzenleyiciyle açın.
3. `OPENAI_API_KEY=` satırına kendi anahtarınızı **yalnızca kendi cihazınızda** ekleyin. Varsayılan model `gpt-5.4-mini`; model erişimine göre `OPENAI_MODEL` değiştirilebilir.
4. `npm start` işlemini yeniden başlatın. Ayarlar → Yapay zekâ sağlayıcısı → OpenAI · bulut → Durumu kontrol et. Bu durum anahtarın yapılandırıldığını gösterir; geçerliliği ilk gerçek API isteğiyle anlaşılır.
5. Araştırma → Yapay zekâ modu; seçili kaynaklardan ilgili pasajların ve sorunun OpenAI'ye gönderilmesini onaylayın. Özet ekranında AI ile özetle ve araştırma ekranında sözlü sınav provası seçenekleri bulunur.

Anahtarı GitHub'a, tarayıcıya veya sohbete yapıştırmayın. `.env.local` Git tarafından yok sayılır. API ücretleri ChatGPT aboneliğinden ayrıdır; proje harcama sınırı ve API kullanımını kontrol edin. Statik site dağıtımında yerel mod çalışır; AI için yerel Node sunucusu gereklidir.

### Testler

```bash
npm test
```

42 otomatik test; gerçek PDF/DOCX/PPTX tarayıcı içe aktarma ve kalıcı tekrar/test sonuçları ayrıca doğrulandı. OpenAI ve Ollama adaptörleri sahte yanıtlarla, ayrıca Ollama rotası yerel HTTP test sunucusuyla doğrulandı. Gerçek model çıkarımı ve gerçek OpenAI yanıtı doğrulanmadı. [QA ayrıntıları](docs/QA.md).

## Güvenlik güncellemesi (v0.2.1)

PDF.js 6.5.438 sürümüne yükseltildi ([GHSA-hq66-cqwq-w95j](https://github.com/advisories/GHSA-hq66-cqwq-w95j)). Eski 0.2.0 sürümünü kullanmayın; force ile toplu bağımlılık güncellemesi yerine `git pull --ff-only` ve `npm ci` kullanın. Önceden üretilmiş, Git tarafından izlenmeyen bir package-lock.json dosyanız varsa güncellemeden önce yedekleyip çalışma dizininden taşıyın. Kaynak dosyalarını ve `.env.local` dosyanızı koruyun.

Ek olarak içerik güvenlik politikası, PDF.js değerlendirme kısıtı ve eski üretilmiş PDF.js dosyalarının kurulumda temizlenmesi eklendi.

## Mimari

```text
dist/
  index.html          Uygulama giriş noktası
  app.js              UI, durum ve tarayıcı depolaması
  engine.js           Kaynak arama, özet, kart ve test motoru
  importers.js        PDF ve Office metin çıkarma
  study.js            Aralıklı tekrar ve performans
  ai-client.js        Kaynak pasajı hazırlama ve AI istemcisi
  style.css           Duyarlı tema ve tasarım
  gallery.html        Uygulama ekran görüntüleri galerisi
  screenshots/        Gerçek tarayıcı ekran görüntüleri
server/               Yerel HTTP sunucusu, OpenAI ve Ollama adaptörleri
Start-BitigYurt.cmd   Windows tek tıklamalı başlatıcı
scripts/              Yerel PDF.js dağıtımı, başlatıcı ve tanılama
tests/                Motor, içe aktarma, tekrar ve AI testleri
docs/QA.md            Doğrulama ve sınırlamalar
README.md             Türkçe proje dokümantasyonu
README.en.md          English project documentation
CHANGELOG.md          Sürüm değişiklikleri
```

## Ekran görüntüleri

Toplam 22 gerçek ekran görüntüsü: v0.2.0 uygulamasından 18, v0.3.0 sağlayıcı modüllerinden 3 ve v1.0.0 ayarlar ekranından 1 (ana ekran yukarıdadır). Belge ekranlarında sentetik örnek kullanılmıştır.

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

### PDF içe aktarma

![PDF içe aktarma](dist/screenshots/bitigyurt-14-pdf-import.jpg)

### Word içe aktarma

![Word içe aktarma](dist/screenshots/bitigyurt-15-docx-import.jpg)

### PowerPoint içe aktarma

![PowerPoint içe aktarma](dist/screenshots/bitigyurt-16-pptx-import.jpg)

### Aralıklı tekrar ve test performansı

![Aralıklı tekrar ve test performansı](dist/screenshots/bitigyurt-17-review.jpg)

### Kart derecelendirme

![Kart derecelendirme](dist/screenshots/bitigyurt-18-review-grade.jpg)

### Çift sağlayıcılı ayarlar (v0.3.0)

![Ollama ve OpenAI ayarları](dist/screenshots/bitigyurt-19-provider-settings.jpg)

### Araştırma — OpenAI seçimi

![OpenAI seçimi](dist/screenshots/bitigyurt-20-openai-selection.jpg)

### Araştırma — Ollama seçimi

![Ollama seçimi](dist/screenshots/bitigyurt-21-ollama-selection.jpg)

### Kurulum ve tanılama (v1.0.0)

![BitigYurt v1.0.0 ayarlar](dist/screenshots/bitigyurt-22-release-settings.jpg)

## Gizlilik ve sınırlar

- Varsayılan yerel mod deterministik metin eşleştirmesi yapar. AI modu isteğe bağlıdır; ancak açık onay sonrasında seçili pasajlar ve soru seçilen sağlayıcıya gönderilir. Ollama seçildiğinde istekler sabit yerel 127.0.0.1:11434 adresine yönlendirilir; otomatik OpenAI geçişi yoktur. Kaynak yanıtları doğrulanmalı; AI çıktısı hatalı olabilir.
- API anahtarı yalnızca yerel Node sunucusunda tutulur, Git'e eklenmez. Sunucu geri döngü adresine bağlanır, aynı origin isteklerini kabul eder ve istek/çıktı sınırları uygular.
- OpenAI isteğinde `store:false` kullanılır; bu seçenek tek başına sıfır veri saklama garantisi değildir.
- PDF metin katmanı, DOCX paragrafları ve PPTX slayt metni desteklenir. OCR, taranmış PDF, eski DOC/PPT ve parola korumalı belgeler desteklenmez. 12 MiB dosya, 150 PDF sayfası ve 500.000 karakter kaynak sınırı vardır; karmaşık biçimler, tablolar ve görseller tam korunmaz.
- URL otomatik içerik çekme, ses transkripsiyonu, üretken podcast ve bulut eşitleme henüz yoktur. Sesli özet tarayıcı/cihaz TTS desteğine bağlıdır.
- localStorage şifrelenmiş veri kasası değildir. Hassas kişisel veri veya hasta bilgisi yüklemeyin. Tarayıcı verilerini silmeden önce yedeği alın; önceki sürümün depolama anahtarı korunmuştur.
- Gerçek OpenAI hizmeti ve Ollama model çıkarımı kullanıcının cihazında ayrıca doğrulanmalıdır. Yerel sağlayıcı için Ollama bulut özelliklerini kapalı tutun.

## Sürüm 1.0.0 kapsamı

Kişisel, yerel öncelikli çalışma alanının portföy sürümü tamamlandı. Windows başlatıcısı, tanılama, gizlilik ve HTTP güvenlik kontrolü kapsam dahilindedir. Gerçek Windows başlatma ve yerel GPU/model üretimi kullanıcı cihazında ayrıca doğrulanmalıdır; barındırılan statik demo yalnızca yerel tarayıcı özelliklerini destekler.

## Yol haritası (isteğe bağlı gelecek sürümler)

- [x] PDF, DOCX ve PPTX metin çıkarma
- [x] İsteğe bağlı OpenAI Responses API entegrasyonu (gerçek anahtar testi bekliyor)
- [x] Aralıklı tekrar ve çalışma performansı
- [x] Ollama ve OpenAI sağlayıcı seçimi (gerçek Ollama donanım testi bekliyor)
- [x] Windows başlatıcısı ve sağlık/tanılama kontrolleri
- [ ] Gelişmiş soru üretimi ve vaka temelli çalışma
- [ ] OCR, gelişmiş sesli podcast ve erişilebilirlik
- [ ] İsteğe bağlı güvenli cihazlar arası eşitleme

## Geliştirici

Ercüment Çavuşoğlu — [@cavusogluercument](https://github.com/cavusogluercument)

English documentation: [README.en.md](README.en.md).
