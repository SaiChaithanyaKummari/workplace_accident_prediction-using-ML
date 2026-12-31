export const getApiUrl = (path: string) => {
  const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim();

  if (configuredBaseUrl) {
    return new URL(path, configuredBaseUrl).toString();
  }

  return new URL(path, window.location.origin).toString();
};
