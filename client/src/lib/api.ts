export const getApiUrl = (path: string) => {
  const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim();

  if (configuredBaseUrl) {
    return new URL(path, configuredBaseUrl).toString();
  }

  if (import.meta.env.PROD) {
    return new URL(path, "https://workplace-accident-flask-api.onrender.com").toString();
  }

  return new URL(path, window.location.origin).toString();
};
