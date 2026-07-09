# Pipeline CI/CD — Proyecto Despacho (Ventas + Despachos + Frontend)

Este repo despliega automáticamente 3 servicios a un clúster EKS cada vez que
se hace push a `main`: `ventas-backend`, `despachos-backend` y `front-despacho`.

## 1. Prerrequisitos en AWS (hacer una sola vez, manualmente)

- Crear 3 repositorios en **ECR**: `ventas-backend`, `despachos-backend`, `front-despacho`.
- Tener el clúster **EKS** ya creado (con su node group operativo).
- Tener el **Metrics Server** instalado en el clúster (necesario para que el HPA funcione).

## 2. Secrets a configurar en GitHub

Ve a **Settings → Secrets and variables → Actions → New repository secret** y crea:

| Secret | Descripción |
|---|---|
| `AWS_ACCESS_KEY_ID` | De las credenciales de AWS Academy (Learner Lab → AWS Details → CLI) |
| `AWS_SECRET_ACCESS_KEY` | Idem |
| `AWS_SESSION_TOKEN` | Idem — **obligatorio en AWS Academy**, las credenciales son temporales |
| `AWS_ACCOUNT_ID` | El número de tu cuenta (ej. `019365617552`) |
| `EKS_CLUSTER_NAME` | El nombre exacto de tu clúster EKS |
| `DB_ENDPOINT` | Endpoint de tu RDS |
| `DB_PORT` | Normalmente `3306` |
| `DB_NAME` | Nombre de la base de datos |
| `DB_USERNAME` | Usuario de la BD |
| `DB_PASSWORD` | Contraseña de la BD |
| `VITE_VENTAS_API_URL` | URL pública (Load Balancer) del backend Ventas, ej. `http://<nlb-ventas>.elb.us-east-1.amazonaws.com/api/v1/ventas` |
| `VITE_DESPACHOS_API_URL` | URL pública (Load Balancer) del backend Despachos, ej. `http://<nlb-despachos>.elb.us-east-1.amazonaws.com/api/v1/despachos` |

> `.env.production` del frontend está en `.gitignore` (no se sube al repo por
> buenas prácticas), así que el pipeline lo genera en el momento del build a
> partir de estos 2 Secrets. Si cambian las URLs de los Load Balancers (por
> ejemplo, si se recrean los Services), hay que actualizar estos Secrets antes
> de volver a correr el pipeline.

## ⚠️ Importante sobre AWS Academy

Las credenciales del Learner Lab **expiran cada vez que se reinicia el lab**
(usualmente cada pocas horas). Cuando eso pase, el pipeline empezará a fallar
con errores de autenticación. Hay que volver a copiar las credenciales nuevas
desde "AWS Details" y actualizar los 3 secrets (`AWS_ACCESS_KEY_ID`,
`AWS_SECRET_ACCESS_KEY`, `AWS_SESSION_TOKEN`) en GitHub antes de volver a
correr el pipeline. Esto es una limitación conocida de AWS Academy, no un
error de configuración tuyo.

## 3. Antes del primer deploy automático

Reemplaza en los archivos `k8s/*-deployment.yaml` el valor
`REEMPLAZAR_CON_TU_ECR` por tu registry real, por ejemplo:

```
019365617552.dkr.ecr.us-east-1.amazonaws.com
```

(El pipeline actualiza la imagen automáticamente después del primer deploy,
pero el Deployment necesita una imagen válida para poder crearse la primera vez.)

## 4. Flujo del pipeline

1. **Checkout** del código.
2. **Build + Push** de las 3 imágenes a ECR (tag = SHA corto del commit + `latest`).
3. **Deploy**: aplica namespace, crea/actualiza el Secret de BD desde los
   secrets de GitHub, aplica Deployments/Services/HPA, y actualiza la imagen
   de cada Deployment al tag recién generado.
4. Espera a que el rollout termine y muestra las URLs (Load Balancers) de
   cada servicio.
