// Configuración centralizada de las URLs de los backends.
// Los valores se toman de variables de entorno de Vite (deben empezar con VITE_)
// y se definen en los archivos .env / .env.production, o se inyectan como
// variables de entorno del contenedor/Deployment en Kubernetes.
//
// Si no están definidas, se usa localhost como fallback para desarrollo local.

export const VENTAS_API_URL =
  import.meta.env.VITE_VENTAS_API_URL || "http://localhost:8080/api/v1/ventas";

export const DESPACHOS_API_URL =
  import.meta.env.VITE_DESPACHOS_API_URL || "http://localhost:8081/api/v1/despachos";
