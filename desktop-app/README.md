# No Signal Run Desktop

Esta carpeta contiene la app de escritorio aparte de tu sitio web.

## Que hace

- Envuelve tu web actual en una ventana de escritorio usando Electron.
- Mantiene el juego principal y las paginas del sitio tal como estan.
- Permite generar una app de Windows en formato `.exe`.

## Requisitos

- Instalar `Node.js` en Windows.
- Tener acceso a `npm`.

## Como probar la app en modo escritorio

1. Abre PowerShell dentro de esta carpeta:
   `C:\Users\Dazker ganster\Documents\New project\desktop-app`
2. Instala dependencias:
   `npm install`
3. Ejecuta la app:
   `npm run start`

## Como generar el .exe

1. Entra a:
   `C:\Users\Dazker ganster\Documents\New project\desktop-app`
2. Instala dependencias:
   `npm install`
3. Genera la build de Windows:
   `npm run dist`

## Resultado esperado

Los archivos generados quedaran dentro de:

`C:\Users\Dazker ganster\Documents\New project\desktop-app\dist`

Ahí normalmente veras:

- Un `.exe` portable
- Un instalador `.exe` de Windows

## Nota importante

En este entorno no hay `Node.js` ni `npm`, por eso la estructura quedo preparada pero no pude compilar el `.exe` final aqui mismo.
