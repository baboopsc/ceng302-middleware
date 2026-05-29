import express from 'express';
import fs from 'fs';

const app = express();
app.use(express.json());

// === 1. TASARIM KALIBI: STRATEGY PATTERN (Biçim Özelleştirme) ===
class JsonFormatter {
    format(data) { return JSON.stringify(data) + '\n'; }
}
class CsvFormatter {
    format(data) {
        return `${data.timestamp},${data.transactionId},${data.user.tckn},${data.user.email},${data.payment.amount},${data.status},${data.criticalLevel}\n`;
    }
}
class HtmlFormatter {
    format(data) {
        return `<tr><td>${data.timestamp}</td><td>${data.transactionId}</td><td>${data.user.tckn}</td><td>${data.payment.amount}</td><td>${data.criticalLevel}</td></tr>\n`;
    }
}

class FormatterContext {
    setStrategy(strategy) { this.strategy = strategy; }
    executeStrategy(data) { return this.strategy.format(data); }
}

const context = new FormatterContext();
const jsonStrategy = new JsonFormatter();
const csvStrategy = new CsvFormatter();
const htmlStrategy = new HtmlFormatter();

// === 2. GÜVENLİK (Anonimleştirme) ===
function maskData(log) {
    const masked = { ...log };
    if (masked.user?.tckn) masked.user.tckn = masked.user.tckn.replace(/^(\d{2})\d{6}(\d{3})$/, "$1******$2");
    if (masked.payment?.cardNumber) masked.payment.cardNumber = masked.payment.cardNumber.replace(/\d{8}(?=\d{4})/, "********");
    if (masked.user?.email) {
        const [name, domain] = masked.user.email.split('@');
        masked.user.email = `${name.substring(0, 2)}***@${domain}`;
    }
    return masked;
}

// === 3. ZENGİNLEŞTİRME ===
function enrichData(log) {
    const enriched = { ...log };
    enriched.transactionId = `TXN-${Math.floor(Math.random() * 1000000)}`;
    enriched.senderId = "BORSA-CORE-1";
    enriched.criticalLevel = (parseFloat(log.payment.amount) > 30000 || log.status === "FAILED") ? "CRITICAL" : "INFO";
    return enriched;
}

// === ENDPOINT (Verileri Karşılama ve İşleme) ===
app.post('/logs', (req, res) => {
    const rawData = req.body;

    const securedData = maskData(rawData);
    const enrichedData = enrichData(securedData);

    // Strateji Kalıbı ile rollere göre formatlama ve kaydetme
    context.setStrategy(jsonStrategy);
    fs.appendFileSync('output_webdev.json', context.executeStrategy(enrichedData));

    context.setStrategy(csvStrategy);
    fs.appendFileSync('output_sysadmin.csv', context.executeStrategy(enrichedData));

    context.setStrategy(htmlStrategy);
    fs.appendFileSync('output_cybersec.html', context.executeStrategy(enrichedData));

    console.log(`[ Middleware ] İşlendi: ${enrichedData.transactionId} - Seviye: ${enrichedData.criticalLevel}`);
    res.status(200).send("OK");
});

app.listen(3000, () => {
    console.log("Middleware 3000 portunda çalışıyor...");
    // HTML ve CSV için başlıkları oluşturalım
    fs.writeFileSync('output_cybersec.html', "<table border='1'><tr><th>Zaman</th><th>TXN</th><th>TCKN</th><th>Tutar</th><th>Seviye</th></tr>\n");
    fs.writeFileSync('output_sysadmin.csv', "Zaman,TXN,TCKN,Email,Tutar,Durum,Seviye\n");
    fs.writeFileSync('output_webdev.json', ""); // JSON için boş dosya oluştur
});
