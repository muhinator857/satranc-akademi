# Gambit · Satranç Akademisi

Türkçe, mobil öncelikli, çevrimdışı satranç antrenörü. Hesap, arka uç veya ücretli API gerektirmez.

**GitHub Pages için hedef adres** [muhinator857.github.io/satranc-akademi/](https://muhinator857.github.io/satranc-akademi/). Adres ilk başarılı dağıtımdan sonra kullanılabilir.

## Android'e kurulum

1. Uygulamayı Chrome'da HTTPS üzerinden ilk kez çevrimiçi aç. Ayarlar'da “Çevrimdışı kullanıma hazır” yazısını bekle. İlk indirmede yaklaşık 9 MB statik içerik saklanır.
2. Chrome menüsünden **Ana ekrana ekle → Yükle** seçeneğini kullan. Açık sekmeleri kapatıp uygulamayı ana ekrandan başlat.
3. **Teste başla** ile beş konumu çöz. Bir taşa ve hedef kareye dokunabilir veya taşı sürükleyebilirsin. Çözümden sonra oklarla hamleleri tek tek incele.
4. Ayarlar'dan günlük süreyi ve öncelikli konuyu seç. **Gelişim** bölümünde önceki maçları tekrar analiz edebilirsin.

İlerleme tarayıcının IndexedDB alanında tutulur. **Ayarlar → Dışa aktar** JSON yedeği indirir. **İçe aktar** dosyayı doğrular, onaydan sonra mevcut profili değiştirir. Sunucuya veri gönderilmez. Site verilerini temizlemek veya tarayıcının depolama alanını boşaltması kayıtları silebilir. Cihazlar arasında eşzamanlama yoktur. Çevrimdışı paket yeni sürümde arka planda güncellenir ve eski sekmeler kapandığında etkinleşir.

## Antrenman nasıl işliyor?

- Temel düşünme, taktik, açılış, strateji ve oyun sonlarında 15 ders var. Her dersin sonunda temaya uygun gerçek bir konum çözülür. Dersin tamamlanması için örneği yardımsız çöz. Açılıştaki yönlendirmeli İtalyan Açılışı örneği, standart başlangıçtan oynanır.
- Kişisel puan 950 başlangıç değerinden hareket eden bir tahmindir. İlk sonuç gelene kadar puan gösterilmez. Güncelleme `K × (sonuç − beklenen sonuç)` ile yapılır. Beklenti, bulmaca puanıyla aradaki fark üzerinden lojistik Elo formülüyle hesaplanır. K testte 300, diğer alıştırmalarda 32'dir. İlk denemede yardımsız başarı 1, diğer sonuçlar 0 sayılır. Bu puan resmî Elo veya Lichess derecesi değildir.
- Konu başına son 12 alıştırmada %70 altı başarıya, seçilen hedefe ve son maç analizindeki belirli hatalara öncelik verilir. Hata ve yardımlı çözüm bir gün sonra tekrar edilir. Başarılı tekrarlar arasında 3, 7 ve 14 gün geçer. Yeni hata aralığı sıfırlar.
- Günlük 15, 20 veya 30 dakikalık plan bir ders, 3/5/8 bulmaca ve bir pratik maçı içerir. Süreler tahminidir. Maçlar süresizdir. Rakip gücü bulmaca puanına ve son üç maçın sonuçlarına göre seçilir, elle de değiştirilebilir.
- Lichess verisindeki ilk hamle rakibin kurulum hamlesidir. Uygulama bu hamleyi oynadıktan sonra kullanıcıdan çözümü bekler. Kayıtlı çizgi ve alternatif doğrudan matlar kabul edilir. Veritabanının içermediği eşdeğer bir devam mümkün olabilir.

## Kurallar ve analiz

chess.js yasal hamleleri, terfileri ve oyun sonlarını denetler. Üç tekrar ve 50 hamle koşulları oluşunca beraberlik otomatik uygulanır. Yarım kalan maç hamle dizisinden yeniden kurulur.

Stockfish.js 18 Lite Single WASM ayrı bir Web Worker'da yerel çalışır. Beş rakip seviyesi için motor becerisi 0/3/7/13/20, arama derinliği 2/4/7/10/14 olarak ayarlanır. **Maçı analiz et** kendi hamlelerinin öncesini ve sonrasını 11 derinliğe kadar inceler. Kırmızı düğmeler en az 80 santipiyonluk kaybı gösterir. 200 ve üzeri kritik hata sayılır. Mat değerleri ayrıca işlenir. Puanlar oyuncunun açısından verilir. Hesaplama cihaz hızına bağlıdır ve kısa aramalar daha derin analizde değişebilir. Motor yanıt vermediğinde değerlendirme üretilmez.

Çatal, açmaz, şiş, korumasız taş, merkez, şah güvenliği ve gösterilen varyanttaki materyal değişimi tahtadan hesaplanır. Geometrik saldırı her zaman zorunlu kazanç anlamına gelmez. Açıklamalar saptanan durumlarla sınırlıdır. Analiz ekranı motorun öngördüğü devamlarla oynanan hamleyi karşılaştırır. Hamle notasyonunda Ş şah, V vezir, K kale, F fil, A at demektir.

## Geliştirme ve test

Node.js 24 ve npm ile çalışır.

```sh
npm ci
npm run dev
npm test
npx playwright install chromium
npm run test:e2e
npm run preview
```

`npm run build` statik uygulamayı `dist/` içine üretir. Servis çalışanı yalnızca üretim paketinde etkinleşir. Yerel testte localhost, cihaz kurulumunda HTTPS gerekir. HTML dosyasını doğrudan açmak yeterli değildir. Tarayıcı testi geliştirme ve üretim sunucularını 3000 ve 4173 portlarında başlatır. Gerekirse Chromium yolunu `CHROMIUM` ortam değişkeniyle belirt.

## GitHub Pages

[Pages ayarlarında](https://github.com/muhinator857/satranc-akademi/settings/pages) **Build and deployment → Source → GitHub Actions** seçili olmalıdır. Özel depolarda GitHub planının Pages desteği gerekir. İş akışı depo görünürlüğünü değiştirmez.

`.github/workflows/pages.yml` her `main` güncellemesinde veya Actions sekmesinden elle başlatıldığında bağımlılıkları kurar, testleri ve üretim derlemesini çalıştırır. Yalnızca başarılı `main` paketini Pages'e dağıtır. Göreli varlık yolları ve servis çalışanı kapsamı proje alt dizinini destekler.

## Kaynaklar ve lisanslar

- [Lichess açık bulmaca veritabanı](https://database.lichess.org/#puzzles) CC0. [Sabit veri kopyası](https://github.com/squarerb/lichess-puzzle-explorer/tree/4cb922adc79686903900a8a797fc67c098c6745c/frontend/src/data/puzzles) üzerinden seçilen 3.600 benzersiz kimlik, FEN, hamle dizisi, puan ve tema `src/puzzles.json` içinde bulunur. 900 altı, 900–1249, 1250–1599, 1600–1949 ve 1950+ aralıklarının her birinde 720 konum vardır. Temalar dönüşümlü seçilir ve sayıları kaynakta bulunma sıklığına göre değişir. `python3 scripts/puzzles.py` seçimi yeniden üretir. Normal derleme veri indirmez. Kimlikleri `https://lichess.org/training/KİMLİK` adresinde inceleyebilirsin.
- [Stockfish.js 18.0.0](https://github.com/nmrugg/stockfish.js/tree/3f5d4d17bee569cbec41d5f6abed23717eb17c01), Nathan Rugg, Chess.com, Stockfish geliştiricileri, GPLv3. Değiştirilmemiş Lite Single dosyaları npm paketinden kopyalanır. Karşılık gelen kaynak ve derleme betikleri [bu arşivde](public/stockfish-18-source.tar.gz) ve uygulamanın Ayarlar bölümündedir. Ağ bilgisi motor dosyasının başlığındadır.
- [Taşlar](https://github.com/lichess-org/lila/tree/master/public/piece/cburnett) Colin M.L. Burnett, GPLv2 veya üstü. Manrope OFL, chess.js BSD-2-Clause. Diğer bildirimler üretim paketinin `licenses.txt` dosyasına eklenir.
- Gambit [GPLv3 veya üstü](LICENSE) ile sunulur.
