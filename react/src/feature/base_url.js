const base_url =
  import.meta.env.VITE_APP_ENV == "PRODUCTION"
    ? import.meta.env.VITE_API_PRODUCTION
    : import.meta.env.VITE_API_DEVELOPMENT;

export default base_url;
