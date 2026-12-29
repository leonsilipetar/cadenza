const API_BASE_URL = "https://api.cadenza.com.hr";

async function apiRequest(path, options = {}) {
    const token = localStorage.getItem("cadenza_token");

    const headers = {
        ...options.headers,
    };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    if (options.body && !(options.body instanceof FormData)) {
        headers["Content-Type"] = "application/json";
    }

    const response = await fetch(`${API_BASE_URL}${path}`, {
        ...options,
        headers,
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || "Došlo je do pogreške prilikom dohvaćanja tokena za autorizaciju.");
    }

    return data;
}

async function login(email, password) {
    const data = await apiRequest("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
    });

    localStorage.setItem("cadenza_token", data.token);
    return data.user;
}

async function getCurrentUser() {
    const token = localStorage.getItem("cadenza_token");

    if (!token) {
        return null;
    }

    try {
        return await apiRequest("/api/auth/me");
    } catch {
        localStorage.removeItem("cadenza_token");
        return null;
    }
}

function logout() {
    localStorage.removeItem("cadenza_token");
}