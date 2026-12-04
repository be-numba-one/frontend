// Satu-satunya pintu ke data. Halaman tidak perlu tahu sumbernya tiruan atau asli.
import { createHttpApi } from './http.js';
import * as mock from './mock.js';

const baseURL = import.meta.env.VITE_API_URL;

export const isMock = !baseURL;
export const api = isMock ? mock : createHttpApi(baseURL);
