// public/js/store-config.js
export const STORE_CONFIG = {
    companyName: "NombreEmpresa",
    domain: "tuempresa.com", // Dominio principal para SEO y enlaces canonical
    logoUrl: "/img/logo.webp",
    phone1: "+573000000000", // WhatsApp Ventas Principal
    phone2: "+573000000001", // WhatsApp Ventas Especializadas / Soporte
    email: "soporte@tuempresa.com",
    address: "Calle Ficticia #123, Medellín, Colombia",
    nit: "900.000.000-1",
    slogan: "Tu tienda de confianza",
    addiAllySlug: "tuempresa-ecommerce",
    facebookUrl: "https://www.facebook.com/tuempresa",
    instagramUrl: "https://www.instagram.com/tuempresa",
    tiktokUrl: "https://www.tiktok.com/@tuempresa",
    gaMeasurementId: "",  // ID de Google Analytics 4 (ej: G-XXXXXXXXXX)
    gtmId: "",            // ID de Google Tag Manager (ej: GTM-XXXXXXX)
    metaPixelId: "",      // ID del Píxel de Meta (ej: 123456789012345)
    googleAdsId: "",      // ID de Conversión de Google Ads (ej: AW-123456789)
    googleAdsLabel: "",   // Etiqueta de Conversión de Google Ads (ej: AbC-dEfGhIjKlM)
    colors: {
        primary: "#2563EB",       // Azul genérico como color principal
        primaryHover: "#1D4ED8",  // Azul oscuro para hovers
        text: "#0F0F0F",          // Texto oscuro
        secondaryBg: "#E6E6E6",   // Fondo gris claro
        mainBg: "#FFFFFF"         // Fondo blanco
    },
    paymentAccounts: {
        bancolombia: {
            holder: "Nombre Empresa SAS",
            nit: "900.000.000-1",
            number: "245-000000-00",
            type: "Ahorros"
        },
        nequi: {
            holder: "Nombre Representante",
            number: "3000000001"
        }
    }
};
