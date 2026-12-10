# Bocado

Diario personal de calorías y macros. Web app instalable (PWA) para iPhone: ábrela en Safari y usa Compartir → «Añadir a pantalla de inicio».

- Escáner de códigos de barras y búsqueda en Open Food Facts
- Base de referencia de alimentos básicos (USDA FoodData Central / BEDCA)
- Objetivos con Mifflin-St Jeor (definición, mantenimiento, volumen) o fijados a mano
- Chat para registrar comidas describiéndolas (modo básico sin conexión o IA con tu clave de Anthropic)
- Buzón cifrado (inbox.json, AES-256-GCM): Claude puede apuntar comidas desde la conversación y la app las importa al abrirse con la contraseña guardada en el dispositivo (tools/buzon.mjs)
- Recetas, favoritos, recientes, peso, medidas y mantenimiento real estimado
- Funciona sin conexión; los datos se guardan solo en el dispositivo (exportables)

Terceros: ZXing for JS (Apache 2.0), datos de Open Food Facts (ODbL).
