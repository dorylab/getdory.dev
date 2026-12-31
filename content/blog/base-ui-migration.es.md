---
title: "Pulsa Esc dos veces: cómo migramos Dory a Base UI"
description: "Una prueba de teclado nos llevó a revisar el foco, los formularios de los plugins, el desplazamiento de las pestañas SQL y los cambios de tema en Dory."
---

# Pulsa Esc dos veces: cómo migramos Dory a Base UI

Una de nuestras pruebas de plugins empieza en el botón **Edit**. Pulsa Intro para abrir el cuadro de diálogo **Notes**, elige **Pinned** y vuelve a desplegar la lista. Ahora pulsa Esc dos veces.

La primera pulsación cierra la lista y devuelve el foco al selector que muestra **Pinned**. La segunda cierra el cuadro de diálogo y devuelve el foco a **Edit**. Si pulsas Intro otra vez, el diálogo debería volver a abrirse.

![Tres capturas de la prueba del plugin de Dory. Al pulsar Esc una vez, el contorno azul vuelve a Pinned. Al pulsar de nuevo, vuelve a Edit.](/images/blog/base-ui-escape.png)

Una prueba que solo comprobara si el diálogo se cerró pasaría por alto ese último detalle. Si el foco se pierde en la página, la pantalla se ve casi igual. Te das cuenta al pulsar la siguiente tecla, cuando ya estás buscando el ratón.

En [Dory v0.46.0](https://github.com/dorylab/dory/releases/tag/v0.46.0) migramos a Base UI tanto el espacio de trabajo compartido por las versiones web y de escritorio como los controles de los plugins. Conservamos la capa de componentes de shadcn/ui y sustituimos las primitivas de Radix por las de Base UI. Durante la migración nos hicimos una pregunta una y otra vez. **¿Puedes seguir con lo que ibas a hacer a continuación?**

## ¿Qué recibe el plugin cuando eliges Pinned?

En la captura se lee `Pinned`. El plugin recibe `v:pinned`. Al elegir `All`, el formulario debe incluir el campo `filter` con una cadena vacía. Si el campo desaparece, el plugin ya no puede distinguir entre borrar el filtro y omitir el campo en el envío.

Esta es una de las razones por las que elegimos Base UI. Se encarga de la selección, la navegación con el teclado y la posición de la lista desplegable. Nosotros podemos dar a los controles el estilo de Dory y decidir qué eventos reciben los desarrolladores de plugins.

En el [componente Select de Dory](https://github.com/dorylab/dory/blob/v0.46.0/packages/app-ui/src/controls.tsx) mantenemos un `<select>` nativo oculto para la selección única si el plugin proporciona `name` u `onChange`. Cuando cambia la selección, escribimos el valor original en ese elemento y emitimos un evento `change` que se propaga por el DOM. Los plugins existentes pueden seguir leyendo `event.currentTarget.value` y enviando formularios como siempre.

La [prueba en el navegador](https://github.com/dorylab/dory/blob/v0.46.0/packages/app-ui/test/controls.browser.mjs) comprueba por separado la etiqueta visible, el elemento que emitió el evento y el contenido de `FormData`. La etiqueta puede verse perfecta aunque fallen las otras dos comprobaciones.

## El selector oculto en la barra de pestañas SQL

En el [espacio de trabajo SQL](/es/sql-client) puedes arrastrar una pestaña para cambiarla de sitio, activarla con Intro o la barra espaciadora y abrir su menú con el botón derecho. Las tres acciones se realizan sobre el mismo elemento.

Antes usábamos `asChild` de Radix para que la propia pestaña abriera el menú. Con la [propiedad `render` de Base UI](https://base-ui.com/react/handbook/composition) pasamos ese elemento directamente al disparador. Hemos omitido los manejadores de teclado y arrastre para mostrar la estructura.

```tsx
<ContextMenuTrigger
  render={<div role="tab" tabIndex={0} aria-selected={isActive} />}
>
  {title}
</ContextMenuTrigger>
```

Al revisar el código era fácil identificar el menú. Había otra dependencia que solo se hacía evidente al llenar la ventana de consultas y abrir una pestaña más. ¿Qué elemento debía desplazarse para que la nueva pestaña quedara a la vista?

El código anterior buscaba `[data-radix-scroll-area-viewport]` entre los antepasados de la fila de pestañas. Si no lo encontraba, usaba el elemento padre. Tras cambiar el componente, el padre podía seguir ahí aunque el desplazamiento correspondiera a otro elemento.

Ahora, el componente `ScrollArea` de Dory entrega a la barra una referencia directa al contenedor desplazable mediante `viewportRef`. Al añadir una pestaña, calculamos la posición a partir de su borde derecho y del ancho visible del contenedor. Al recuperar el espacio de trabajo, si la pestaña activa ya se ve entera, dejamos la barra donde estaba.

## ¿Qué pasa con tu borrador al cambiar de tema?

El azul sigue siendo el color predeterminado de Dory. Los temas verde y ámbar también tienen una variante compacta. La barra lateral, los indicadores de foco y los colores predeterminados de los gráficos siguen la paleta. Los colores que hayas elegido para un gráfico se conservan.

Cada plugin se ejecuta en su propio iframe, así que los cambios de fuente y color del espacio de trabajo no se heredan automáticamente. Recargar el iframe permitiría leer el nuevo tema, pero podría borrar lo que acabas de escribir.

Por eso el espacio de trabajo [envía al plugin abierto los valores de tema permitidos](https://github.com/dorylab/dory/blob/v0.46.0/apps/web/lib/apps/theme.ts), incluidos colores, tipografía y espaciado. El plugin los aplica sin recargarse. Hasta un menú que ya está abierto puede cambiar de color.

Ejecutamos la misma [prueba de temas](https://github.com/dorylab/dory/blob/v0.46.0/packages/app-ui/test/theme.browser.mjs) en Chromium, Firefox y WebKit. La prueba escribe `Keep this draft` en un campo, activa la vista compacta, abre un menú y cambia al modo oscuro. Tras comprobar el fondo del menú y el color de la opción resaltada, pulsa Esc y vuelve a leer el campo.

El texto sigue ahí. Puedes seguir escribiendo.

[Consulta el código de la migración a Base UI y los resultados de las pruebas en GitHub](https://github.com/dorylab/dory/pull/486)
