# TourmentApp

[![.NET 9.0](https://img.shields.io/badge/.NET-9.0-512bd4?style=flat&logo=dotnet)](https://dotnet.microsoft.com/)
[![React Native](https://img.shields.io/badge/React_Native-Expo-000020?style=flat&logo=react&logoColor=61DAFB)](https://reactnative.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg?style=flat-square)](http://makeapullrequest.com)

**TourmentApp**, turnuva tarzı oylama testleri oluşturmak, yönetmek ve katılmak için tasarlanmış kapsamlı bir full-stack çözümdür. İster en iyi fotoğrafı seçmek, ister bir logo kararı vermek, ister sadece eğlenceli bir "bu mu şu mu" oyunu oynamak olsun; TourmentApp, hem Web hem de Mobil platformlarda tur, eşleşme ve istatistiksel analiz mantığını yönetir.

## 🚀 Özellikler

### Temel Fonksiyonlar
*   **Test Oluşturma:** Kullanıcılar başlık, açıklama ve seçenek seti ile yeni testler tanımlayabilir.
*   **Zengin Seçenekler:** Seçenekler metin ve görseller (binary data olarak saklanır) içerebilir.
*   **Turnuva Mantığı:** Tur ve eşleşmelerin otomatik oluşturulması (Bracket/Swiss tarzı mantık uygulaması).
*   **Oylama Sistemi:** Kullanıcılar kazananı belirlemek için eşleşmelerde (Seçenek A vs Seçenek B) oy kullanır.
*   **İstatistikler:** Her seçenek için detaylı performans metriklerini görüntüleyin.

### Web Uygulaması (`TourmentApp.Web`)
*   **Modern Arayüz:** ASP.NET Core MVC ile oluşturulmuştur.
*   **API First:** Harici tüketiciler (mobil uygulama gibi) için güçlü bir RESTful API sunar.
*   **Kimlik Doğrulama:** Cookie (Web) ve JWT (API) kimlik doğrulaması ile güvenli Identity yönetimi.
*   **Çoklu Dil Desteği:** İngilizce (`en`) ve Türkçe (`tr`) için yerleşik destek.
*   **Güvenlik:** Standart güvenlik başlıkları, CORS politikaları ve CSRF koruması uygular.

### Mobil Uygulama (`TourmentApp.Mobile`)
*   **Cross-Platform:** iOS ve Android için React Native ve Expo ile geliştirilmiştir.
*   **Akıcı UX:** Animasyonlar ve haptic feedback ile native hissi veren arayüz.
*   **Tema:** Karanlık/Aydınlık mod desteği.

## 🏗 Mimari

Çözüm, Clean Architecture (Temiz Mimari) prensiplerinden esinlenen bir yapıyı takip eder:

*   **`TourmentApp.Core`**: Sistemin kalbi. Domain varlıklarını (`User`, `Test`, `Round`, `Option`) ve arayüzleri içerir. Harici frameworklere bağımlılığı yoktur.
*   **`TourmentApp.Data`**: **Entity Framework Core** ve **SQL Server** kullanarak veri erişiminin uygulanması.
*   **`TourmentApp.Service`**: İş mantığı katmanı. Turnuva oluşturma, puanlama ve kullanıcı yönetimi kurallarını işler.
*   **`TourmentApp.Web`**: Backend için giriş noktası. MVC frontend'ini ve Web API'yi barındırır.
*   **`TourmentApp.Mobile`**: Kök dizinde bulunan, Web API ile iletişim kuran bağımsız bir React Native uygulaması.

## 🛠 Teknoloji Yığını

*   **Backend:** .NET 9.0, C#, ASP.NET Core
*   **Veritabanı:** SQL Server
*   **ORM:** Entity Framework Core
*   **Frontend (Web):** Razor Views, Bootstrap, jQuery (Standart MVC yığını)
*   **Mobile:** React Native, Expo SDK 50+, TypeScript, Expo Router
*   **İzleme:** Azure Application Insights

## 🏁 Kurulum Rehberi

### Gereksinimler
*   [.NET 9.0 SDK](https://dotnet.microsoft.com/download/dotnet/9.0)
*   [Node.js](https://nodejs.org/) (LTS sürümü önerilir)
*   [SQL Server](https://www.microsoft.com/en-us/sql-server/sql-server-downloads) (LocalDB veya Docker konteyneri)

### 1. Backend Kurulumu

1.  **Depoyu klonlayın:**
    ```bash
    git clone https://github.com/kullaniciadi/TourmentApp.git
    cd TourmentApp
    ```

2.  **Veritabanını Yapılandırın:**
    `TourmentApp.Web/appsettings.json` dosyasını açın ve `DefaultConnection` dizesini kendi SQL Server örneğinize işaret edecek şekilde güncelleyin.
    ```json
    "ConnectionStrings": {
      "DefaultConnection": "Server=(localdb)\\mssqllocaldb;Database=TourmentAppDb;Trusted_Connection=True;MultipleActiveResultSets=true"
    }
    ```

3.  **Migration'ları Uygulayın:**
    Uygulama bazı ortamlarda başlangıçta otomatik olarak migration yapacak şekilde yapılandırılmıştır, ancak manuel olarak da uygulayabilirsiniz:
    ```bash
    dotnet ef database update --project TourmentApp.Data --startup-project TourmentApp.Web
    ```

4.  **Web/API Projesini Çalıştırın:**
    ```bash
    cd TourmentApp.Web
    dotnet run
    ```
    Sunucu `https://localhost:7154` (veya benzeri, konsol çıktısını kontrol edin) adresinde başlayacaktır.

### 2. Mobil Kurulumu

1.  **Mobil Dizinine Gidin:**
    ```bash
    cd TourmentApp.Mobile
    ```

2.  **Bağımlılıkları Yükleyin:**
    ```bash
    npm install
    ```

3.  **API Endpoint'ini Yapılandırın:**
    Mobil uygulamanın yerel backend'inize işaret ettiğinden emin olun. `services/api.ts` veya `.env` dosyalarını kontrol edin. Fiziksel bir cihazda çalıştırıyorsanız, `localhost` çalışmayacaktır; makinenizin yerel IP adresini kullanın.

4.  **Uygulamayı Başlatın:**
    ```bash
    npx expo start
    ```
    Telefonunuzdaki Expo Go uygulaması ile QR kodunu tarayın veya Android Emülatörü için `a`, iOS Simülatörü için `i` tuşuna basın.

## 🤝 Katkıda Bulunma

Katkılar, açık kaynak topluluğunu öğrenmek, ilham almak ve yaratmak için harika bir yer yapan şeydir. Yapacağınız her türlü katkı **büyük takdir görecektir**.

1.  Projeyi Forklayın
2.  Kendi Özellik Dalınızı Oluşturun (`git checkout -b feature/HarikaOzellik`)
3.  Değişikliklerinizi Commit Edin (`git commit -m 'Biraz HarikaOzellik ekle'`)
4.  Dalınıza Push Edin (`git push origin feature/HarikaOzellik`)
5.  Bir Pull Request Açın

## 📄 Lisans

MIT Lisansı altında dağıtılmaktadır. Daha fazla bilgi için `LICENSE` dosyasına bakın.