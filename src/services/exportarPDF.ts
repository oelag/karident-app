import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

export async function exportarAnalisisPDF(resultados: any, nombrePaciente?: string) {
  const ahora = new Date();
  const fecha = ahora.toLocaleDateString('es-MX', {
    year: 'numeric', month: 'long', day: 'numeric',
  });
  const hora = ahora.toLocaleTimeString('es-MX', {
    hour: '2-digit', minute: '2-digit',
  });

  // Nombre del archivo
  const fechaArchivo = ahora.toLocaleDateString('es-MX', {
    year: 'numeric', month: '2-digit', day: '2-digit',
  }).replace(/\//g, '-');
  const horaArchivo = ahora.toLocaleTimeString('es-MX', {
    hour: '2-digit', minute: '2-digit',
  }).replace(/:/g, '-');
  const nombreArchivo = `Reporte de Analisis Karident ${fechaArchivo} ${horaArchivo}.pdf`;

  const filasDientes = resultados.detecciones.map((det: any, i: number) => {
    const urgenciaColor = det.urgencia === 'Urgente' || det.urgencia === 'Alta'
      ? '#c0392b' : det.urgencia === 'Media-Alta' || det.urgencia === 'Media'
      ? '#7f4f00' : '#1a4a1a';

    return `
      <tr style="background: ${i % 2 === 0 ? '#ffffff' : '#f8f9fa'};">
        <td style="padding:10px 14px; border-bottom:1px solid #dee2e6; color:#2c3e50; font-size:13px; text-align:center;">${i + 1}</td>
        <td style="padding:10px 14px; border-bottom:1px solid #dee2e6; color:#2c3e50; font-size:13px; font-weight:600;">${det.clase}</td>
        <td style="padding:10px 14px; border-bottom:1px solid #dee2e6; color:#495057; font-size:12px;">${det.descripcion}</td>
        <td style="padding:10px 14px; border-bottom:1px solid #dee2e6; text-align:center;">
          <span style="
            background-color: ${urgenciaColor}18;
            color: ${urgenciaColor};
            border: 1px solid ${urgenciaColor}44;
            border-radius: 4px;
            padding: 3px 10px;
            font-size: 11px;
            font-weight: 700;
          ">${det.urgencia}</span>
        </td>
        <td style="padding:10px 14px; border-bottom:1px solid #dee2e6; color:#2c3e50; font-size:13px; text-align:center; font-weight:600;">
          ${Math.round(det.confianza * 100)}%
        </td>
      </tr>
    `;
  }).join('');

  const html = `
  <!DOCTYPE html>
  <html lang="es">
  <head>
    <meta charset="UTF-8"/>
    <style>
      * { margin:0; padding:0; box-sizing:border-box; }
      body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; background:#ffffff; color:#2c3e50; font-size:13px; }
      .page { padding: 40px 48px; max-width: 800px; margin: 0 auto; }
    </style>
  </head>
  <body>
  <div class="page">

    <!-- Encabezado -->
    <div style="display:flex; justify-content:space-between; align-items:flex-start; padding-bottom:20px; border-bottom:2px solid #2c3e50; margin-bottom:24px;">
      <div>
        <h1 style="font-size:22px; font-weight:800; color:#2c3e50; letter-spacing:0.5px;">KariDent</h1>
        <p style="color:#6c757d; font-size:10px; font-weight:600; letter-spacing:2px; margin-top:2px;">SISTEMA DE DETECCIÓN INTELIGENTE DE CARIES</p>
      </div>
      <div style="text-align:right;">
        <p style="color:#2c3e50; font-size:14px; font-weight:700;">Reporte de Análisis Dental</p>
        <p style="color:#6c757d; font-size:11px; margin-top:4px;">${fecha} · ${hora}</p>
      </div>
    </div>

    <!-- Aviso legal -->
    <div style="background:#fff8f0; border-left:4px solid #e67e22; border-radius:4px; padding:12px 16px; margin-bottom:24px;">
      <p style="color:#7f4f00; font-size:11px; font-weight:700; margin-bottom:4px;">AVISO — SOLO DE REFERENCIA ORIENTATIVA</p>
      <p style="color:#7f4f00; font-size:11px; line-height:1.7;">
        Este reporte fue generado por un sistema de inteligencia artificial y <strong>no constituye un diagnóstico médico</strong>.
        Los resultados son de carácter orientativo y deben ser evaluados y confirmados por un profesional de la salud bucodental certificado.
        No tome decisiones clínicas basadas únicamente en este documento.
      </p>
    </div>

    <!-- Resumen ejecutivo -->
    <div style="display:flex; gap:16px; margin-bottom:28px;">
      <div style="flex:1; border:1px solid #dee2e6; border-radius:8px; padding:16px 20px;">
        <p style="color:#6c757d; font-size:10px; font-weight:700; letter-spacing:1px; margin-bottom:6px;">DIENTES DETECTADOS</p>
        <p style="color:#2c3e50; font-size:32px; font-weight:800;">${resultados.total_dientes}</p>
      </div>
      <div style="flex:1; border:1px solid #dee2e6; border-radius:8px; padding:16px 20px;">
        <p style="color:#6c757d; font-size:10px; font-weight:700; letter-spacing:1px; margin-bottom:6px;">URGENCIA MÁXIMA</p>
        <p style="color:#2c3e50; font-size:18px; font-weight:800; margin-top:6px;">${resultados.resumen.urgencia_maxima}</p>
      </div>
    </div>

    <!-- Tabla de detecciones -->
    <div style="margin-bottom:28px;">
      <h2 style="font-size:13px; font-weight:700; color:#2c3e50; margin-bottom:12px; text-transform:uppercase; letter-spacing:0.5px;">
        Detalle por diente detectado
      </h2>
      <table style="width:100%; border-collapse:collapse; border:1px solid #dee2e6; border-radius:8px; overflow:hidden;">
        <thead>
          <tr style="background:#f1f3f5;">
            <th style="padding:10px 14px; text-align:center; color:#495057; font-size:11px; font-weight:700; letter-spacing:0.5px; border-bottom:2px solid #dee2e6;">#</th>
            <th style="padding:10px 14px; text-align:left; color:#495057; font-size:11px; font-weight:700; letter-spacing:0.5px; border-bottom:2px solid #dee2e6;">CLASIFICACIÓN</th>
            <th style="padding:10px 14px; text-align:left; color:#495057; font-size:11px; font-weight:700; letter-spacing:0.5px; border-bottom:2px solid #dee2e6;">DESCRIPCIÓN CLÍNICA</th>
            <th style="padding:10px 14px; text-align:center; color:#495057; font-size:11px; font-weight:700; letter-spacing:0.5px; border-bottom:2px solid #dee2e6;">URGENCIA</th>
            <th style="padding:10px 14px; text-align:center; color:#495057; font-size:11px; font-weight:700; letter-spacing:0.5px; border-bottom:2px solid #dee2e6;">ÍNDICE</th>
          </tr>
        </thead>
        <tbody>
          ${filasDientes}
        </tbody>
      </table>
    </div>

    <!-- Escala ICDAS -->
    <div style="border:1px solid #dee2e6; border-radius:8px; overflow:hidden; margin-bottom:28px;">
      <div style="background:#f1f3f5; padding:12px 16px; border-bottom:1px solid #dee2e6;">
        <h2 style="font-size:12px; font-weight:700; color:#2c3e50; text-transform:uppercase; letter-spacing:0.5px;">
          Escala ICDAS — Referencia Internacional
        </h2>
      </div>
      <table style="width:100%; border-collapse:collapse;">
        <thead>
          <tr>
            <th style="padding:8px 14px; text-align:left; color:#6c757d; font-size:10px; font-weight:700; border-bottom:1px solid #dee2e6;">CÓDIGO</th>
            <th style="padding:8px 14px; text-align:left; color:#6c757d; font-size:10px; font-weight:700; border-bottom:1px solid #dee2e6;">NIVEL</th>
            <th style="padding:8px 14px; text-align:left; color:#6c757d; font-size:10px; font-weight:700; border-bottom:1px solid #dee2e6;">DESCRIPCIÓN</th>
            <th style="padding:8px 14px; text-align:left; color:#6c757d; font-size:10px; font-weight:700; border-bottom:1px solid #dee2e6;">URGENCIA</th>
          </tr>
        </thead>
        <tbody>
          ${[
            ['D0', 'Sano',       'Diente completamente sano, sin alteraciones',                    'Sin urgencia'],
            ['D1', 'Inicial',    'Mancha blanca en esmalte seco',                                  'Baja'],
            ['D2', 'Incipiente', 'Mancha blanca visible en esmalte húmedo',                        'Baja-Media'],
            ['D3', 'Esmalte',    'Ruptura localizada del esmalte sin dentina expuesta',             'Media'],
            ['D4', 'Dentina',    'Sombra oscura en dentina visible a través del esmalte',           'Media-Alta'],
            ['D5', 'Cavidad',    'Cavidad con dentina visible, menos de la mitad afectada',         'Alta'],
            ['D6', 'Severa',     'Cavidad extensa, más de la mitad del diente destruido',           'Urgente'],
          ].map(([codigo, nivel, desc, urg], i) => `
            <tr style="background:${i % 2 === 0 ? '#ffffff' : '#f8f9fa'};">
              <td style="padding:8px 14px; color:#2c3e50; font-size:12px; font-weight:700; border-bottom:1px solid #dee2e6;">${codigo}</td>
              <td style="padding:8px 14px; color:#2c3e50; font-size:12px; font-weight:600; border-bottom:1px solid #dee2e6;">${nivel}</td>
              <td style="padding:8px 14px; color:#495057; font-size:11px; border-bottom:1px solid #dee2e6;">${desc}</td>
              <td style="padding:8px 14px; color:#495057; font-size:11px; border-bottom:1px solid #dee2e6;">${urg}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>

    <!-- Footer -->
    <div style="border-top:1px solid #000000; padding-top:16px; display:flex; justify-content:space-between; align-items:center;">
      <div>
        <p style="color:#000000; font-size:10px;">KariDent · Sistema de Detección Inteligente de Caries</p>
        <p style="color:#000000; font-size:10px; margin-top:2px;">Documento generado automáticamente — no válido como diagnóstico médico</p>
      </div>
      <p style="color:#000000; font-size:10px;">${fecha}</p>
    </div>

  </div>
  </body>
  </html>
  `;

  const { uri } = await Print.printToFileAsync({ html, base64: false });

  await Sharing.shareAsync(uri, {
    mimeType: 'application/pdf',
    dialogTitle: nombreArchivo,
    UTI: 'com.adobe.pdf',
  });
}