const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const API_KEY = import.meta.env.VITE_GOOGLE_API_KEY;
const PROJECT_NUMBER = import.meta.env.VITE_GOOGLE_PROJECT_NUMBER;

const GOOGLE_SCOPE = 'https://www.googleapis.com/auth/drive.file';

// Cargar los scripts oficiales de Google
const loadScript = (id, src) => {
    return new Promise((resolve, reject) => {
        const existingScript = document.getElementById(id);

        if (existingScript) {
            if (existingScript.dataset.loaded === 'true') {
                resolve();
                return;
            }

            existingScript.addEventListener('load', resolve, { once: true });
            existingScript.addEventListener('error', reject, { once: true });
            return;
        }

        const script = document.createElement('script');

        script.id = id;
        script.src = src;
        script.async = true;

        script.onload = () => {
            script.dataset.loaded = 'true';
            resolve();
        };

        script.onerror = () => {
            reject(new Error('No se pudo cargar Google.'));
        };

        document.body.appendChild(script);
    });
};

// Preparar Google Picker y Google Identity Services
const initializeGoogle = async () => {
    await Promise.all([
        loadScript('google-api-script', 'https://apis.google.com/js/api.js'),
        loadScript(
            'google-identity-script',
            'https://accounts.google.com/gsi/client',
        ),
    ]);

    await new Promise((resolve, reject) => {
        window.gapi.load('picker', {
            callback: resolve,
            onerror: () =>
                reject(new Error('No se pudo cargar Google Picker.')),
        });
    });
};

// Solicitar permiso de acceso a Google Drive
const getAccessToken = () => {
    return new Promise((resolve, reject) => {
        const tokenClient = window.google.accounts.oauth2.initTokenClient({
            client_id: CLIENT_ID,
            scope: GOOGLE_SCOPE,

            callback: (response) => {
                if (response.error) {
                    reject(
                        new Error('No se pudo autorizar el acceso a Drive.'),
                    );
                    return;
                }

                resolve(response.access_token);
            },

            error_callback: () => {
                reject(new Error('Se canceló la autorización de Google.'));
            },
        });

        tokenClient.requestAccessToken({
            prompt: '',
        });
    });
};

// Abrir el selector de imágenes de Google Drive
const openPicker = (accessToken) => {
    return new Promise((resolve) => {
        const view = new window.google.picker.View(
            window.google.picker.ViewId.DOCS,
        );

        view.setMimeTypes('image/jpeg,image/png,image/webp');

        const picker = new window.google.picker.PickerBuilder()
            .setDeveloperKey(API_KEY)
            .setAppId(PROJECT_NUMBER)
            .setOAuthToken(accessToken)
            .setOrigin(window.location.origin)
            .addView(view)
            .enableFeature(window.google.picker.Feature.MULTISELECT_ENABLED)
            .setCallback((data) => {
                if (data.action === window.google.picker.Action.PICKED) {
                    resolve(data.docs);
                }

                if (data.action === window.google.picker.Action.CANCEL) {
                    resolve([]);
                }
            })
            .build();

        picker.setVisible(true);
    });
};

// Descargar una imagen seleccionada y convertirla en File
const downloadDriveImage = async (document, accessToken) => {
    const response = await fetch(
        `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(
            document.id,
        )}?alt=media`,
        {
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        },
    );

    if (!response.ok) {
        throw new Error(`No se pudo descargar ${document.name}.`);
    }

    const blob = await response.blob();

    return new File([blob], document.name, {
        type: document.mimeType,
    });
};

// Función principal: seleccionar imágenes desde Drive
export const selectImagesFromDrive = async () => {
    if (!CLIENT_ID || !API_KEY || !PROJECT_NUMBER) {
        throw new Error(
            'Faltan las credenciales de Google en el archivo .env.',
        );
    }

    await initializeGoogle();

    const accessToken = await getAccessToken();

    const selectedDocuments = await openPicker(accessToken);

    if (!selectedDocuments.length) {
        return [];
    }

    if (selectedDocuments.length > 5) {
        throw new Error('Podés seleccionar un máximo de 5 imágenes.');
    }

    const files = await Promise.all(
        selectedDocuments.map((document) =>
            downloadDriveImage(document, accessToken),
        ),
    );

    return files;
};
