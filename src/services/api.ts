const IP_SERVIDOR = '192.168.1.15'; // Tu IP ya correcta
const URL_BASE = 'https://karident-backend.onrender.com';

export async function analizarImagen(uriImagen: string): Promise<any> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000); // 30 segundos máximo

  try {
    const formData = new FormData();
    formData.append('file', {
      uri: uriImagen,
      name: 'foto.jpg',
      type: 'image/jpeg',
    } as any);

    const respuesta = await fetch(`${URL_BASE}/analizar`, {
      method: 'POST',
      body: formData,
      signal: controller.signal,
    });

    clearTimeout(timeout);

    const texto = await respuesta.text();
    console.log('Respuesta raw:', texto);
    
    const datos = JSON.parse(texto);
    return datos;

  } catch (error: any) {
    clearTimeout(timeout);
    if (error.name === 'AbortError') {
      throw new Error('El servidor tardó demasiado. Intenta con una imagen más pequeña.');
    }
    throw error;
  }
}