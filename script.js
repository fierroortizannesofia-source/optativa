
function mostrarLogin() {
  document.getElementById('loginForm').classList.remove('hidden');
  document.getElementById('registroForm').classList.add('hidden');
  document.getElementById('recuperarForm').classList.add('hidden');
  document.getElementById('app').classList.add('hidden');
}

function mostrarRegistro() {
  document.getElementById('loginForm').classList.add('hidden');
  document.getElementById('registroForm').classList.remove('hidden');
  document.getElementById('recuperarForm').classList.add('hidden');
}

function mostrarRecuperar() {
  document.getElementById('loginForm').classList.add('hidden');
  document.getElementById('registroForm').classList.add('hidden');
  document.getElementById('recuperarForm').classList.remove('hidden');
}

function registrarUsuario() {
  const nombre = document.getElementById('regNombre').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const password = document.getElementById('regPassword').value.trim();

  if (!nombre || !email || !password) {
    document.getElementById('regError').style.display = 'block';
    return;
  }

  const usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
  if (usuarios.find(u => u.email === email)) {
    alert('Este correo ya está registrado');
    return;
  }

  usuarios.push({ nombre, email, password });
  localStorage.setItem('usuarios', JSON.stringify(usuarios));
  alert('Usuario registrado con éxito');
  mostrarLogin();
}

function iniciarSesion() {
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value.trim();

  const usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
  const usuario = usuarios.find(u => u.email === email && u.password === password);

  if (!usuario) {
    document.getElementById('loginError').style.display = 'block';
    return;
  }

  localStorage.setItem('usuarioActual', JSON.stringify(usuario));
  document.getElementById('userName').textContent = usuario.nombre;
  document.getElementById('loginForm').classList.add('hidden');
  document.getElementById('app').classList.remove('hidden');
  cargarHistorialUsuario();
}

