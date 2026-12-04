export const ADMIN_TOKEN_KEY = 'cinta-laundry-admin-token';

let memoryToken = null;
const listeners = new Set();
let unauthorizedHandler = null;

function getStorage() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

function notifyAuthChange() {
  for (const listener of listeners) {
    listener();
  }
}

export function getAdminToken() {
  const storage = getStorage();
  if (storage) {
    try {
      const stored = storage.getItem(ADMIN_TOKEN_KEY);
      if (typeof stored === 'string' && stored.trim()) {
        return stored.trim();
      }
      return null;
    } catch {
      // Lanjut memakai penyimpanan memori jika localStorage diblokir.
    }
  }
  return memoryToken;
}

export function setAdminToken(token) {
  const cleanToken = typeof token === 'string' ? token.trim() : '';
  if (!cleanToken) {
    clearAdminToken();
    return;
  }

  memoryToken = cleanToken;
  const storage = getStorage();
  if (storage) {
    try {
      storage.setItem(ADMIN_TOKEN_KEY, cleanToken);
    } catch {
      // Cukup simpan di memori jika localStorage tidak tersedia.
    }
  }
  notifyAuthChange();
}

export function clearAdminToken() {
  memoryToken = null;
  const storage = getStorage();
  if (storage) {
    try {
      storage.removeItem(ADMIN_TOKEN_KEY);
    } catch {
      // Abaikan kegagalan penghapusan jika localStorage tidak tersedia.
    }
  }
  notifyAuthChange();
}

export function isAdminLoggedIn() {
  return Boolean(getAdminToken());
}

export function subscribeAdminAuth(listener) {
  listeners.add(listener);

  const onStorage = (event) => {
    if (!event || event.key === null || event.key === ADMIN_TOKEN_KEY) {
      listener();
    }
  };

  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('storage', onStorage);
  }

  return () => {
    listeners.delete(listener);
    if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
      window.removeEventListener('storage', onStorage);
    }
  };
}

export function registerUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
  return () => {
    if (unauthorizedHandler === handler) {
      unauthorizedHandler = null;
    }
  };
}

export function handleUnauthorizedRedirect() {
  if (typeof unauthorizedHandler === 'function') {
    unauthorizedHandler();
    return;
  }

  if (
    typeof window !== 'undefined' &&
    window.location &&
    window.location.pathname !== '/admin/login'
  ) {
    window.location.assign('/admin/login');
  }
}

export function validateLoginInput({ username = '', password = '' } = {}) {
  const cleanUsername = typeof username === 'string' ? username.trim() : '';
  const rawPassword = typeof password === 'string' ? password : '';

  if (!cleanUsername || !rawPassword.trim()) {
    return { error: 'Username dan password wajib diisi.' };
  }

  return { value: { username: cleanUsername, password: rawPassword } };
}

export async function submitAdminLogin({ username, password, apiClient, navigate }) {
  const checked = validateLoginInput({ username, password });
  if (checked.error) {
    return { ok: false, error: checked.error };
  }

  try {
    const result = await apiClient.login(checked.value);
    if (typeof result?.token !== 'string' || !result.token.trim()) {
      return { ok: false, error: 'Respons login tidak memuat token yang valid.' };
    }
    setAdminToken(result.token);
    navigate?.('/admin', { replace: true });
    return { ok: true, token: result.token };
  } catch (failure) {
    return {
      ok: false,
      error: failure?.message || 'Gagal masuk. Periksa kembali username dan password Anda.',
    };
  }
}

export function logoutAdmin(navigate) {
  clearAdminToken();
  navigate?.('/admin/login', { replace: true });
}

export function applyOrderStatusUpdate(orders, id, updated) {
  return orders.map((order) => (order.id === id ? { ...order, ...updated } : order));
}

export function formatOrderTime(value) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';

  return `${new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(date)} WIB`;
}
