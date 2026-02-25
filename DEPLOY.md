# DIVA Smart Try-On - Deploy Guide

## 1. Crear repositorio en GitHub

Ir a: https://github.com/new
- Repository name: `diva-smart-tryon`
- Public
- NO inicializar con README (ya existe)
- Crear repositorio

## 2. Subir código

```bash
cd diva-smart-tryon
git remote set-url origin https://github.com/BillieFrano/diva-smart-tryon.git
git push -u origin main
```

## 3. Deploy en Vercel

Ir a: https://vercel.com/new
- Importar `diva-smart-tryon`
- Framework: Vite
- Build Command: `npm run build`
- Output Directory: `dist`
- Deploy

## Configuración lista:
- ✅ Gemini 3 Pro Image Preview
- ✅ Análisis automático de poses
- ✅ Costo: $0.134 USD por imagen
- ✅ Tema oscuro con color primario #e91e63
