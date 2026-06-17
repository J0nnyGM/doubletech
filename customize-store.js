// customize-store.js
const fs = require('fs');
const path = require('path');

// Valores por defecto iniciales (los que están quemados en el código de la plantilla genérica)
const DEFAULTS = {
    companyName: "NombreEmpresa",
    domain: "tuempresa.com",
    logoUrl: "/img/logo.webp",
    phone1: "+573000000000",
    phone2: "+573000000001",
    email: "soporte@tuempresa.com",
    address: "Calle Ficticia #123, Medellín, Colombia",
    facebookUrl: "https://www.facebook.com/tuempresa",
    instagramUrl: "https://www.instagram.com/tuempresa",
    tiktokUrl: "https://www.tiktok.com/@tuempresa"
};

const stateFilePath = path.join(__dirname, '.last-customization.json');

// 1. Obtener la última personalización aplicada para saber qué buscar
let lastConfig = { ...DEFAULTS };
if (fs.existsSync(stateFilePath)) {
    try {
        lastConfig = JSON.parse(fs.readFileSync(stateFilePath, 'utf8'));
    } catch (e) {
        console.warn("No se pudo leer el archivo de estado de personalización anterior, usando valores por defecto.");
    }
}

// 2. Leer la nueva configuración desde public/js/store-config.js
const configPath = path.join(__dirname, 'public/js/store-config.js');
if (!fs.existsSync(configPath)) {
    console.error("Error: No se encuentra el archivo public/js/store-config.js");
    process.exit(1);
}

const configContent = fs.readFileSync(configPath, 'utf8');
const cleanContent = configContent.replace('export const STORE_CONFIG =', 'const STORE_CONFIG =') + '\n\nSTORE_CONFIG;';
let newConfig;
try {
    newConfig = eval(cleanContent);
} catch (e) {
    console.error("Error al evaluar el archivo store-config.js:", e);
    process.exit(1);
}

// 3. Helper para obtener todos los archivos HTML recursivamente
function getHtmlFiles(dir, files = []) {
    const list = fs.readdirSync(dir);
    for (const file of list) {
        const filePath = path.join(dir, file);
        const stat = fs.statSync(filePath);
        if (stat.isDirectory()) {
            if (file !== 'node_modules' && file !== '.git' && file !== '.firebase') {
                getHtmlFiles(filePath, files);
            }
        } else if (filePath.endsWith('.html')) {
            files.push(filePath);
        }
    }
    return files;
}

const htmlFiles = getHtmlFiles(path.join(__dirname, 'public'));

console.log(`Buscando y actualizando ${htmlFiles.length} archivos HTML...`);

// Helper para limpiar números de teléfono para wa.me
function cleanPhone(phone) {
    return phone.replace(/\+/g, '').replace(/\s/g, '').replace(/-/g, '');
}

// 4. Procesar y reemplazar valores en cada archivo HTML
let modifiedCount = 0;