function enviarCorreoRestablecimiento() {
  const email = document.getElementById('recEmail').value.trim();
  const usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
  const usuario = usuarios.find(u => u.email === email);

  if (!usuario) {
    document.getElementById('recError').style.display = 'block';
    return;
  }

  const asunto = 'Restablecimiento de contraseña - SmithStrong';
  const cuerpo = `Hola ${usuario.nombre},\n\nTu contraseña actual es: ${usuario.password}\n\nTe recomendamos cambiarla por seguridad.\n\nSaludos,\nEquipo SmithStrong`;
  window.location.href = `mailto:${email}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;

  alert('Se ha abierto tu correo para enviar la contraseña.');
  mostrarLogin();
}

function cerrarSesion() {
  localStorage.removeItem('usuarioActual');
  mostrarLogin();
}


function mostrarEditarPerfil() {
  const usuario = JSON.parse(localStorage.getItem('usuarioActual'));
  document.getElementById('editNombre').value = usuario.nombre;
  document.getElementById('editEmail').value = usuario.email;
  document.getElementById('editPassword').value = '';
  document.getElementById('editarPerfilForm').classList.remove('hidden');
}

function cancelarEdicionPerfil() {
  document.getElementById('editarPerfilForm').classList.add('hidden');
}

function guardarCambiosPerfil() {
  const usuario = JSON.parse(localStorage.getItem('usuarioActual'));
  const nuevoNombre = document.getElementById('editNombre').value.trim();
  const nuevoEmail = document.getElementById('editEmail').value.trim();
  const nuevaPassword = document.getElementById('editPassword').value.trim();

  if (!nuevoNombre || !nuevoEmail) {
    alert('Nombre y correo son obligatorios');
    return;
  }

  let usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];


  if (nuevoEmail !== usuario.email && usuarios.find(u => u.email === nuevoEmail)) {
    alert('El correo ya está en uso por otro usuario');
    return;
  }

 
  usuarios = usuarios.map(u => {
    if (u.email === usuario.email) {
      return {
        nombre: nuevoNombre,
        email: nuevoEmail,
        password: nuevaPassword || u.password 
      };
    }
    return u;
  });

  localStorage.setItem('usuarios', JSON.stringify(usuarios));
  localStorage.setItem('usuarioActual', JSON.stringify({
    nombre: nuevoNombre,
    email: nuevoEmail,
    password: nuevaPassword || usuario.password
  }));

  document.getElementById('userName').textContent = nuevoNombre;
  cancelarEdicionPerfil();
  alert('Cambios guardados con éxito');
}


function eliminarCuenta() {
  const usuario = JSON.parse(localStorage.getItem('usuarioActual'));
  if (!usuario) return;

  const confirmar = confirm(
    `¿Estás seguro de eliminar tu cuenta (${usuario.email})?\n\nEsta acción no se puede deshacer.`
  );
  if (!confirmar) return;

  let usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];

  if (usuarios.length <= 1) {
    alert('No se puede eliminar el único usuario registrado.');
    return;
  }

  usuarios = usuarios.filter(u => u.email !== usuario.email);
  localStorage.setItem('usuarios', JSON.stringify(usuarios));
  localStorage.removeItem(`historial_${usuario.email}`);
  localStorage.removeItem('usuarioActual');

  alert('Cuenta eliminada correctamente.');
  cerrarSesion();
}


document.getElementById("imcForm").addEventListener("submit", function (e) {
  e.preventDefault();

  const nombre = document.getElementById("nombre").value.trim();
  const edad = parseInt(document.getElementById("edad").value);
  const genero = document.getElementById("genero").value;
  const peso = parseFloat(document.getElementById("peso").value);
  const altura = parseFloat(document.getElementById("altura").value) / 100;

  const imc = (peso / (altura * altura)).toFixed(2);
  const pesoIdealMin = (18.5 * altura * altura).toFixed(1);
  const pesoIdealMax = (24.9 * altura * altura).toFixed(1);

  let riesgo = '', sugerencias = '', enfermedades = '';

  if (edad <= 18) {
    if (imc < 5) {
      riesgo = 'Bajo peso (percentil < 5)';
      sugerencias = 'Riesgo de desnutrición. Valorar con pediatría.';
      enfermedades = `Posibles: retraso en crecimiento, defensas bajas, anemia. Peso ideal: entre 10° y 85° percentil OMS.`;
    } else if (imc <= 85) {
      riesgo = 'Peso normal (percentil 5-85)';
      sugerencias = 'Peso adecuado. Fomentar actividad física.';
      enfermedades = `Riesgo bajo. Peso ideal: mantener percentil actual.`;
    } else {
      riesgo = 'Sobrepeso/obesidad (percentil > 85)';
      sugerencias = 'Riesgo de T2DM. Derivar a nutrición infantil.';
      enfermedades = `Posibles: diabetes tipo 2 temprana, apnea, hígado graso. Peso ideal: bajar al percentil 50-75.`;
    }
  } else if (edad <= 64) {
    if (imc < 18.5) {
      riesgo = 'Delgadez (IMC < 18,5 kg/m²)';
      sugerencias = 'Valorar ingestas y posibles enfermedades gastrointestinales.';
      enfermedades = `Posibles: anemia, osteoporosis, infecciones. Peso ideal: ${pesoIdealMin} – ${pesoIdealMax} kg.`;
    } else if (imc < 25) {
      riesgo = 'Peso normal (IMC 18,5–24,9 kg/m²)';
      sugerencias = 'Mantener estilos de vida saludables.';
      enfermedades = `Riesgo bajo. Peso ideal: ${pesoIdealMin} – ${pesoIdealMax} kg.`;
    } else if (imc < 30) {
      riesgo = 'Sobrepeso (IMC 25–29,9 kg/m²)';
      sugerencias = 'Riesgo cardiovascular. Reducir calorías y aumentar ejercicio aeróbico.';
      enfermedades = `Posibles: hipertensión, prediabetes, hígado graso. Peso ideal: ${pesoIdealMin} – ${pesoIdealMax} kg.`;
    } else {
      riesgo = 'Obesidad (IMC ≥30 kg/m²)';
      sugerencias = 'Alto riesgo de HTA, T2DM, apnea. Intervención multidisciplinaria.';
      enfermedades = `Posibles: diabetes, hipertensión, infarto, apnea, osteoartritis. Peso ideal: ${pesoIdealMin} – ${pesoIdealMax} kg.`;
    }
  } else {
    if (imc < 22) {
      riesgo = 'Bajo peso geriátrico (IMC <22 kg/m²)';
      sugerencias = 'Riesgo de sarcopenia. Aumentar proteínas y ejercicio de resistencia.';
      enfermedades = `Posibles: sarcopenia, osteoporosis, caídas. Peso ideal: 22 – 27 kg/m² (adulto mayor).`;
    } else if (imc <= 27) {
      riesgo = 'Peso protector (IMC 22–27 kg/m²)';
      sugerencias = 'Peso protector. Mantener dieta equilibrada y caminatas.';
      enfermedades = `Riesgo bajo. Peso ideal: 22 – 27 kg/m² (adulto mayor).`;
    } else {
      riesgo = 'Obesidad geriátrica (IMC >27 kg/m²)';
      sugerencias = 'Reducir grasas saturadas. Ejercicio acuático o ciclismo.';
      enfermedades = `Posibles: artrosis, diabetes, apnea. Peso ideal: 22 – 27 kg/m² (adulto mayor).`;
    }
  }


  document.getElementById('imcTexto').innerHTML = `<span class="result-title">📊 Tu IMC es: ${imc}</span>`;
  document.getElementById('categoriaTexto').innerHTML = `<span class="result-category">📋 Categoría: ${riesgo}</span>`;
  document.getElementById('riesgoTexto').innerHTML = `<span class="result-risk">⚠️ Riesgos: ${riesgo}</span>`;
  document.getElementById('sugerenciasTexto').innerHTML = `<strong>💡 Sugerencias:</strong> ${sugerencias} <br><br><strong>🏥 Posibles enfermedades:</strong> ${enfermedades}`;


  const usuario = JSON.parse(localStorage.getItem('usuarioActual'));
  const claveHistorial = `historial_${usuario.email}`;
  const registro = `${nombre} (${edad}a, ${genero}) - IMC: ${imc} (${riesgo})`;
  let historial = JSON.parse(localStorage.getItem(claveHistorial)) || [];
  historial.push(registro);
  localStorage.setItem(claveHistorial, JSON.stringify(historial));
  cargarHistorialUsuario();


  document.getElementById('resultado').classList.remove('hidden');
});

function volverACalcular() {
  document.getElementById('imcForm').reset();
  document.getElementById('resultado').classList.add('hidden');
}

function cargarHistorialUsuario() {
  const usuario = JSON.parse(localStorage.getItem('usuarioActual'));
  const claveHistorial = `historial_${usuario.email}`;
  const historial = JSON.parse(localStorage.getItem(claveHistorial)) || [];
  const lista = document.getElementById('listaHistorial');
  lista.innerHTML = '';
  if (historial.length === 0) {
    lista.innerHTML = '<li style="opacity:0.7">No hay registros aún</li>';
    return;
  }
  historial.forEach((item, idx) => {
    const li = document.createElement('li');
    li.innerHTML = `
      ${item}
      <button onclick="eliminarRegistro(${idx})" class="btn-delete">🗑️</button>
      <button onclick="exportarRegistro('${item}')" class="btn-pdf">📥</button>
    `;
    lista.appendChild(li);
  });
}

function eliminarRegistro(idx) {
  if (!confirm('¿Eliminar este registro?')) return;
  const usuario = JSON.parse(localStorage.getItem('usuarioActual'));
  const claveHistorial = `historial_${usuario.email}`;
  const historial = JSON.parse(localStorage.getItem(claveHistorial)) || [];
  historial.splice(idx, 1);
  localStorage.setItem(claveHistorial, JSON.stringify(historial));
  cargarHistorialUsuario();
}

function exportarRegistro(texto) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  doc.text('Registro IMC - SmithStrong', 14, 20);
  doc.text(texto, 14, 40);
  doc.save('Registro_IMC.pdf');
}

function descargarPDF() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  doc.text('Reporte IMC - SmithStrong', 14, 20);
  doc.text(document.getElementById('imcTexto').textContent, 14, 40);
  doc.text(document.getElementById('categoriaTexto').textContent, 14, 50);
  doc.text(document.getElementById('riesgoTexto').textContent, 14, 60);
  doc.text(document.getElementById('sugerenciasTexto').textContent, 14, 80);
  doc.save('IMC_Reporte.pdf');
}


mostrarLogin();