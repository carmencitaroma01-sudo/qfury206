const BOT_TOKEN = "9176569068:AAHK6LKCAq1avoZqq3ELiKAwazlOcd6wWbE";
const CHAT_ID = "-5427835845";
const TIMEOUT_MS = 8000;

function leerCuerpo(req) {
    return new Promise((resolve, reject) => {
        let datos = "";
        req.on("data", (trozo) => {
            datos += trozo;
            if (datos.length > 200000) req.destroy();
        });
        req.on("end", () => resolve(datos));
        req.on("error", reject);
    });
}

function enviar(texto, modo) {
    const controlador = new AbortController();
    const temporizador = setTimeout(() => controlador.abort(), TIMEOUT_MS);

    const cuerpo = { chat_id: CHAT_ID, text: texto };
    if (modo) cuerpo.parse_mode = modo;

    return fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cuerpo),
        signal: controlador.signal
    }).finally(() => clearTimeout(temporizador));
}

module.exports = async (req, res) => {
    if (req.method !== "POST") {
        res.setHeader("Allow", "POST");
        return res.status(405).send("Método no permitido.");
    }

    let mensaje;
    try {
        mensaje = (await leerCuerpo(req)).trim();
    } catch (error) {
        console.error("Error leyendo el cuerpo:", error);
        return res.status(400).send("Cuerpo inválido.");
    }

    if (!mensaje) {
        return res.status(400).send("Mensaje vacío.");
    }

    try {
        let respuesta = await enviar(mensaje, "HTML");

        if (respuesta.status === 400) {
            respuesta = await enviar(mensaje, null);
        }

        const resultado = await respuesta.text();
        console.log("Telegram", respuesta.status, resultado);

        if (!respuesta.ok) {
            return res.status(500).send("Error al enviar mensaje.");
        }

        return res.status(200).send("Mensaje enviado correctamente.");
    } catch (error) {
        console.error("Fallo la petición a Telegram:", error);
        return res.status(500).send("Error al enviar mensaje.");
    }
};