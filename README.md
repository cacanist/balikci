# 🎣 Balıkçı

Yazılım öğrenen öğrencilere kod yazmak yerine **mantık ve algoritma kurmayı** öğreten bir yapay zeka mentörü. Projenin temel felsefesi "balık vermek değil, balık tutmayı öğretmek" üzerine kurulu.

## 🎯 Amacımız

Geleneksel LLM'ler (ChatGPT vb.) öğrencilere direkt çalışan kodlar vererek onların problem çözme yeteneklerini köreltiyor. **Balıkçı**, öğrencinin sorduğu soruya karşılık direkt kod bloğu paylaşmayı teknik olarak reddeder; bunun yerine adım adım mantığı anlatır, ipuçları verir ve öğrenciyi çözüme kendisinin ulaşması için yönlendirir.

## 🛠️ Teknolojiler

- **Next.js 14**: Modern ve performanslı bir frontend mimarisi.
- **Tailwind CSS**: Hızlı ve temiz UI geliştirme.
- **OpenRouter API**: Farklı modeller arasında geçiş yapabilme esnekliği.
- **Mistral Devstral**: Yazılımsal mantığa odaklanmış açık kaynaklı model.
- **TypeScript**: Tip güvenliği ve ölçeklenebilir kod yapısı.

## 🚀 Önemli Özellikler

- **Programatik Kod Engelleyici (Guardrails)**: AI bir kod bloğu (```) yazmaya çalıştığı anda sistem akışı keserek uyarı verir.
- **Hafıza Yönetimi**: Konuşma maliyetini ve performansını korumak için sadece son 10 mesaj hafızada tutulur.
- **Local Storage**: Sohbet geçmişi tarayıcıda saklanır, veriler sunucuya gönderilmez.
- **Context Preservation**: System prompt ile asistanın mentör kimliği sürekli korunur.

## 💡 Kurulum

1. Bağımlılıkları yükleyin:
   ```bash
   npm install
   ```

2. `.env` dosyasını oluşturup API anahtarınızı ekleyin:
   ```env
   NEXT_PUBLIC_OPENROUTER_API_KEY=your_api_key_here
   ```

3. Geliştirme sunucusunu başlatın:
   ```bash
   npm run dev
   ```

## 🤝 Katkısı ve Gelecek

Bu proje, kodlama eğitiminde ezberci yapıyı kırmaya yardımcı olur. Okullarda veya online kurslarda öğrencilerin kendi algoritmalarını kurmalarını teşvik eden bir yardımcı asistan olarak kullanılabilir.

Geliştirici: [Çaça](mailto:caglarokuducu@gmail.com)
