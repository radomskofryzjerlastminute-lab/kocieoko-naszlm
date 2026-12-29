# Kocie oko
Pomoc dla osób, które słabo widzą: lupa na żywo, czytanie napisów na głos, opis zdjęcia, strony i zrzuty ekranu, nazwa koloru. Bez konta.
- `app.js` ekrany i aparat, `czytnik.js` rozpoznawanie liter w telefonie (`tesseract*`), `mowa.js` czytanie na głos, `dodaj.js` przycisk „Dodaj do telefonu”.
- Opis zdjęcia i pobieranie stron są wyłączone (`SERWER` w `app.js`).
- Po każdej zmianie plików podbij `CACHE` w `sw.js` i `?v=` w `index.html`.
- Nie usuwaj `CNAME`. Bez tajnych kluczy i haseł w plikach (klucz w `app.js` jest publiczny).
