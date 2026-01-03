import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
    en: {
        translation: {
            "welcome": "Welcome to VMS",
            "vehicle.status.active": "Active",
            "vehicle.status.maintenance": "Maintenance",
            "vehicle.status.inactive": "Inactive",
            "vehicle.status.sold": "Sold"
        }
    },
    id: {
        translation: {
            "welcome": "Selamat Datang di VMS",
            "vehicle.status.active": "Aktif",
            "vehicle.status.maintenance": "Perbaikan",
            "vehicle.status.inactive": "Non-Aktif",
            "vehicle.status.sold": "Terjual"
        }
    }
};

i18n
    .use(initReactI18next)
    .init({
        resources,
        lng: "id",
        fallbackLng: "en",
        interpolation: {
            escapeValue: false
        }
    });

export default i18n;
