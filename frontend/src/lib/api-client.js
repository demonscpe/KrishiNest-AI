export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") || "http://127.0.0.1:8000";
export class ApiError extends Error {
    status;
    code;
    details;
    constructor(status, code, message, details) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.code = code;
        this.details = details;
    }
}
const TOKEN_STORAGE_KEY = "krishinest_ai_auth_tokens";
export function getStoredTokens() {
    if (typeof window === "undefined")
        return null;
    try {
        const raw = window.localStorage.getItem(TOKEN_STORAGE_KEY);
        if (!raw)
            return null;
        return JSON.parse(raw);
    }
    catch {
        return null;
    }
}
export function setStoredTokens(tokens) {
    if (typeof window === "undefined")
        return;
    if (!tokens) {
        window.localStorage.removeItem(TOKEN_STORAGE_KEY);
        window.dispatchEvent(new Event("krishinest:session-cleared"));
        return;
    }
    const stored = { ...tokens };
    if (stored.expires_in && !stored.expires_at) stored.expires_at = Date.now() + stored.expires_in * 1000;
    window.localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(stored));
}
let refreshInFlight = null;
async function refreshSession() {
    const original = getStoredTokens();
    if (!original?.refresh_token) throw new ApiError(401, "authentication_required", "Please sign in to continue.");
    if (refreshInFlight?.token === original.refresh_token) return refreshInFlight.promise;
    const flight = { token: original.refresh_token, promise: null };
    flight.promise = (async () => {
        let response;
        try {
            response = await fetch(`${API_BASE_URL}/api/v1/auth/refresh`, {
                method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ refresh_token: original.refresh_token }),
            });
        } catch {
            throw new ApiError(0, "network_error", "Unable to reach the authentication server.");
        }
        const body = await response.json().catch(() => null);
        if (!response.ok) {
            if (response.status === 401 && getStoredTokens()?.refresh_token === original.refresh_token) setStoredTokens(null);
            throw new ApiError(response.status, body?.error?.code || "refresh_failed", body?.error?.message || "Unable to refresh your session.");
        }
        if (getStoredTokens()?.refresh_token !== original.refresh_token) throw new ApiError(401, "session_changed", "Your session has changed. Please sign in again.");
        if (body.uid !== original.uid) { setStoredTokens(null); throw new ApiError(401, "session_changed", "Your session has changed. Please sign in again."); }
        const next = { ...original, ...body, expires_at: Date.now() + body.expires_in * 1000 };
        setStoredTokens(next);
        return next;
    })().finally(() => { if (refreshInFlight === flight) refreshInFlight = null; });
    refreshInFlight = flight;
    return flight.promise;
}
async function request(path, options = {}) {
    const { requireAuth = false, headers, ...init } = options;
    let tokens = getStoredTokens();
    if (requireAuth && tokens?.refresh_token && tokens.expires_at && tokens.expires_at <= Date.now() + 30000) {
        tokens = await refreshSession();
    }
    const mergedHeaders = new Headers(headers);
    if (!mergedHeaders.has("Content-Type") && init.body) {
        mergedHeaders.set("Content-Type", "application/json");
    }
    if (requireAuth) {
        if (!tokens?.id_token) {
            throw new ApiError(401, "authentication_required", "Please sign in to continue.");
        }
        mergedHeaders.set("Authorization", `Bearer ${tokens.id_token}`);
    }
    let response;
    try {
        response = await fetch(`${API_BASE_URL}${path}`, {
            ...init,
            headers: mergedHeaders,
        });
    }
    catch {
        throw new ApiError(0, "network_error", `Unable to reach FastAPI backend at ${API_BASE_URL}. Confirm the backend server is running.`);
    }
    if (response.status === 401 && requireAuth && tokens?.refresh_token) {
        const current = getStoredTokens();
        if (!current || current.uid !== tokens.uid) throw new ApiError(401, "session_changed", "Your session has changed. Please sign in again.");
        const refreshed = current.id_token !== tokens.id_token ? current : await refreshSession();
        tokens = refreshed;
        mergedHeaders.set("Authorization", `Bearer ${refreshed.id_token}`);
        try { response = await fetch(`${API_BASE_URL}${path}`, { ...init, headers: mergedHeaders }); }
        catch { throw new ApiError(0, "network_error", "Unable to reach the backend server."); }
    }
    if (response.status === 204) {
        return undefined;
    }
    let body = null;
    const contentType = response.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
        body = await response.json().catch(() => null);
    }
    if (!response.ok) {
        const envelope = body;
        const code = envelope?.error?.code || `http_${response.status}`;
        const message = envelope?.error?.message ||
            `Request failed with status ${response.status}.`;
        if (response.status === 401 && requireAuth && getStoredTokens()?.id_token === tokens?.id_token) {
            // Clear stale token on explicit unauthorized responses
            setStoredTokens(null);
        }
        throw new ApiError(response.status, code, message, envelope?.error?.details);
    }
    return body;
}
export const apiClient = {
    healthLive: (signal) => request("/health/live", { signal }),
    healthReady: (signal) => request("/health/ready", { signal }),
    register: (payload) => request("/api/v1/auth/register", {
        method: "POST",
        body: JSON.stringify(payload),
    }),
    login: (payload) => request("/api/v1/auth/login", {
        method: "POST",
        body: JSON.stringify(payload),
    }),
    requestEmailChange: (payload) => request("/api/v1/auth/change-email", { method: "POST", requireAuth: true, body: JSON.stringify(payload) }),
    changePassword: (payload) => request("/api/v1/auth/change-password", { method: "POST", requireAuth: true, body: JSON.stringify(payload) }),
    passwordReset: (payload) => request("/api/v1/auth/password-reset", {
        method: "POST",
        body: JSON.stringify(payload),
    }),
    authMe: (signal) => request("/api/v1/auth/me", { requireAuth: true, signal }),
    getMyProfile: (signal) => request("/api/v1/users/me", { requireAuth: true, signal }),
    createMyProfile: (payload) => request("/api/v1/users/me", {
        method: "POST",
        requireAuth: true,
        body: JSON.stringify(payload),
    }),
    updateMyProfile: (payload) => request("/api/v1/users/me", {
        method: "PATCH",
        requireAuth: true,
        body: JSON.stringify(payload),
    }),
    listNurserySheds: () => request("/api/v1/nursery/sheds", { requireAuth: true }),
    listSeedLots: () => request("/api/v1/nursery/seeds", { requireAuth: true }),
    createSeedLot: (payload) => request("/api/v1/nursery/seeds", { method: "POST", requireAuth: true, body: JSON.stringify(payload) }),
    updateSeedLot: (id, payload) => request(`/api/v1/nursery/seeds/${encodeURIComponent(id)}`, { method: "PUT", requireAuth: true, body: JSON.stringify(payload) }),
    deleteSeedLot: (id, revision) => request(`/api/v1/nursery/seeds/${encodeURIComponent(id)}?revision=${encodeURIComponent(revision)}`, { method: "DELETE", requireAuth: true }),
    createNurseryShed: (payload) => request("/api/v1/nursery/sheds", { method: "POST", requireAuth: true, body: JSON.stringify(payload) }),
    updateNurseryShed: (id, payload) => request(`/api/v1/nursery/sheds/${encodeURIComponent(id)}`, { method: "PUT", requireAuth: true, body: JSON.stringify(payload) }),
    nurserySpeech: (payload) => request("/api/v1/nursery-assistant/speech", { method: "POST", requireAuth: true, body: JSON.stringify(payload) }),
    askNurseryAssistant: (payload) => request("/api/v1/nursery-assistant", { method: "POST", requireAuth: true, body: JSON.stringify(payload) }),
    assessQuality: (payload) => request("/api/v1/quality/assess", { method: "POST", requireAuth: true, body: JSON.stringify(payload) }),
    farmerAccess: () => request("/api/v1/farmer/access", { requireAuth: true }),
    listFarmerFields: () => request("/api/v1/farmer/fields", { requireAuth: true }),
    createFarmerField: (payload) => request("/api/v1/farmer/fields", { method: "POST", requireAuth: true, body: JSON.stringify(payload) }),
    updateFarmerField: (id, payload) => request(`/api/v1/farmer/fields/${encodeURIComponent(id)}`, { method: "PUT", requireAuth: true, body: JSON.stringify(payload) }),
    listFarmerPlots: () => request("/api/v1/farmer/plots", { requireAuth: true }),
    createFarmerPlot: (payload) => request("/api/v1/farmer/plots", { method: "POST", requireAuth: true, body: JSON.stringify(payload) }),
    updateFarmerPlot: (id, payload) => request(`/api/v1/farmer/plots/${encodeURIComponent(id)}`, { method: "PUT", requireAuth: true, body: JSON.stringify(payload) }),
    deleteFarmerPlot: (id, revision) => request(`/api/v1/farmer/plots/${encodeURIComponent(id)}?revision=${encodeURIComponent(revision)}`, { method: "DELETE", requireAuth: true }),
    listFarmerCrops: () => request("/api/v1/farmer/crops", { requireAuth: true }),
    createFarmerCrop: (payload) => request("/api/v1/farmer/crops", { method: "POST", requireAuth: true, body: JSON.stringify(payload) }),
    updateFarmerCrop: (id, payload) => request(`/api/v1/farmer/crops/${encodeURIComponent(id)}`, { method: "PUT", requireAuth: true, body: JSON.stringify(payload) }),
    deleteFarmerCrop: (id, revision) => request(`/api/v1/farmer/crops/${encodeURIComponent(id)}?revision=${encodeURIComponent(revision)}`, { method: "DELETE", requireAuth: true }),
    listFarmerCropTimeline: (id) => request(`/api/v1/farmer/crops/${encodeURIComponent(id)}/timeline`, { requireAuth: true }),
    addFarmerCropTimeline: (id, payload) => request(`/api/v1/farmer/crops/${encodeURIComponent(id)}/timeline`, { method: "POST", requireAuth: true, body: JSON.stringify(payload) }),
    listFarmerCropHistory: (id) => request(`/api/v1/farmer/crops/${encodeURIComponent(id)}/history`, { requireAuth: true }),
    scanPlant: (payload) => request("/api/v1/plant-scan", { method: "POST", requireAuth: true, body: JSON.stringify(payload) }),
    getIrrigationPlan: (shedId) => request(`/api/v1/nursery/sheds/${encodeURIComponent(shedId)}/irrigation`, { requireAuth: true }),
    saveIrrigationPlan: (shedId, payload) => request(`/api/v1/nursery/sheds/${encodeURIComponent(shedId)}/irrigation`, { method: "PUT", requireAuth: true, body: JSON.stringify(payload) }),
    getNurseryLayout: () => request("/api/v1/nursery/layout", { requireAuth: true }),
    saveNurseryLayout: (payload) => request("/api/v1/nursery/layout", { method: "PUT", requireAuth: true, body: JSON.stringify(payload) }),
    listMarketplaceOrders: () => request("/api/v1/marketplace/orders", { requireAuth: true }),
    createMarketplaceOrder: (payload) => request("/api/v1/marketplace/orders", { method: "POST", requireAuth: true, body: JSON.stringify(payload) }),
    updateMarketplaceOrder: (id, status) => request(`/api/v1/marketplace/orders/${encodeURIComponent(id)}`, { method: "PATCH", requireAuth: true, body: JSON.stringify({ status }) }),
    listPlantRequests: () => request("/api/v1/marketplace/plant-requests", { requireAuth: true }),
    listPlantRequestNurseries: () => request("/api/v1/marketplace/plant-requests/nurseries"),
    createPlantRequest: (payload) => request("/api/v1/marketplace/plant-requests", { method: "POST", requireAuth: true, body: JSON.stringify(payload) }),
    updatePlantRequest: (id, payload) => request(`/api/v1/marketplace/plant-requests/${encodeURIComponent(id)}`, { method: "PATCH", requireAuth: true, body: JSON.stringify(payload) }),
    getPlantRequestPhotoUrl: (requestId, fileId) => request(`/api/v1/marketplace/plant-requests/${encodeURIComponent(requestId)}/photos/${encodeURIComponent(fileId)}`, { requireAuth: true }),
    listMarketplace: () => request("/api/v1/marketplace/listings"),
    listPublicNurseries: () => request("/api/v1/marketplace/nurseries"),
    listMyListings: () => request("/api/v1/marketplace/my-listings", { requireAuth: true }),
    saveMarketplaceListing: (payload) => request("/api/v1/marketplace/my-listings", { method: "PUT", requireAuth: true, body: JSON.stringify(payload) }),
    setMarketplaceVisibility: (batchId, published) => request(`/api/v1/marketplace/my-listings/${encodeURIComponent(batchId)}`, { method: "PATCH", requireAuth: true, body: JSON.stringify({ published }) }),
    deleteMarketplaceListing: (batchId) => request(`/api/v1/marketplace/my-listings/${encodeURIComponent(batchId)}`, { method: "DELETE", requireAuth: true }),
    listNurseryBatches: () => request("/api/v1/nursery/batches", { requireAuth: true }),
    createNurseryBatch: (payload) => request("/api/v1/nursery/batches", { method: "POST", requireAuth: true, body: JSON.stringify(payload) }),
    deleteNurseryShed: (id, batchIds = null) => request(`/api/v1/nursery/sheds/${encodeURIComponent(id)}${batchIds ? `?delete_batches=true&expected_batch_ids=${encodeURIComponent(batchIds.join(","))}` : ""}`, { method: "DELETE", requireAuth: true }),
    deleteNurseryBatch: (id) => request(`/api/v1/nursery/batches/${encodeURIComponent(id)}`, { method: "DELETE", requireAuth: true }),
    updateNurseryBatch: (id, payload) => request(`/api/v1/nursery/batches/${encodeURIComponent(id)}`, { method: "PUT", requireAuth: true, body: JSON.stringify(payload) }),
    nurseryBatchHistory: (id) => request(`/api/v1/nursery/batches/${encodeURIComponent(id)}/history`, { requireAuth: true }),
    listNurseryOrders: () => request("/api/v1/nursery/orders", { requireAuth: true }),
    createNurseryOrder: (payload) => request("/api/v1/nursery/orders", { method: "POST", requireAuth: true, body: JSON.stringify(payload) }),
    fulfillNurseryOrder: (id) => request(`/api/v1/nursery/orders/${encodeURIComponent(id)}/fulfill`, { method: "POST", requireAuth: true }),
    listNurseryIssues: () => request("/api/v1/nursery/issues", { requireAuth: true }),
    createNurseryIssue: (payload) => request("/api/v1/nursery/issues", { method: "POST", requireAuth: true, body: JSON.stringify(payload) }),
    updateNurseryIssue: (id, payload) => request(`/api/v1/nursery/issues/${encodeURIComponent(id)}`, { method: "PUT", requireAuth: true, body: JSON.stringify(payload) }),
    createUploadSession: (payload) => request("/api/v1/files/upload-sessions", {
        method: "POST",
        requireAuth: true,
        body: JSON.stringify(payload),
    }),
    completeUpload: (sessionId) => request(`/api/v1/files/upload-sessions/${sessionId}/complete`, {
        method: "POST",
        requireAuth: true,
    }),
    getDownloadUrl: (fileId) => request(`/api/v1/files/${fileId}/download-url`, {
        requireAuth: true,
    }),
    deleteFile: (fileId) => request(`/api/v1/files/${fileId}`, {
        method: "DELETE",
        requireAuth: true,
    }),
};
export async function uploadFileViaBackend(bucket, file, onProgress) {
    onProgress?.(10);
    const intent = await apiClient.createUploadSession({
        bucket,
        file_name: file.name,
        content_type: file.type || "application/octet-stream",
        size_bytes: file.size,
    });
    onProgress?.(40);
    let uploadResponse;
    try {
        uploadResponse = await fetch(intent.signed_url, {
            method: "PUT",
            headers: { "Content-Type": file.type || "application/octet-stream" },
            body: file,
        });
    } catch {
        throw new ApiError(0, "storage_unavailable", "Unable to reach photo storage. Please check your connection and try again.");
    }
    if (!uploadResponse.ok) {
        throw new ApiError(uploadResponse.status, "storage_upload_failed", "Uploading file bytes to object storage failed.");
    }
    onProgress?.(80);
    const metadata = await apiClient.completeUpload(intent.upload_session_id);
    onProgress?.(100);
    return metadata;
}
