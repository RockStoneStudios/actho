# Atcho - Plataforma de Inteligencia de Afiliados

![Vista previa de Atcho](./public/miraloss.PNG)

Plataforma para la Asociación Colombiana de Talento Humano que limpia datos, anticipa riesgo de renovación y recomienda experiencias y conexiones entre afiliados.

**Demo:** [https://actho.vercel.app](https://actho.vercel.app)

## El problema
La base histórica tenía duplicados, datos incompletos y formatos distintos. No había una fuente única de verdad para saber qué empresa estaba en riesgo ni qué experiencia recomendarle.

## La solución
1. **Limpieza histórica con Pandas:** normalización de 1,050 empresas y 433 afiliados activos.
2. **Captura limpia:** formularios con campos obligatorios y validación en tiempo real para que lo nuevo nazca limpio.
3. **Dashboard de KPIs:** renovación, NPS, participación y cartera en riesgo 30/60/90 días.
4. **Motor de recomendaciones en Neo4j:** cruza asistencia, intereses y estado de cartera para sugerir experiencias 2027 y conexiones entre afiliados.

## Stack
- Python y Pandas
- PostgreSQL como fuente de verdad
- FastAPI para el backend
- Neo4j AuraDB para el grafo de relaciones
- Frontend desplegado en Vercel

## Impacto
- 1,050 empresas únicas procesadas
- 433 afiliados activos
- 502 empresas detectadas en cartera en riesgo
- 3,386 asistencias analizadas
- Recomendaciones con afinidad de hasta 92%

## Cómo correrlo local
1. Clona el repo.
2. Instala dependencias:
   ```bash
   pip install -r requirements.txt