htmlFiles.forEach(filePath => {
    let content = fs.readFileSync(filePath, 'utf8');
    let originalContent = content;

    // A. Reemplazar logoUrl (y variantes relativas como ../img/logo.webp)
    const logoRegex = new RegExp(`(\\.\\.)?${escapeRegExp(lastConfig.logoUrl)}`, 'g');
    content = content.replace(logoRegex, newConfig.logoUrl);

    // B. Reemplazar enlaces de redes sociales
    // Facebook
    const fbRegex = new RegExp(escapeRegExp(lastConfig.facebookUrl.replace(/\/$/, '')), 'g');
    content = content.replace(fbRegex, newConfig.facebookUrl.replace(/\/$/, ''));
    // Instagram
    const igRegex = new RegExp(escapeRegExp(lastConfig.instagramUrl.replace(/\/$/, '')), 'g');
    content = content.replace(igRegex, newConfig.instagramUrl.replace(/\/$/, ''));
    // TikTok
    const ttRegex = new RegExp(escapeRegExp(lastConfig.tiktokUrl.replace(/\/$/, '')), 'g');
    content = content.replace(ttRegex, newConfig.tiktokUrl.replace(/\/$/, ''));

    // C. Reemplazar correos electrónicos
    const emailRegex = new RegExp(escapeRegExp(lastConfig.email), 'g');
    content = content.replace(emailRegex, newConfig.email);

    // D. Reemplazar direcciones
    // Manejar direcciones con y sin espacios cerca de guiones
    const addressRegex = new RegExp(escapeRegExp(lastConfig.address).replace(/\\-\s\\*/, '\\s*-\\s*'), 'g');
    content = content.replace(addressRegex, newConfig.address);
    // Para direcciones abreviadas o cortadas quemadas en el pie de página
    const shortAddressLast = lastConfig.address.split(',')[0];
    const shortAddressNew = newConfig.address.split(',')[0];
    content = content.replace(new RegExp(escapeRegExp(shortAddressLast), 'g'), shortAddressNew);

    // E. Reemplazar teléfonos
    const cleanLastP1 = cleanPhone(lastConfig.phone1);
    const cleanNewP1 = cleanPhone(newConfig.phone1);
    const cleanLastP2 = cleanPhone(lastConfig.phone2);
    const cleanNewP2 = cleanPhone(newConfig.phone2);

    // Reemplazos de WhatsApp Ventas Principal
    content = content.replace(new RegExp(escapeRegExp(cleanLastP1), 'g'), cleanNewP1);
    content = content.replace(new RegExp(escapeRegExp(lastConfig.phone1), 'g'), newConfig.phone1);

    // Reemplazos de WhatsApp Ventas Especiales / Soporte
    content = content.replace(new RegExp(escapeRegExp(cleanLastP2), 'g'), cleanNewP2);
    content = content.replace(new RegExp(escapeRegExp(lastConfig.phone2), 'g'), newConfig.phone2);
    // Teléfonos formateados con espacios (como '319 627 6426')
    const formattedLastP2 = lastConfig.phone2.replace(/\+/g, '').replace(/(\d{3})(\d{3})(\d{4})/, '$1 $2 $3');
    const formattedNewP2 = newConfig.phone2.replace(/\+/g, '').replace(/(\d{3})(\d{3})(\d{4})/, '$1 $2 $3');
    content = content.replace(new RegExp(escapeRegExp(formattedLastP2), 'g'), formattedNewP2);

    // F. Reemplazar dominios canonical (ej: mismartech.com -> minuevodominio.com)
    if (lastConfig.domain && newConfig.domain) {
        content = content.replace(new RegExp(escapeRegExp(lastConfig.domain), 'gi'), newConfig.domain);
    }

    // G. Reemplazar prefijos de caché y variables (ej: mismartech -> minuevatienda)
    const cleanLastCompany = lastConfig.companyName.toLowerCase().replace(/\s/g, '');
    const cleanNewCompany = newConfig.companyName.toLowerCase().replace(/\s/g, '');
    content = content.replace(new RegExp(escapeRegExp(cleanLastCompany), 'g'), cleanNewCompany);

    // H. Reemplazar nombres de la empresa (MiSmartech, Mi Smartech, Smartech)
    // Se hace de forma insensible a mayúsculas/minúsculas para no dejar rastros
    content = content.replace(new RegExp(escapeRegExp(lastConfig.companyName), 'gi'), newConfig.companyName);
    
    // Variación con espacio "Mi Smartech" -> "Mi Nueva Marca"
    const spacedLastName = lastConfig.companyName.replace(/([a-z])([A-Z])/g, '$1 $2');
    const spacedNewName = newConfig.companyName.replace(/([a-z])([A-Z])/g, '$1 $2');
    content = content.replace(new RegExp(escapeRegExp(spacedLastName), 'gi'), spacedNewName);

    // Variación corta "Smartech" -> "Nueva Marca"
    const shortLastName = lastConfig.companyName.replace("Mi", "");
    const shortNewName = newConfig.companyName.replace("Mi", "");
    content = content.replace(new RegExp(`\\b${escapeRegExp(shortLastName)}\\b`, 'gi'), shortNewName);

    if (content !== originalContent) {
        fs.writeFileSync(filePath, content, 'utf8');
        modifiedCount++;
    }
});

// 5. Guardar el nuevo estado para futuras ejecuciones
fs.writeFileSync(stateFilePath, JSON.stringify(newConfig, null, 4), 'utf8');

console.log(`¡Completado! Se modificaron ${modifiedCount} archivos HTML.`);

function escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
