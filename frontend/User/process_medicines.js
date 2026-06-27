import { createWorker } from 'tesseract.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 1. Medicine Inventory List (Source of Truth)
const medicineList = [
    "Paracetamol", "Dolo 650", "Ibuprofen", "Aspirin", "Cetirizine", "Levocetirizine", "Azithromycin", "Amoxicillin", "Ciprofloxacin", "Metformin", "Glimepiride", "Atorvastatin", "Pantoprazole", "Omeprazole", "Ranitidine", "Vitamin C tablets", "Iron tablets", "Vitamin D3 tablets", "Calcium tablets", "Folic acid tablets", "ORS", "Antacid tablets", "Antihistamines", "Antifungal tablets", "Anti-diarrheal tablets", "Anti-vomiting tablets", "BP tablets", "Thyroid tablets",
    "Cough syrup", "Paracetamol syrup", "Antibiotic syrup", "Vitamin syrup", "Iron syrup", "Calcium syrup", "Antacid syrup", "Digestive syrup", "Liver tonic", "Multivitamin syrup",
    "Insulin injection", "Vitamin B12 injection", "Antibiotic injections", "Painkiller injections", "Heparin injection", "IVI Saline", "IV Dextrose", "Anesthetic injections",
    "1ml syringe", "2ml syringe", "5ml syringe", "10ml syringe", "Insulin syringe", "IV cannula", "Butterfly needle", "Vaccination needle", "Blood collection needle",
    "Crepe bandage", "Cotton roll", "Gauze pads", "Gauze roll", "Adhesive bandage", "Medical tape", "Sterile cotton", "Antiseptic wipes", "Dettol", "Savlon", "Burn cream", "Antibiotic ointment", "Surgical dressing", "Transparent dressing",
    "First aid kit", "Digital thermometer", "Mercury thermometer", "Pulse oximeter", "Hot water bag", "Ice pack", "Scissors", "Tweezers", "Glucose powder", "ORS",
    "Surgical mask", "N95 mask", "Latex gloves", "Nitrile gloves", "Vinyl gloves", "PPE kit", "Face shield", "Sanitizer", "Alcohol swabs",
    "Surgical gloves", "Surgical blades", "Surgical scissors", "IV set", "Catheter", "Sutures", "Surgical gown", "Head cap", "Shoe covers",
    "Glucometer", "Test strips", "Lancets", "Insulin pens", "Insulin needles",
    "Nebulizer", "Nebulizer kit", "Asthma inhaler", "Steamer", "Oxygen mask", "Oxygen tube",
    "Baby wipes", "Baby diapers", "Baby rash cream", "Baby nasal drops", "Baby syrup", "Formula milk", "Cotton buds",
    "Pregnancy test kit", "Sanitary pads", "Vaginal wash", "Menstrual cup",
    "Protein powder", "Whey protein", "Multivitamin tablets", "Omega-3 capsules", "Zinc tablets", "Electrolyte powder",
    "Surgical spirit", "Hydrogen peroxide", "Ear drops", "Eye drops", "Nasal spray", "Heat patch", "Cold patch", "BP monitor", "Urine test strips"
];

// Levenshtein Implementation
function levenshtein(a, b) {
    if (a.length === 0) return b.length;
    if (b.length === 0) return a.length;
    const matrix = [];
    for (let i = 0; i <= b.length; i++) matrix[i] = [i];
    for (let j = 0; j <= a.length; j++) matrix[0][j] = j;
    for (let i = 1; i <= b.length; i++) {
        for (let j = 1; j <= a.length; j++) {
            if (b.charAt(i - 1) === a.charAt(j - 1)) {
                matrix[i][j] = matrix[i - 1][j - 1];
            } else {
                matrix[i][j] = Math.min(matrix[i - 1][j - 1] + 1, Math.min(matrix[i][j - 1] + 1, matrix[i - 1][j] + 1));
            }
        }
    }
    return matrix[b.length][a.length];
}

const IMAGE_DIR = path.join(__dirname, 'public/images');
const RENAME_LOG = path.join(__dirname, 'rename_log.json');
const REVIEW_LIST = path.join(__dirname, 'needs_review.txt');

async function processImages() {
    // 1. Get all images
    let files;
    try {
        files = fs.readdirSync(IMAGE_DIR).filter(f => /\.(jpg|jpeg|png|webp)$/i.test(f));
    } catch (e) {
        console.error("Could not read image directory:", IMAGE_DIR);
        return;
    }

    console.log(`Found ${files.length} images. Processing...`);
    const renames = [];
    const reviews = [];

    const worker = await createWorker('eng'); // V5 simplified text

    try {
        for (const file of files) {
            console.log(`Scanning: ${file}...`);
            const filePath = path.join(IMAGE_DIR, file);

            // Skip already renamed files (heuristic)
            if (medicineList.some(m => file.toLowerCase().startsWith(m.toLowerCase().replace(/ /g, '-')))) {
                console.log(`Skipping likely already named file: ${file}`);
                continue;
            }

            const { data: { text } } = await worker.recognize(filePath);
            const cleanText = text.replace(/[^a-zA-Z0-9 ]/g, ' ').toLowerCase().trim();

            // Find best match
            let bestMatch = null;
            let bestDist = 100;

            // Heuristic: Check for exact substrings first (fast match)
            const subMatch = medicineList.find(m => cleanText.includes(m.toLowerCase()));
            if (subMatch) {
                bestMatch = subMatch;
                bestDist = 0;
            } else {
                // Fuzzy match against all words in OCR vs Medicine List
                // This is expensive O(N*M), optimize by splitting OCR text into lines/big-words
                const words = cleanText.split(/\s+/).filter(w => w.length > 3);

                for (const med of medicineList) {
                    const target = med.toLowerCase();
                    // Direct distance
                    const dist = levenshtein(cleanText, target);
                    if (dist < bestDist) { bestDist = dist; bestMatch = med; }

                    // Word-based (often OCR has noise around the name)
                    for (const w of words) {
                        const wDist = levenshtein(w, target);
                        if (wDist < bestDist) { bestDist = wDist; bestMatch = med; }
                    }
                }
            }

            // Threshold
            const threshold = 3; // Strict-ish
            if (bestMatch && bestDist <= threshold) {
                const newName = bestMatch.toLowerCase().replace(/ /g, '_') + path.extname(file);
                const newPath = path.join(IMAGE_DIR, newName);

                // Don't overwrite existing
                if (fs.existsSync(newPath) && newPath !== filePath) {
                    console.log(`Target ${newName} exists. Skipping rename.`);
                    reviews.push({ file, text: cleanText, reason: "Target file exists" });
                } else {
                    fs.renameSync(filePath, newPath);
                    renames.push({ old: file, new: newName, medicine: bestMatch });
                    console.log(`MATCH: ${file} -> ${newName} (${bestMatch})`);
                }
            } else {
                console.log(`NO MATCH: ${file} (Text: "${cleanText.substring(0, 20)}...")`);
                reviews.push({ file, text: cleanText });
            }
        }
    } catch (err) {
        console.error("Error during processing:", err);
    } finally {
        await worker.terminate();
    }

    fs.writeFileSync(RENAME_LOG, JSON.stringify(renames, null, 2));
    fs.writeFileSync(REVIEW_LIST, JSON.stringify(reviews, null, 2));

    console.log("Done.");
    console.log(`Renamed: ${renames.length}`);
    console.log(`Needs Review: ${reviews.length}`);
}

processImages();
