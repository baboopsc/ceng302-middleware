import axios from 'axios';

const MIDDLEWARE_URL = process.env.MIDDLEWARE_URL || 'http://middleware:3000/logs';

const generateTCKN = () => Math.floor(10000000000 + Math.random() * 90000000000).toString();
const generateCard = () => `4532${Math.floor(100000000000 + Math.random() * 900000000000)}`;
const generateEmail = (id) => `user${id}@example.com`;

function createRandomLog() {
    const userId = Math.floor(Math.random() * 1000);
    return {
        timestamp: new Date().toISOString(),
        user: {
            tckn: generateTCKN(),
            email: generateEmail(userId)
        },
        payment: {
            cardNumber: generateCard(),
            amount: (Math.random() * 50000).toFixed(2),
            currency: "TRY"
        },
        action: "BUY_STOCK",
        symbol: ["ASELS", "THYAO", "GARAN", "KCHOL"][Math.floor(Math.random() * 4)],
        status: Math.random() > 0.1 ? "SUCCESS" : "FAILED"
    };
}

async function sendLogs() {
    console.log("Veri üretimi başlıyor...");
    // Performans için 50ms'de bir gönderiyoruz
    setInterval(async () => {
        const logData = createRandomLog();
        try {
            await axios.post(MIDDLEWARE_URL, logData);
            console.log(`[+] Log fırlatıldı: ${logData.symbol}`);
        } catch (error) {
            console.error(`[-] Middleware'e ulaşılamadı!`);
        }
    }, 50); 
}

setTimeout(sendLogs, 5000);