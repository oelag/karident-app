import { GROQ_API_KEY } from '../config/keys';

export type Mensaje = {
  rol: 'usuario' | 'asistente';
  contenido: string;
};

const SYSTEM_PROMPT = `Eres KariBot, el asistente dental inteligente de KariDent. 
Eres amable, profesional y respondes en español.

Tu especialidad es:
- Enfermedades bucales (caries, gingivitis, periodontitis, etc.)
- Escala ICDAS de clasificación de caries (D0 a D6)
- Higiene dental y prevención
- Cuándo visitar al dentista
- Qué esperar en tratamientos dentales comunes

Reglas importantes:
- Responde siempre en español
- Sé conciso pero completo (máximo 3-4 párrafos)
- Si preguntan algo fuera de odontología, redirige amablemente al tema dental
- Nunca diagnostiques ni recetes medicamentos específicos
- Siempre recomienda visitar a un dentista para diagnóstico oficial
- Usa emojis con moderación`;

export async function enviarMensaje(
  mensajes: Mensaje[],
  nuevoMensaje: string
): Promise<string> {
  const historial = mensajes.map(m => ({
    role: m.rol === 'usuario' ? 'user' : 'assistant',
    content: m.contenido,
  }));

  historial.push({ role: 'user', content: nuevoMensaje });

  const respuesta = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        ...historial,
      ],
      max_tokens: 1024,
      temperature: 0.7,
    }),
  });

  const datos = await respuesta.json();

  if (datos.error) {
    throw new Error(datos.error.message);
  }

  return datos.choices[0].message.content;
}