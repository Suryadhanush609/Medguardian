import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const sourceDir = path.join(__dirname, '../propho/propho');
const targetDir = path.join(__dirname, 'public/images');

// Create target directory
if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
}

// Product IDs from store.ts (Sequence matches the array order in store.ts)
const productIds = [
    // Tablets
    'tab-1', 'tab-2', 'tab-3', 'tab-4', 'tab-5', 'tab-6', 'tab-7', 'tab-8', 'tab-9', 'tab-10',
    'tab-11', 'tab-12', 'tab-13', 'tab-14', 'tab-15', 'tab-16', 'tab-17', 'tab-18', 'tab-19',

    // Syrups
    'syr-1', 'syr-2', 'syr-3', 'syr-4', 'syr-5',

    // Injections
    'inj-1', 'inj-2', 'inj-3', 'inj-4',

    // Syringes
    'srg-1', 'srg-2', 'srg-3', 'srg-4',

    // Wounds
    'wnd-1', 'wnd-2', 'wnd-3', 'wnd-4', 'wnd-5', 'wnd-6',

    // PPE
    'ppe-1', 'ppe-2', 'ppe-3', 'ppe-4', 'ppe-5',

    // Diabetes
    'dia-1', 'dia-2', 'dia-3',

    // Baby
    'baby-1', 'baby-2', 'baby-3', 'baby-4',

    // Women
    'wom-1', 'wom-2', 'wom-3',

    // Supplements
    'sup-1', 'sup-2', 'sup-3',

    // Respiratory
    'resp-1', 'resp-2', 'resp-3',

    // Misc
    'misc-1', 'misc-2', 'misc-3'
];

try {
    const files = fs.readdirSync(sourceDir).filter(f => f.endsWith('.jpeg') || f.endsWith('.jpg'));
    console.log(`Found ${files.length} images.`);

    productIds.forEach((id, index) => {
        if (index < files.length) {
            const srcFile = path.join(sourceDir, files[index]);
            const destFile = path.join(targetDir, `${id}.jpg`);
            fs.copyFileSync(srcFile, destFile);
            console.log(`Copied ${files[index]} -> ${id}.jpg`);
        } else {
            console.warn(`No image available for ${id}`);
        }
    });
    console.log('Done!');
} catch (e) {
    console.error(e);
}
