---
title: "De Radix UI a Base UI: por qué elegimos una nueva base para la interfaz de Dory"
description: "Cambiamos 362 archivos y Dory se ve casi igual. Los selectores con búsqueda, los formularios de conexión y los plugins explican por qué valió la pena."
category: "Engineering"
cover: "/images/blog/base-ui-cover.png"
---

# De Radix UI a Base UI: por qué elegimos una nueva base para la interfaz de Dory

![Maqueta de papel de una interfaz de base de datos con una tabla, un menú y un interruptor distribuidos en capas.](/images/blog/base-ui-cover.png)

Hace poco migramos los componentes del espacio de trabajo de Dory y de la interfaz de los plugins de Radix UI a Base UI.

[El cambio](https://github.com/dorylab/dory/pull/486) afectó a **362 archivos**. Añadimos 9.005 líneas de código y eliminamos 11.354.

Lo curioso es que, si pones las dos versiones de Dory una al lado de la otra, quizá te cueste encontrar las diferencias.

¿Por qué dedicar tanto esfuerzo a un cambio que apenas se ve?

La respuesta tiene mucho que ver con el futuro que imaginamos para Dory.

## Cada vez nos importa más la interfaz

Desde el primer día quisimos crear un [cliente de bases de datos](/es/sql-client) que fuera tan agradable de usar como de ver.

Los clientes de bases de datos ocupan un lugar curioso en la jornada de quien desarrolla software. Puedes abrir uno cada mañana, pasar horas en él y seguir usando la misma herramienta durante años. Al probar los clientes más populares, nos llamó la atención lo despacio que parecía haber evolucionado la experiencia de uso diario.

Pensamos que Dory podía hacerlo mejor.

A medida que crecía el proyecto, dedicábamos más tiempo a preguntas muy concretas. ¿Cómo debería responder un menú al teclado? ¿Adónde debería volver el foco al cerrar un diálogo? Si hay varias ventanas superpuestas, ¿cuál debería cerrar Esc primero? ¿Cómo podemos hacer que la respuesta sea la misma en los plugins de distintas bases de datos?

![En la prueba del plugin, al pulsar Esc una vez el foco vuelve a Pinned. Al pulsar de nuevo, vuelve a Edit.](/images/blog/base-ui-escape.png)

Las capturas son de una de nuestras [pruebas de plugins](https://github.com/dorylab/dory/blob/v0.46.0/packages/app-ui/test/controls.browser.mjs). Al pulsar Esc una vez, la lista se cierra y el foco vuelve al selector que muestra **Pinned**. Al pulsar de nuevo, se cierra el diálogo y el foco vuelve a **Edit**. Basta con pulsar Intro para abrirlo otra vez.

Por separado, pocos de estos detalles merecerían una línea en las notas de la versión. Juntos determinan lo cómodo que resulta trabajar con una herramienta al final de una jornada larga.

Esas preguntas nos llevaron a revisar las bibliotecas sobre las que habíamos construido la interfaz de Dory.

## ¿Por qué Base UI?

Estábamos muy contentos con la combinación de shadcn/ui y Radix UI. Nos daba libertad para diseñar Dory como queríamos y nos ahorraba el trabajo de implementar muchas interacciones básicas.

Conservamos la capa de componentes de shadcn/ui y sustituimos las primitivas de Radix UI por las de Base UI.

Algunos miembros del [equipo de Base UI](https://base-ui.com/react/overview/about) participaron en el desarrollo de Radix UI. Tras años creando componentes de bajo nivel para React, tuvieron la oportunidad de replantearse sus API. En julio de 2026, [shadcn/ui eligió Base UI como opción predeterminada para proyectos nuevos](https://ui.shadcn.com/docs/changelog/2026-07-base-ui-default) y mantuvo el soporte para Radix UI.

Cuatro decisiones de diseño terminaron de convencernos.

### 01. Un catálogo más completo de componentes básicos

Si has desarrollado una aplicación de cierta complejidad con Radix UI, quizá te hayas hecho la misma pregunta que nosotros.

**¿Dónde está el combobox?**

Los selectores con búsqueda están entre los controles que más usamos en Dory. Sirven para cambiar de conexión, encontrar una tabla, elegir una columna, configurar un gráfico o mencionar un objeto de la base de datos en una conversación con la IA.

Antes solíamos combinar un Popover con un componente Command y coordinar por nuestra cuenta el texto de búsqueda, la selección y la opción resaltada con el teclado.

Base UI incluye [Combobox](https://base-ui.com/react/components/combobox) y [Autocomplete](https://base-ui.com/react/components/autocomplete). Combobox admite la selección múltiple y las búsquedas asíncronas, y se puede integrar con listas virtualizadas.

Es especialmente útil en un cliente de bases de datos. Un desplegable de una web puede tener una docena de opciones. En Dory puede haber miles de tablas y decenas de miles de columnas.

Imagina que escribes `order` y pulsas dos veces la flecha hacia abajo para resaltar `order_items`. Llega otra tanda de resultados y la lista cambia de orden. ¿Debería seguir resaltada la misma tabla o la misma posición? Si la mayoría de las filas todavía no se han renderizado, ¿hasta dónde debería desplazarse la lista al pulsar la flecha otra vez?

Un selector aparentemente sencillo exige resolver muchas cuestiones. Nos alegra poder delegar más de ese trabajo en una biblioteca especializada.

### 02. Saber por qué se cierra un diálogo

Una de las cosas que más nos gustan de Base UI es que nos dice **por qué cambió el estado de un componente**.

Antes solíamos escribir algo así para registrar si un diálogo estaba abierto.

```tsx
onOpenChange={(open) => {
  setOpen(open);
}}
```

Imagina que llevas unos minutos configurando el túnel SSH, los certificados TLS y los parámetros de una conexión. Se te escapa el ratón y haces clic fuera del diálogo. Queremos proteger ese trabajo y, a la vez, permitirte cerrar la ventana cuando quieras.

Con el componente [Dialog de Base UI](https://base-ui.com/react/components/dialog) podemos expresar esa regla en una sola función.

```tsx
onOpenChange={(open, details) => {
  if (!open && dirty && details.reason === "outside-press") {
    details.cancel();
    return;
  }
  setOpen(open);
}}
```

Aquí `dirty` indica que hay cambios sin guardar. Hacer clic fuera, pulsar Esc y usar el botón de cierre generan motivos distintos, `outside-press`, `escape-key` y `close-press`. En este ejemplo solo bloqueamos el primero.

Radix UI también permite hacerlo, normalmente mediante manejadores de eventos separados. Con Base UI podemos leer en un solo lugar todas las reglas de cierre. Eso nos resulta muy útil en un espacio de trabajo tan complejo como Dory.

### 03. Un diálogo con varios puntos de entrada

Otra función que nos gusta es la posibilidad de asociar [varios disparadores](https://base-ui.com/react/components/dialog#multiple-triggers) a un diálogo.

Pensemos en la edición de una conexión. En la página de conexiones puedes usar el botón de edición de una tarjeta o hacer clic derecho sobre ella y elegir la opción de editar. En el futuro nos gustaría que también pudieras abrir el editor directamente desde un mensaje de error de conexión.

Antes solíamos compartir el estado que indicaba qué conexión se estaba editando y si el diálogo estaba abierto. Luego pasábamos las funciones correspondientes a cada componente que las necesitaba.

Con Base UI podemos crear una referencia compartida para el diálogo y especificar que cada disparador le pasará el identificador de la conexión como cadena de texto.

```tsx
import { Dialog } from "@base-ui/react/dialog";

const editDialog = Dialog.createHandle<string>();
```

Los botones pueden estar en distintas partes de la aplicación y usar la misma referencia. Cada uno envía su propio identificador mediante `payload`.

```tsx
<Dialog.Trigger handle={editDialog} payload={connection.id}>
  Edit Connection
</Dialog.Trigger>
```

Solo tenemos que definir el diálogo una vez. Aquí `ConnectionForm` representa nuestro formulario de conexión.

```tsx
<Dialog.Root handle={editDialog}>
  {({ payload }) => (
    <Dialog.Portal>
      <Dialog.Backdrop />
      <Dialog.Popup>
        <Dialog.Title>Edit Connection</Dialog.Title>
        {payload !== undefined && <ConnectionForm id={payload} />}
        <Dialog.Close>Close</Dialog.Close>
      </Dialog.Popup>
    </Dialog.Portal>
  )}
</Dialog.Root>
```

Los botones pueden vivir en componentes de React completamente independientes. Abras el editor desde donde lo abras, el formulario recibe el identificador de la conexión elegida.

En una aplicación con unas pocas páginas, esto podría parecer una ventaja menor. Resulta muy natural en un espacio de trabajo lleno de barras de herramientas, paneles laterales, menús contextuales, acciones rápidas y módulos independientes.

Esa es la dirección en la que avanza Dory.

### 04. Crear nuestros propios componentes sobre Base UI

Este es el punto que más nos importa.

Base UI es una [biblioteca de componentes sin estilos predefinidos](https://base-ui.com/react/overview/about). Podemos elegir el diseño y cómo aplicar los estilos. También podemos acceder a cada parte de un componente, combinarla con otras o sustituirla. Herramientas como [`render`, `useRender` y `mergeProps`](https://base-ui.com/react/utils/use-render) nos permiten seguir los mismos patrones para desarrollar nuestros propios componentes.

A medida que crece Dory, necesitamos más controles específicos para trabajar con bases de datos. Queremos reunirlos poco a poco en un sistema de diseño propio.

- `ConnectionPicker` para cambiar de conexión
- `DatabasePicker` para elegir una base de datos
- `TablePicker` para buscar una tabla
- `ColumnPicker` para seleccionar columnas
- `SQLPreview` para revisar una consulta SQL
- `ResultSet` para explorar los resultados de una consulta

Pensemos en `TablePicker`. En la consola SQL podría ser un botón compacto en la barra de herramientas. En una conversación con la IA, una etiqueta con el nombre de la tabla. En el asistente de importación, un campo de formulario completo.

El aspecto cambia, pero buscar, seleccionar, navegar con el teclado y recuperar el foco debería resultar igual de familiar en los tres lugares. Al corregir un problema de navegación en el selector, todas las pantallas que lo utilizan se benefician.

**Queremos que Base UI sea la base de ese sistema de diseño y que cada componente nuevo de Dory aproveche las decisiones que ya tomamos sobre cómo interactuar con él.**

## Preparar Dory para un ecosistema de plugins más amplio

Últimamente también hemos estado trabajando en el App Center de Dory. A medida que incorporemos más fuentes de datos y aplicaciones de terceros, cada base de datos podrá tener una interfaz propia y aprovechar las funciones comunes de Dory.

¿Cómo conseguimos que los plugins de distintos autores se sientan parte de un mismo producto?

Queremos que quien cree un plugin pueda usar directamente las tablas, los selectores, los menús, los diálogos y los componentes especializados de Dory. Así podrá centrarse en lo que hace especial a esa base de datos y en cómo sacarle el máximo partido.

Dory ya debería haberse ocupado del modo oscuro, el diseño compacto, la navegación con el teclado y la gestión del foco.

Por eso decidimos unificar ahora los componentes básicos. Resolver estas cuestiones cuando decenas de plugins ya tengan sus propias implementaciones sería mucho más costoso.

## Qué más cambió en la interfaz de Dory

Aprovechamos la migración para revisar la interfaz existente. Desde [Dory v0.46.0](https://github.com/dorylab/dory/releases/tag/v0.46.0) puedes ver los resultados en el espacio de trabajo.

- Unificamos los componentes básicos de las versiones web y de escritorio y de los plugins.
- Revisamos los 11 temas en modo claro y oscuro.
- Armonizamos los colores, los radios de las esquinas y el espaciado en las vistas compactas.
- Mejoramos el resaltado de búsqueda, la navegación por los menús con el teclado y la recuperación del foco al cerrar diálogos.
- Los plugins abiertos se sincronizan en tiempo real con la paleta y las fuentes del espacio de trabajo.
- Los gráficos conservan los colores que elegiste manualmente al cambiar de tema.

Añadimos un paso a nuestra [prueba de temas](https://github.com/dorylab/dory/blob/v0.46.0/packages/app-ui/test/theme.browser.mjs). La prueba escribe `Keep this draft` en un campo del plugin, activa la vista compacta, abre un menú y cambia al modo oscuro. Después de comprobar los colores del menú, vuelve al campo para asegurarse de que el texto sigue ahí.

La mayoría de la gente nunca se fijará en algunos de estos detalles. Creemos que merecen el esfuerzo.

## ¿Recomendamos hacer la migración?

Si tu proyecto ya usa Radix UI, creemos que en la mayoría de los casos puedes seguir usándolo.

En Dory pensamos en los próximos años. Queremos ofrecer más bases de datos, análisis más complejos, una interacción más profunda con la IA y un ecosistema de plugins cada vez más amplio.

Base UI nos ofrece más componentes, un control más preciso de las interacciones y formas flexibles de combinar las piezas para crear nuestro propio sistema de diseño. Es una base sobre la que queremos seguir construyendo Dory.

Siempre hemos creído que una buena herramienta de desarrollo debe ser potente y seguir siendo agradable de usar después de horas de trabajo.

Si vas a pasar ocho horas al día con un programa, lo mínimo que podemos hacer es dedicar un poco más de tiempo a cada detalle.
