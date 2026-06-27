
import { createWorker } from 'tesseract.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const IMAGE_DIR = path.join(__dirname, 'public/images');
const AUDIT_LOG = path.join(__dirname, 'audit_log.json');

async function auditImages() {
    let files;
    try {
        files = fs.readdirSync(IMAGE_DIR).filter(f => /\.(jpg|jpeg|png|webp)$/i.test(f));
    } catch (e) {
        console.error("Error reading dir:", e);
        return;
    }

    const worker = await createWorker('eng');
    const results = {};

    console.log(`Auditing ${files.length} images...`);

    for (const file of files) {
        const filePath = path.join(IMAGE_DIR, file);
        try {
            const { data: { text } } = await worker.recognize(filePath);
            const cleanText = text.replace(/[^a-zA-Z0-9 ]/g, ' ').toLowerCase().trim().substring(0, 200); // Limit length
            console.log(`[${file}]: ${cleanText.substring(0, 50)}...`);
            results[file] = cleanText;
        } catch (err) {
            console.error(`Failed ${file}:`, err.message);
        }
    }

    await worker.terminate();
    fs.writeFileSync(AUDIT_LOG, JSON.stringify(results, null, 2));
    console.log("Audit Complete.");
}

auditImages();
