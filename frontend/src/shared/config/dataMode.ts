export type DataMode = 'mock' | 'api';

const configuredMode = import.meta.env.VITE_DATA_MODE;

if (configuredMode && configuredMode !== 'mock' && configuredMode !== 'api') {
  throw new Error(`VITE_DATA_MODE invalide: "${configuredMode}". Valeurs admises: mock, api.`);
}

export const dataMode: DataMode = configuredMode ?? 'mock';
