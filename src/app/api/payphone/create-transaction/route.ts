// TODO: integración con PayPhone pendiente.
// Este archivo estaba vacío y rompía el build; responde 501 hasta implementarlo.
export async function POST() {
  return Response.json({ error: "Pagos con PayPhone aún no disponibles" }, { status: 501 });
}
