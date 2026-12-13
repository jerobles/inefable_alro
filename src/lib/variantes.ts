// Cómo se muestran las presentaciones de un producto.
//
// En el catálogo hay dos clases de "variante", y se ven mejor de formas distintas:
//
//  - TAMAÑOS con precio distinto (220 ml $28.000 / 350 ml $20.000): la tabla es útil,
//    porque cada fila dice algo nuevo.
//  - OPCIONES al mismo precio (17 fragancias de wax melts, 3 coberturas del
//    cheesecake): la tabla repite el mismo precio una y otra vez. Con 17 filas la
//    tarjeta del catálogo crecía al doble que sus vecinas y empujaba el botón de
//    comprar fuera de la pantalla.
//
// Por eso: si TODAS las variantes valen lo mismo, no se lista una por una. El
// desplegable de la página de producto sigue mostrándolas todas, que es donde de
// verdad hace falta verlas para elegir.
type Variante = { presentacion: string; precio?: number };

/**
 * Devuelve el precio común si el producto tiene varias variantes y todas valen
 * exactamente lo mismo. Si hay un solo tamaño, precios distintos, o alguna va por
 * cotización, devuelve undefined y se muestra la tabla completa.
 */
export function precioUnicoDeVariantes(variantes: Variante[]): number | undefined {
  if (variantes.length < 2) return undefined;
  const primero = variantes[0].precio;
  if (primero === undefined) return undefined;
  return variantes.every((v) => v.precio === primero) ? primero : undefined;
}
