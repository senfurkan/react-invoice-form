// Source dictionary: the translation key type is derived from this object.
export const tr = {
  'app.title': 'Fatura oluştur',
  'app.description':
    'Fatura bilgilerini tek bir ekranda girin ve kontrol edin.',
  'languageSwitcher.label': 'Dil seçimi',
  'form.submit': 'Faturayı oluştur',
  'form.submitting': 'Gönderiliyor…',
  'form.submitFailed':
    'Fatura gönderilemedi. Bağlantınızı kontrol edip tekrar deneyin.',
  'form.success.title': 'Fatura oluşturuldu',
  'form.success.invoiceNumber': 'Fatura numarası',
  'form.success.grandTotal': 'Genel toplam',
  'demo.title': 'Deneme araçları',
  'demo.description':
    'Bu düğmeler formu örnek verilerle doldurur; doğrulama ve sunucu hatalarının nasıl göründüğünü denemenizi sağlar.',
  'demo.fillInvalid': 'Hatalı veriyle doldur',
  'demo.triggerServerError': 'Sunucu hatası oluştur',
  'demo.reset': 'Sıfırla',
  'customerSection.title': 'Müşteri bilgileri',
  'customerSection.type.label': 'Müşteri tipi',
  'customerSection.type.individual': 'Bireysel',
  'customerSection.type.corporate': 'Kurumsal',
  'customerSection.fullName.label': 'Ad soyad',
  'customerSection.tckn.label': 'T.C. kimlik numarası',
  'customerSection.tckn.hint': 'Deneme için: 12345678950',
  'customerSection.companyName.label': 'Şirket unvanı',
  'customerSection.taxOffice.label': 'Vergi dairesi',
  'customerSection.taxNumber.label': 'Vergi numarası',
  'customerSection.taxNumber.hint': 'Deneme için: 1234567890',
  'invoiceSection.title': 'Fatura bilgileri',
  'invoiceSection.invoiceNumber.label': 'Fatura numarası',
  'invoiceSection.invoiceNumber.hint': 'Örnek: ABC2026000000001',
  'invoiceSection.issueDate.label': 'Fatura tarihi',
  'invoiceSection.dueDate.label': 'Vade tarihi',
  'itemsSection.title': 'Fatura kalemleri',
  'itemsSection.item': 'Kalem',
  'itemsSection.add': 'Kalem ekle',
  'itemsSection.remove': 'Kaldır',
  'itemsSection.description.label': 'Açıklama',
  'itemsSection.quantity.label': 'Adet',
  'itemsSection.unitPrice.label': 'Birim fiyat',
  'itemsSection.unitPrice.hint': 'Örnek: 1250,50',
  'itemsSection.vatRate.label': 'KDV oranı',
  'summary.title': 'Fatura özeti',
  'summary.subtotal': 'Ara toplam',
  'summary.vat': 'KDV',
  'summary.grandTotal': 'Genel toplam',
  'summary.incompleteItems': 'Eksik veya hatalı kalemler toplama dahil değil.',
  'validation.unknown': 'Bu alanı kontrol edin.',
  'validation.customerType.required': 'Müşteri tipini seçin.',
  'validation.customerType.invalid':
    'Müşteri tipi olarak bireysel veya kurumsal seçin.',
  'validation.fullName.required': 'Ad soyad girin.',
  'validation.fullName.tooLong': 'Ad soyadı en fazla 100 karakterle yazın.',
  'validation.tckn.required': 'T.C. kimlik numarasını girin.',
  'validation.tckn.format': 'T.C. kimlik numarasını 11 rakam olarak girin.',
  'validation.tckn.checkDigit':
    'T.C. kimlik numarası geçerli değil. Rakamları kontrol edin.',
  'validation.companyName.required': 'Şirket unvanını girin.',
  'validation.companyName.tooLong':
    'Şirket unvanını en fazla 100 karakterle yazın.',
  'validation.taxOffice.required': 'Vergi dairesini girin.',
  'validation.taxOffice.tooLong':
    'Vergi dairesini en fazla 100 karakterle yazın.',
  'validation.taxNumber.required': 'Vergi numarasını girin.',
  'validation.taxNumber.format': 'Vergi numarasını 10 rakam olarak girin.',
  'validation.taxNumber.checkDigit':
    'Vergi numarası geçerli değil. Rakamları kontrol edin.',
  'validation.invoiceNumber.required': 'Fatura numarasını girin.',
  'validation.invoiceNumber.format':
    '3 büyük harf (A-Z) veya rakam, ardından 13 rakam girin. Örnek: ABC2026000000001',
  'validation.issueDate.required': 'Fatura tarihini girin.',
  'validation.issueDate.invalid': 'Geçerli bir fatura tarihi girin.',
  'validation.dueDate.required': 'Vade tarihini girin.',
  'validation.dueDate.invalid': 'Geçerli bir vade tarihi girin.',
  'validation.dueDate.beforeIssueDate':
    'Fatura tarihiyle aynı veya daha sonraki bir vade tarihi seçin.',
  'validation.items.required': 'En az bir kalem ekleyin.',
  'validation.description.required': 'Açıklama girin.',
  'validation.description.tooLong': 'Açıklamayı en fazla 200 karakterle yazın.',
  'validation.quantity.required': 'Adet girin.',
  'validation.quantity.invalid': '1 ile 9999 arasında bir tam sayı girin.',
  'validation.unitPrice.required': 'Birim fiyat girin.',
  'validation.unitPrice.invalid':
    'Fiyatı binlik ayırıcı olmadan girin. Örnek: 1250,50',
  'validation.unitPrice.outOfRange':
    'Fiyat 0,01 TL ile 1 milyon TL arasında olmalı.',
  'validation.vatRate.required': 'KDV oranını seçin.',
  'validation.vatRate.invalid': 'Listedeki KDV oranlarından birini seçin.',
  'server.invoiceNumber.alreadyUsed':
    'Bu fatura numarası zaten kullanılmış. Farklı bir numara girin.',
}

export type TranslationKey = keyof typeof tr
export type Dictionary = Record<TranslationKey, string>
