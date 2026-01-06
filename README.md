# 🏆 TourmentApp

<p align="center">
  <img src="https://img.shields.io/badge/ASP.NET%20Core-512BD4?style=for-the-badge&logo=dotnet&logoColor=white" alt="ASP.NET Core"/>
  <img src="https://img.shields.io/badge/React%20Native-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React Native"/>
  <img src="https://img.shields.io/badge/Expo-000020?style=for-the-badge&logo=expo&logoColor=white" alt="Expo"/>
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript"/>
</p>

**TourmentApp**, turnuva ve quiz/test yönetimi için geliştirilmiş full-stack bir uygulamadır. Katmanlı mimari ile tasarlanmış backend API'si ve React Native (Expo) ile geliştirilmiş modern mobil uygulaması bulunmaktadır.

## 📋 İçindekiler

- [Özellikler](#-özellikler)
- [Mimari](#-mimari)
- [Teknolojiler](#-teknolojiler)
- [Kurulum](#-kurulum)
- [Proje Yapısı](#-proje-yapısı)
- [API Endpoints](#-api-endpoints)
- [Katkıda Bulunma](#-katkıda-bulunma)

## ✨ Özellikler

- 🎯 **Test/Quiz Oluşturma**: Çoktan seçmeli sorular ile testler oluşturma
- 📊 **İstatistikler**: Kullanıcı performans takibi ve detaylı istatistikler
- 🔄 **Round Sistemi**: Turnuva formatında tur yönetimi
- 👥 **Kullanıcı Yönetimi**: Kullanıcı kayıt ve giriş sistemi
- 📱 **Mobil Uygulama**: iOS ve Android için native deneyim
- 🌐 **Web Panel**: Yönetim için web arayüzü

## 🏗 Mimari

Proje, **N-Tier (Katmanlı) Mimari** prensiplerine göre tasarlanmıştır:

```
┌─────────────────────────────────────────────────┐
│                 Presentation Layer               │
│         (TourmentApp.Web & TourmentApp.Mobile)   │
├─────────────────────────────────────────────────┤
│                  Service Layer                   │
│              (TourmentApp.Service)               │
├─────────────────────────────────────────────────┤
│                   Data Layer                     │
│               (TourmentApp.Data)                 │
├─────────────────────────────────────────────────┤
│                   Core Layer                     │
│               (TourmentApp.Core)                 │
└─────────────────────────────────────────────────┘
```

## 🛠 Teknolojiler

### Backend
- **ASP.NET Core** - Web API & MVC
- **Entity Framework Core** - ORM
- **SQL Server** - Veritabanı

### Mobile
- **React Native** - Cross-platform mobil geliştirme
- **Expo** - React Native framework
- **TypeScript** - Tip güvenli JavaScript

### Frontend
- **HTML5/CSS3** - Markup ve stil
- **JavaScript** - İnteraktif özellikler

## 🚀 Kurulum

### Gereksinimler
- . NET 8.0 SDK
- Node. js 18+
- SQL Server
- Expo CLI

### Backend Kurulumu

```bash
# Repository'yi klonlayın
git clone https://github.com/kadirbeskardes/TourmentApp. git
cd TourmentApp

# Bağımlılıkları yükleyin ve çalıştırın
dotnet restore
dotnet build
dotnet run --project TourmentApp.Web
```

### Mobile Kurulumu

```bash
# Mobile klasörüne gidin
cd TourmentApp.Mobile

# Bağımlılıkları yükleyin
npm install

# Expo ile başlatın
npx expo start
```

## 📁 Proje Yapısı

```
TourmentApp/
├── TourmentApp. Core/          # Domain modelleri ve arayüzler
│   ├── Test.cs                # Test entity
│   ├── Round.cs               # Round entity
│   ├── Option.cs              # Seçenek entity
│   ├── User.cs                # Kullanıcı entity
│   ├── Result.cs              # Sonuç entity
│   └── IRepository.cs         # Generic repository interface
├── TourmentApp. Data/          # Veri erişim katmanı
├── TourmentApp.Service/       # İş mantığı katmanı
├── TourmentApp.Web/           # Web uygulaması
└── TourmentApp.Mobile/        # React Native mobil uygulama
    ├── app/                   # Sayfa bileşenleri
    ├── components/            # Yeniden kullanılabilir bileşenler
    ├── context/               # React Context providers
    ├── hooks/                 # Custom React hooks
    ├── services/              # API servis katmanı
    └── utils/                 # Yardımcı fonksiyonlar
```

## 📡 API Endpoints

| Method | Endpoint | Açıklama |
|--------|----------|----------|
| GET | `/api/tests` | Tüm testleri listele |
| POST | `/api/tests` | Yeni test oluştur |
| GET | `/api/tests/{id}` | Test detayını getir |
| GET | `/api/users/{id}/statistics` | Kullanıcı istatistikleri |

## 🤝 Katkıda Bulunma

1. Bu repository'yi fork edin
2. Feature branch oluşturun (`git checkout -b feature/YeniOzellik`)
3. Değişikliklerinizi commit edin (`git commit -m 'Yeni özellik eklendi'`)
4. Branch'inizi push edin (`git push origin feature/YeniOzellik`)
5. Pull Request açın

## 📄 Lisans

Bu proje MIT lisansı altında lisanslanmıştır.

---

<p align="center">
  ⭐ Bu projeyi beğendiyseniz yıldız vermeyi unutmayın! 
</p>
