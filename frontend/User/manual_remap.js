import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const imagesDir = path.join(__dirname, 'public/images');

// Helper to copy
const copy = (srcId, destId) => {
    const src = path.join(imagesDir, `${srcId}.jpg`);
    const dest = path.join(imagesDir, `${destId}.jpg`);
    if (fs.existsSync(src)) {
        fs.copyFileSync(src, dest);
        console.log(`Copied content of ${srcId} to ${destId}`);
    } else {
        console.error(`Source ${srcId} not found`);
    }
};

// 1. Backup original tab-1 (Ibuprofen Image) and tab-3 (Omez Image)
// We use temp names heavily to avoid overwriting data we need.
copy('tab-1', 'temp_ibuprofen_img');
copy('tab-3', 'temp_omez_img');

// 2. Assign to correct targets
// Target: Ibuprofen (tab-3) <- Source: temp_ibuprofen_img
copy('temp_ibuprofen_img', 'tab-3');

// Target: Pantoprazole (tab-9) <- Source: temp_omez_img
copy('temp_omez_img', 'tab-9');

// 3. Mark the old incorrect sources
// tab-1 (Paracetamol) shouldn't have Ibuprofen. 
// We don't have the Paracetamol image identified yet, so let's check a few others.
// Based on file sizes, let's see if we can find a small matching file for Paracetamol?
// For now, we leave tab-1 as is (Ibuprofen image) but knowing it's wrong, OR we can try to guess.
// Let's swap Paracetamol with Dolo (tab-2) just to see? No, dangerous.

console.log('Swaps complete. Verify tab-3 is now Ibuprofen and tab-9 is now Omez.');
