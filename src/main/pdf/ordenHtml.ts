import type { Prisma } from '../../generated/prisma/client'

type OrdenParaPdf = Prisma.OrdenGetPayload<{
  include: {
    vehiculo: { include: { cliente: true } }
    items: true
    puntosChequeo: true
  }
}>

const ESTADO_LABEL: Record<string, string> = {
  PENDIENTE: 'Pendiente',
  EN_DIAGNOSTICO: 'En diagnostico',
  ESPERANDO_APROBACION: 'Esperando aprobacion',
  ESPERANDO_REPUESTOS: 'Esperando repuestos',
  EN_REPARACION: 'En reparacion',
  CONTROL_CALIDAD: 'Control de calidad',
  LISTO_PARA_ENTREGAR: 'Listo para entregar',
  ENTREGADO: 'Entregado',
  CANCELADO: 'Cancelado'
}

function escapar(texto: string | null | undefined): string {
  if (!texto) return ''
  return texto.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function casillero(marcado: boolean): string {
  return `<span class="casillero${marcado ? ' marcado' : ''}">${marcado ? '&#10003;' : ''}</span>`
}

function importe(valor: { toLocaleString: (locales?: string) => string }): string {
  return valor.toLocaleString('es-AR')
}

export function construirHtmlOrden(
  orden: OrdenParaPdf,
  logoBase64: string | null,
  datosTaller: { telefono?: string; direccion?: string; email?: string } = {}
): string {
  const fecha = new Date(orden.fecha).toLocaleDateString('es-AR')
  const cliente = `${escapar(orden.vehiculo.cliente.nombre)} ${escapar(orden.vehiculo.cliente.apellido)}`.trim()
  const vehiculo = `${escapar(orden.vehiculo.marca)} ${escapar(orden.vehiculo.modelo)} ${orden.vehiculo.anio ?? ''}`.trim()

  const filasChequeo = orden.puntosChequeo.length
    ? orden.puntosChequeo
        .map(
          (p) => `
            <tr>
              <td class="item">${escapar(p.item)}</td>
              <td class="check">${casillero(p.estado === 'OK')}</td>
              <td class="check">${casillero(p.estado === 'REPARAR')}</td>
              <td class="check">${casillero(p.estado === 'URGENTE')}</td>
              <td class="detalle">${escapar(p.detalle)}</td>
            </tr>`
        )
        .join('')
    : `
      <tr class="fila-vacia"><td></td><td class="check">${casillero(false)}</td><td class="check">${casillero(false)}</td><td class="check">${casillero(false)}</td><td></td></tr>`

  const filasItems = orden.items.length
    ? orden.items
        .map(
          (it) => `
            <tr>
              <td>${escapar(it.descripcion)}</td>
              <td class="num">${it.cantidad}</td>
              <td class="num">$ ${importe(it.precioUnitario)}</td>
              <td class="num">$ ${importe(it.subtotal)}</td>
            </tr>`
        )
        .join('')
    : ''

  const contactoTaller = [datosTaller.direccion, datosTaller.telefono, datosTaller.email]
    .filter(Boolean)
    .map((dato) => escapar(dato))
    .join('<br />')

  return `
<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8" />
<style>
  @page { size: A4; margin: 5mm 5.5mm; }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    color: #171717;
    font-family: Arial, Helvetica, sans-serif;
    font-size: 8.8pt;
    line-height: 1.1;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .hoja { width: 100%; }

  .encabezado {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(56mm, 66mm);
    gap: 5mm;
    align-items: center;
    padding: 0 1mm 2mm;
    border-bottom: 1pt solid #202020;
  }
  .logo { display: block; width: auto; height: 30mm; max-width: 100%; object-fit: contain; object-position: left center; }
  .marca-respaldo { padding-top: 2mm; font-size: 15pt; font-weight: 800; letter-spacing: .6pt; }
  .contacto-taller { margin-top: .8mm; color: #555; font-size: 7pt; line-height: 1.2; }
  .folio { min-width: 0; text-align: right; }
  .folio-titulo { display: flex; justify-content: flex-end; align-items: baseline; gap: 1.5mm; font-size: 10pt; font-weight: 800; text-transform: uppercase; line-height: 1.05; }
  .folio-titulo span { min-width: 0; flex: 1 1 auto; }
  .folio-titulo strong { display: inline-block; flex: 0 0 auto; padding: 0 0 .7mm 1mm; border-bottom: .8pt solid #303030; font-size: 12pt; letter-spacing: .15pt; white-space: nowrap; }
  .folio-fecha { margin-top: 1.5mm; display: flex; justify-content: flex-end; align-items: baseline; gap: 2mm; }
  .folio-fecha span { font-size: 8.5pt; }
  .folio-fecha strong { min-width: 28mm; padding: 0 1mm .7mm; border-bottom: .8pt solid #303030; font-size: 10pt; letter-spacing: .2pt; }
  .folio-meta { margin-top: 1mm; font-size: 7.5pt; color: #4d4d4d; }

  .ficha { margin-top: 2mm; }
  .linea-dato {
    display: grid;
    grid-template-columns: 22mm minmax(0, 1fr) 15mm minmax(0, .72fr);
    column-gap: 1.5mm;
    align-items: end;
    min-height: 5.5mm;
  }
  .linea-dato.completa { grid-template-columns: 22mm minmax(0, 1fr); }
  .campo-etiqueta { font-weight: 700; font-size: 9pt; }
  .campo-valor {
    min-height: 4.2mm;
    padding: .1mm .7mm .5mm;
    border-bottom: .6pt solid #383838;
    font-size: 8.8pt;
    overflow-wrap: anywhere;
  }

  .seccion { margin-top: 2mm; break-inside: avoid; page-break-inside: avoid; }
  .seccion-titulo {
    min-height: 5.4mm;
    padding: .8mm 1.8mm .6mm;
    background: #e4e4e4;
    border: .5pt solid #d2d2d2;
    font-size: 10pt;
    font-weight: 800;
  }
  .caja-escritura {
    min-height: 8mm;
    padding: 1mm 2mm;
    border: .5pt solid #d6d6d6;
    border-top: 0;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    line-height: 4.3mm;
    background-image: repeating-linear-gradient(to bottom, transparent 0, transparent 3.9mm, #c7c7c7 3.9mm, #c7c7c7 4.1mm);
    background-origin: content-box;
  }
  .diagnostico { min-height: 11mm; }
  .texto-corto { min-height: 7mm; }

  .tabla-chequeo { width: 100%; border-collapse: collapse; table-layout: fixed; border: .5pt solid #d0d0d0; border-top: 0; }
  .tabla-chequeo th {
    padding: .7mm 1mm;
    background: #f0f0f0;
    border-bottom: .5pt solid #c6c6c6;
    color: #1d1d1d;
    font-size: 7.8pt;
    font-weight: 800;
    text-align: center;
  }
  .tabla-chequeo th:first-child, .tabla-chequeo th:last-child { text-align: left; }
  .tabla-chequeo td { height: 4.5mm; padding: .35mm 1mm; border-bottom: .35pt solid #d7d7d7; vertical-align: middle; }
  .tabla-chequeo tr:last-child td { border-bottom: 0; }
  .tabla-chequeo .item { width: 47%; font-weight: 600; }
  .tabla-chequeo .check { width: 8%; text-align: center; border-left: .35pt solid #d1d1d1; }
  .tabla-chequeo .detalle { width: 29%; border-left: .35pt solid #d1d1d1; color: #505050; font-size: 7.3pt; }
  .fila-vacia td { height: 4.5mm; }
  .casillero { display: inline-flex; width: 3.3mm; height: 3.3mm; align-items: center; justify-content: center; border: .6pt solid #393939; color: #111; font-size: 6.5pt; font-weight: 800; line-height: 1; }
  .casillero.marcado { background: #202020; color: #fff; }
  .leyenda { padding: .8mm 1.5mm; border: .5pt solid #d6d6d6; border-top: 0; color: #363636; font-size: 7.2pt; }
  .leyenda strong { font-size: 7.5pt; }
  .leyenda .urgente { color: #a30f0f; }

  .tabla-items { width: 100%; border-collapse: collapse; border: .5pt solid #d0d0d0; border-top: 0; font-size: 7.5pt; }
  .tabla-items th { padding: .7mm 1.2mm; background: #f0f0f0; text-align: left; text-transform: uppercase; font-size: 6.8pt; letter-spacing: .25pt; }
  .tabla-items td { padding: .7mm 1.2mm; border-top: .35pt solid #d7d7d7; }
  .tabla-items .num { text-align: right; white-space: nowrap; }

  .cierre { margin-top: 2mm; break-inside: avoid; page-break-inside: avoid; }
  .cierre-inferior { display: grid; grid-template-columns: minmax(0, 1fr) 57mm; border: .5pt solid #d6d6d6; }
  .firma { min-height: 18mm; padding: 3mm 2mm 1mm; }
  .firma-linea { margin-top: 7mm; padding-top: 1mm; border-top: .7pt solid #333; text-align: center; font-size: 7.3pt; }
  .resumen { border-left: .5pt solid #d6d6d6; font-size: 7.5pt; }
  .importe-principal { display: flex; justify-content: space-between; align-items: center; min-height: 6.5mm; padding: .8mm 1.8mm; background: #e4e4e4; border-bottom: .5pt solid #d2d2d2; font-size: 9pt; font-weight: 800; }
  .importe-principal strong { min-width: 31mm; padding: 0 .6mm .5mm; border-bottom: .7pt solid #333; text-align: right; font-size: 10.5pt; }
  .resumen-lineas { padding: 1.5mm 2mm; }
  .resumen-fila { display: flex; justify-content: space-between; gap: 2mm; padding: .4mm 0; }
  .resumen-fila.total { margin-top: .5mm; padding-top: .8mm; border-top: .7pt solid #333; font-size: 9pt; font-weight: 800; }

  .pie { margin-top: 2mm; padding: .8mm 1.5mm; background: #e4e4e4; color: #202020; font-size: 7.2pt; }
  .pie strong { font-size: 7.8pt; }
  .pie .urgente { color: #a30f0f; }
  .mensaje-final { margin-top: 1.2mm; text-align: center; color: #777; font-size: 6.5pt; }

  @media print {
    body { font-size: 8.8pt; }
    .seccion, .cierre { break-inside: avoid; page-break-inside: avoid; }
  }
</style>
</head>
<body>
  <main class="hoja">
    <header class="encabezado">
      <div>
        ${logoBase64 ? `<img class="logo" src="data:image/png;base64,${logoBase64}" alt="Logo del taller" />` : '<div class="marca-respaldo">TALLER</div>'}
        ${contactoTaller ? `<div class="contacto-taller">${contactoTaller}</div>` : ''}
      </div>
      <div class="folio">
        <div class="folio-titulo"><span>Orden de trabajo N&ordm;</span><strong>${escapar(orden.numero)}</strong></div>
        <div class="folio-fecha"><span>Fecha:</span><strong>${fecha}</strong></div>
        <div class="folio-meta">Estado: ${escapar(ESTADO_LABEL[orden.estado] ?? orden.estado)}</div>
      </div>
    </header>

    <section class="ficha">
      <div class="linea-dato completa">
        <div class="campo-etiqueta">Cliente:</div>
        <div class="campo-valor">${cliente || '&nbsp;'}</div>
      </div>
      <div class="linea-dato">
        <div class="campo-etiqueta">Telefono:</div>
        <div class="campo-valor">${escapar(orden.vehiculo.cliente.telefono) || '&nbsp;'}</div>
        <div class="campo-etiqueta">Km:</div>
        <div class="campo-valor">${orden.kmIngreso ?? '&nbsp;'}</div>
      </div>
      <div class="linea-dato">
        <div class="campo-etiqueta">Patente:</div>
        <div class="campo-valor">${escapar(orden.vehiculo.patente ?? orden.vehiculo.codigoInterno) || '&nbsp;'}</div>
        <div class="campo-etiqueta">Marca / Modelo:</div>
        <div class="campo-valor">${vehiculo || '&nbsp;'}</div>
      </div>
    </section>

    <section class="seccion">
      <div class="seccion-titulo">Diagnostico:</div>
      <div class="caja-escritura diagnostico">${escapar(orden.diagnostico) || '&nbsp;'}</div>
    </section>

    <section class="seccion">
      <div class="seccion-titulo">Puntos chequeados:</div>
      <table class="tabla-chequeo">
        <thead>
          <tr><th>Item</th><th>OK</th><th>R</th><th class="urgente">X</th><th>Detalle</th></tr>
        </thead>
        <tbody>${filasChequeo}</tbody>
      </table>
      <div class="leyenda"><strong>OK:</strong> Apto &nbsp; | &nbsp; <strong>R:</strong> Reemplazo / Reparar &nbsp; | &nbsp; <strong class="urgente">X:</strong> Urgente</div>
    </section>

    <section class="seccion">
      <div class="seccion-titulo">Trabajo realizado:</div>
      <div class="caja-escritura texto-corto">${escapar(orden.trabajoRealizado) || '&nbsp;'}</div>
    </section>

    <section class="seccion">
      <div class="seccion-titulo">Observaciones:</div>
      <div class="caja-escritura texto-corto">${escapar(orden.observaciones) || '&nbsp;'}</div>
    </section>

    ${
      filasItems
        ? `<section class="seccion">
            <div class="seccion-titulo">Repuestos y materiales:</div>
            <table class="tabla-items">
              <thead><tr><th>Descripcion</th><th class="num">Cant.</th><th class="num">Precio unit.</th><th class="num">Subtotal</th></tr></thead>
              <tbody>${filasItems}</tbody>
            </table>
          </section>`
        : ''
    }

    <section class="cierre">
      <div class="cierre-inferior">
        <div class="firma"><div class="firma-linea">Firma del cliente y aclaracion</div></div>
        <div class="resumen">
          <div class="importe-principal"><span>Importe:</span><strong>$ ${importe(orden.costoTotal)}</strong></div>
          <div class="resumen-lineas">
            <div class="resumen-fila"><span>Mano de obra</span><span>$ ${importe(orden.costoManoObra)}</span></div>
            <div class="resumen-fila"><span>Repuestos</span><span>$ ${importe(orden.costoRepuestos)}</span></div>
            <div class="resumen-fila total"><span>Total</span><span>$ ${importe(orden.costoTotal)}</span></div>
          </div>
        </div>
      </div>
    </section>

    <footer class="pie"><strong>OK:</strong> Apto &nbsp; <strong>R:</strong> Reemplazo / Reparar &nbsp; <strong class="urgente">X:</strong> Urgente</footer>
    <div class="mensaje-final">Gracias por confiar en nosotros</div>
  </main>
</body>
</html>`
}
