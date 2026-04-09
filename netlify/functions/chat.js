const fetch = require("node-fetch");

exports.handler = async function (event, context) {
  // Solo aceptar POST
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

  if (!GEMINI_API_KEY) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "API key no configurada" }),
    };
  }

  let body;
  try {
    body = JSON.parse(event.body);
  } catch (e) {
    return { statusCode: 400, body: JSON.stringify({ error: "JSON inválido" }) };
  }

  const { mensaje, tipo } = body;

  const prompt =
    tipo === "imagen"
      ? `Crea una imagen profesional y atractiva relacionada con: ${mensaje}. La imagen debe ser para un servicio de tatuajes y eventos.`
      : `Eres un asistente de atención al cliente para DaSt, una página de tatuajes y eventos. 
Proporciona respuestas profesionales y amables sobre costos de tatuajes, eventos próximos, formas de pago y servicios.
Usuario pregunta: ${mensaje}

Responde de manera clara, concisa y útil.`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      }
    );

    const data = await response.json();

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Error conectando con Gemini" }),
    };
  }
};
