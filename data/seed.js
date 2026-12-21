const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, 'database.json');

async function seed() {
  const passwordHash = await bcrypt.hash('123456', 10);

  const usuarios = [
    {
      id: 'usr-a-1',
      email: 'usuario.a@example.com',
      password_hash: passwordHash,
      nombre: 'Usuario A (Con Datos)',
      nivel_educativo: 'Universidad',
      preferencias: 'Clases online de programación y matemáticas',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 'usr-b-2',
      email: 'usuario.b@example.com',
      password_hash: passwordHash,
      nombre: 'Usuario B (Sin Datos)',
      nivel_educativo: 'Secundaria',
      preferencias: 'Sin reservas ni datos asociados',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ];

  const materiasList = [
    { mat: ['Matemáticas', 'Álgebra'], nivel: 'Bachillerato', precio: 20 },
    { mat: ['Física', 'Termodinámica'], nivel: 'Universidad', precio: 25 },
    { mat: ['Química'], nivel: 'Secundaria', precio: 18 },
    { mat: ['Programación', 'JavaScript'], nivel: 'Universidad', precio: 30 },
    { mat: ['Python', 'Data Science'], nivel: 'Universidad', precio: 35 },
    { mat: ['Inglés', 'B2'], nivel: 'Primaria', precio: 15 },
    { mat: ['Francés'], nivel: 'Secundaria', precio: 20 },
    { mat: ['Historia'], nivel: 'Bachillerato', precio: 18 },
    { mat: ['Biología'], nivel: 'Bachillerato', precio: 22 },
    { mat: ['Filosofía'], nivel: 'Bachillerato', precio: 16 },
    { mat: ['Economía'], nivel: 'Universidad', precio: 28 },
    { mat: ['Estadística'], nivel: 'Universidad', precio: 25 },
    { mat: ['Música', 'Guitarra'], nivel: 'Primaria', precio: 20 },
    { mat: ['Dibujo Técnico'], nivel: 'Bachillerato', precio: 22 }
  ];

  const profesores = [];
  const disponibilidad = [];

  materiasList.forEach((item, index) => {
    const profId = `prof-${index + 1}`;
    profesores.push({
      id: profId,
      id_usuario: 'usr-a-1',
      nombre: `Profesor${index + 1}`,
      apellido: `Apellido${index + 1}`,
      biografia: `Docente especializado en ${item.mat.join(', ')} con amplia experiencia.`,
      nivel_educativo_imparte: item.nivel,
      tematica_imparte: item.mat.join(', '),
      areas_ensenanza: item.mat,
      precio_hora: item.precio,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });

    // Entre 3 y 6 franjas por profesor, con días relativos a hoy (-4..+14 días):
    // mezcla de pasadas (prueban el error al cancelar) y futuras (reservar/cancelar OK)
    const numSlots = 3 + (index % 4);
    const hoy = new Date();
    for (let j = 0; j < numSlots; j++) {
      const offsetDias = -4 + ((index * 2 + j * 3) % 19);
      const hour = 9 + ((index * 2 + j * 3) % 8);
      const inicio = new Date(Date.UTC(hoy.getUTCFullYear(), hoy.getUTCMonth(), hoy.getUTCDate() + offsetDias, hour, 0, 0));
      const fin = new Date(inicio.getTime() + 60 * 60 * 1000);
      disponibilidad.push({
        id: `disp-${index + 1}-${j + 1}`,
        id_profesor: profId,
        fecha_hora_inicio: inicio.toISOString(),
        fecha_hora_fin: fin.toISOString(),
        // disp-1-1 ya está reservada por res-a-1 (abajo): debe nacer no disponible
        disponible: !(index === 0 && j === 0)
      });
    }
  });

  const reservas = [
    {
      id: 'res-a-1',
      id_usuario: 'usr-a-1',
      id_profesor: 'prof-1',
      id_disponibilidad: 'disp-1-1',
      estado: 'confirmada',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ];

  const resenas = [];

  const dbData = {
    usuarios,
    profesores,
    disponibilidad,
    reservas,
    resenas
  };

  fs.writeFileSync(DB_FILE, JSON.stringify(dbData, null, 2), 'utf-8');
  console.log(`Base de datos poblada exitosamente en ${DB_FILE}`);
  console.log(`- ${usuarios.length} usuarios creados (Usuario A y Usuario B)`);
  console.log(`- ${profesores.length} profesores creados (mínimo 12 requerido)`);
  console.log(`- ${reservas.length} reserva asociada al Usuario A`);
}

seed().catch(console.error);
