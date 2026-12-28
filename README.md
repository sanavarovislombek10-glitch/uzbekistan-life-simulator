# O‘zbekiston Life Simulator 3D — boshlang‘ich prototip

Bu Telegram Mini App uchun birinchi 3D prototip. Hozircha Toshkent uslubidagi kichik sinov ko‘chasi, 3D avtomobil, klaviatura va telefon tugmalari mavjud.

## Ishga tushirish
1. ZIP faylni oching.
2. Papkani HTTPS qo‘llaydigan hostingga (masalan, Vercel) joylang.
3. Telegram BotFather orqali bot yarating.
4. BotFather Mini App / Web App manziliga hostingdagi HTTPS URL ni kiriting.
5. Telegram ichida bot menyusidan Mini App'ni oching.

## Muhim
- Three.js CDN orqali yuklanadi; o‘yin ochilishi uchun internet kerak.
- Lokal tekshirish uchun oddiy `file://` emas, lokal HTTP server ishlating.
- Masalan: `python -m http.server 8000`
- So‘ng brauzerda `http://localhost:8000` ni oching.
- Telegram Mini App uchun yakuniy manzil HTTPS bo‘lishi shart.

## Keyingi bosqichlar
1. Haqiqiy xarita va viloyatlar.
2. Mashina tanlash va garaj.
3. Ish, taksi va iqtisod.
4. Svetofor, radar, YPX va jarimalar.
5. Uylar, mehmonxonalar, shifoxonalar va saqlash tizimi.

Bu prototipda real hayotdagi barcha obyektlar hali mavjud emas; ular keyingi bosqichlarda xarita ma'lumotlari va 3D modellar bilan qo‘shiladi.
