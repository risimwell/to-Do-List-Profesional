# Ionic To-Do List Senior App

Aplicación híbrida desarrollada en Ionic, Angular y Cordova. Incluye control de estados, Change Detection OnPush, arquitectura de servicios y Firebase Remote Config.

## Instalación y Configuración

1. Clonar repositorio y dependencias:
   \`\`\`bash
   git clone [TU_REPO]
   cd [CARPETA]
   npm install
   \`\`\`
2. Configuración nativa:
   \`\`\`bash
   ionic cordova platform add android
   ionic cordova platform add ios
   \`\`\`

## Exportación APK / IPA

- **APK (Android)**: Ejecutar \`ionic cordova build android --release\`. Firmar el APK resultante con \`jarsigner\` y optimizarlo con \`zipalign\`.
- **IPA (iOS)**: Ejecutar \`ionic cordova build ios --prod\`. Abrir en Xcode, asociar el *Provisioning Profile* y realizar Archive.

## Respuestas Técnicas

1. **¿Cuáles fueron los principales desafíos?**
Desacoplar la vista de la lógica de Firebase y LocalStorage manteniendo la reactividad. Se solucionó implementando `BehaviorSubject` en capas de servicios independientes.
2. **¿Qué técnicas de optimización aplicaste y por qué?**
- `ChangeDetectionStrategy.OnPush`: Para minimizar ciclos de detección innecesarios de Angular.
- `trackBy`: Para evitar re-renderizados costosos del DOM en las listas.
- Desuscripción automática a través del pipe `async` en el HTML para evitar Memory Leaks.
3. **¿Cómo aseguraste mantenibilidad?**
Aplicando principios SOLID: los Modelos tipan la app, los Servicios manejan reglas de negocio y los Componentes solo consumen flujos reactivos. 