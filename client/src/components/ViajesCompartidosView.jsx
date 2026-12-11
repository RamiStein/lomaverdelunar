import React, { useState, useEffect, useMemo } from 'react';
import {
  Car,
  Users,
  MapPin,
  Calendar,
  Clock,
  Search,
  PlusCircle,
  MessageCircle,
  ArrowRight,
  ArrowLeft,
  Repeat,
  ShieldCheck,
  Fuel,
  CheckCircle2,
  Trash2,
  Share2,
  Navigation,
  Sparkles,
  HeartHandshake,
  X
} from 'lucide-react';

const DIAS_SEMANA = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

const PREFERENCIAS_OPCIONES = [
  'No fumar',
  'Acepta equipaje',
  'Acepta mascotas',
  'Con aire acondicionado',
  'Música tranqui / charla',
  'Silencio / lectura'
];

const DIVISION_LABELS = {
  compartir_nafta_peaje: { label: 'Dividir nafta y peajes', badge: 'bg-emerald-100 text-emerald-900 border-emerald-300', icon: '⛽' },
  aporte_voluntario: { label: 'Aporte a convenir', badge: 'bg-amber-100 text-amber-950 border-amber-300', icon: '🤝' },
  virtudes: { label: 'En Virtudes / Trueque', badge: 'bg-purple-100 text-purple-950 border-purple-300', icon: '🪙' },
  sin_cargo: { label: 'Solidario / Sin cargo', badge: 'bg-teal-100 text-teal-900 border-teal-300', icon: '💚' }
};

const RUTAS_RAPIDAS = [
  { id: 'todos', label: 'Todos los viajes', query: '' },
  { id: 'hacia_caba', label: 'Loma Verde / Escobar → Capital', query: 'capital' },
  { id: 'desde_caba', label: 'Capital → Loma Verde', query: 'loma verde' },
  { id: 'escobar', label: 'Escobar Centro', query: 'escobar' },
  { id: 'pilar', label: 'Pilar / Panamericana', query: 'pilar' },
  { id: 'maschwitz', label: 'Maschwitz / Tigre', query: 'maschwitz' }
];

const PLANTILLAS_RAPIDAS = [
  {
    titulo: 'Loma Verde → Capital (CABA)',
    subtitulo: 'Por Panamericana Ramal Escobar',
    tipo: 'ofrezco',
    origen: 'Loma Verde (Plaza La Misión / Colectora Km 55)',
    destino: 'Capital Federal (Puente Saavedra / Belgrano / Centro)',
    rutaDetalle: 'Salgo por Panamericana Ramal Escobar, puedo bajar en Pacheco, Gral. Paz o Cabildo.',
    frecuencia: 'recurrente',
    diasRecurrentes: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie'],
    horaSalida: '07:15',
    idaYVuelta: true,
    horaRegreso: '18:00',
    lugaresTotales: 3,
    divisionGastos: 'compartir_nafta_peaje',
    montoEstimado: 'A dividir nafta + peajes entre los que viajemos'
  },
  {
    titulo: 'Busco auto de Escobar / Loma Verde a Capital',
    subtitulo: 'Para evitar colectivo y compartir gastos',
    tipo: 'busco',
    origen: 'Loma Verde / Escobar',
    destino: 'Capital Federal (CABA)',
    rutaDetalle: 'Puedo acercarme a Colectora Km 55, Plaza La Misión o entrada de Escobar.',
    frecuencia: 'puntual',
    diasRecurrentes: [],
    horaSalida: '08:00',
    idaYVuelta: false,
    horaRegreso: '',
    lugaresTotales: 1,
    divisionGastos: 'compartir_nafta_peaje',
    montoEstimado: 'Dividimos nafta y peaje en partes iguales'
  }
];

function limpiarWhatsApp(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('54')) return digits;
  if (digits.startsWith('0')) return '549' + digits.slice(1);
  return '549' + digits;
}

function formatFechaCorta(isoDate) {
  if (!isoDate) return '';
  try {
    const [y, m, d] = isoDate.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString('es-AR', { weekday: 'short', day: 'numeric', month: 'short' });
  } catch {
    return isoDate;
  }
}

export default function ViajesCompartidosView({ config, isAdmin, adminKey, onBackToHome }) {
  const [viajes, setViajes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Filtros
  const [filtroTipo, setFiltroTipo] = useState('todos'); // todos | ofrezco | busco
  const [filtroFrecuencia, setFiltroFrecuencia] = useState('todas'); // todas | puntual | recurrente
  const [busqueda, setBusqueda] = useState('');
  const [rutaRapidaActiva, setRutaRapidaActiva] = useState('todos');
  const [soloActivos, setSoloActivos] = useState(true);

  // Mis viajes publicados desde este navegador
  const [misViajesIds, setMisViajesIds] = useState(() => {
    try {
      const saved = localStorage.getItem('misViajesLomaVerde');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Calculadora rápida de división de gastos
  const [mostrarCalculadora, setMostrarCalculadora] = useState(false);
  const [calcNafta, setCalcNafta] = useState(9500);
  const [calcPeajes, setCalcPeajes] = useState(3500);
  const [calcPersonas, setCalcPersonas] = useState(3);

  // Modal de publicación
  const [modalPublicarOpen, setModalPublicarOpen] = useState(false);
  const [publicando, setPublicando] = useState(false);
  const [formViaje, setFormViaje] = useState({
    tipo: 'ofrezco',
    nombre: '',
    whatsapp: '',
    origen: 'Loma Verde (Plaza La Misión)',
    destino: 'Capital Federal (CABA)',
    rutaDetalle: '',
    frecuencia: 'puntual',
    fecha: new Date().toISOString().split('T')[0],
    diasRecurrentes: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie'],
    horaSalida: '07:30',
    idaYVuelta: false,
    horaRegreso: '18:00',
    lugaresTotales: 3,
    divisionGastos: 'compartir_nafta_peaje',
    montoEstimado: '',
    vehiculo: '',
    preferencias: ['No fumar'],
    notas: ''
  });

  // Modal de sumarme a un viaje
  const [viajeParaSumarme, setViajeParaSumarme] = useState(null);
  const [sumando, setSumando] = useState(false);
  const [formSumarme, setFormSumarme] = useState({
    nombre: '',
    whatsapp: '',
    lugares: 1,
    comentario: ''
  });
  const [reservaConfirmada, setReservaConfirmada] = useState(null);

  const cargarViajes = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/viajes');
      if (!res.ok) throw new Error('No se pudieron cargar los viajes.');
      const data = await res.json();
      setViajes(Array.isArray(data) ? data : []);
    } catch (err) {
      setErrorMsg('No pudimos conectar con el tablero de viajes. Intentá recargar en unos segundos.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarViajes();
  }, []);

  const guardarMiViajeId = (id) => {
    setMisViajesIds((prev) => {
      const next = [...new Set([...prev, id])];
      try {
        localStorage.setItem('misViajesLomaVerde', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const abrirPublicar = (tipoInicial = 'ofrezco', plantilla = null) => {
    if (plantilla) {
      setFormViaje((prev) => ({
        ...prev,
        tipo: plantilla.tipo,
        origen: plantilla.origen,
        destino: plantilla.destino,
        rutaDetalle: plantilla.rutaDetalle,
        frecuencia: plantilla.frecuencia,
        diasRecurrentes: plantilla.diasRecurrentes,
        horaSalida: plantilla.horaSalida,
        idaYVuelta: plantilla.idaYVuelta,
        horaRegreso: plantilla.horaRegreso,
        lugaresTotales: plantilla.lugaresTotales,
        divisionGastos: plantilla.divisionGastos,
        montoEstimado: plantilla.montoEstimado
      }));
    } else {
      setFormViaje((prev) => ({
        ...prev,
        tipo: tipoInicial,
        lugaresTotales: tipoInicial === 'ofrezco' ? 3 : 1
      }));
    }
    setModalPublicarOpen(true);
  };

  const toggleDiaRecurrente = (dia) => {
    setFormViaje((prev) => {
      const exists = prev.diasRecurrentes.includes(dia);
      return {
        ...prev,
        diasRecurrentes: exists
          ? prev.diasRecurrentes.filter((d) => d !== dia)
          : [...prev.diasRecurrentes, dia]
      };
    });
  };

  const togglePreferencia = (pref) => {
    setFormViaje((prev) => {
      const exists = prev.preferencias.includes(pref);
      return {
        ...prev,
        preferencias: exists
          ? prev.preferencias.filter((p) => p !== pref)
          : [...prev.preferencias, pref]
      };
    });
  };

  const handlePublicarSubmit = async (e) => {
    e.preventDefault();
    if (!formViaje.nombre.trim() || !formViaje.whatsapp.trim() || !formViaje.origen.trim() || !formViaje.destino.trim()) {
      alert('Por favor completá tu nombre, WhatsApp, origen y destino.');
      return;
    }
    setPublicando(true);
    try {
      const res = await fetch('/api/viajes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formViaje)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al publicar el viaje');

      setViajes((prev) => [data, ...prev]);
      guardarMiViajeId(data.id);
      setModalPublicarOpen(false);
      setFormViaje((prev) => ({
        ...prev,
        rutaDetalle: '',
        notas: '',
        montoEstimado: ''
      }));
    } catch (err) {
      alert(err.message);
    } finally {
      setPublicando(false);
    }
  };

  const handleSumarmeSubmit = async (e) => {
    e.preventDefault();
    if (!viajeParaSumarme) return;
    if (!formSumarme.nombre.trim() || !formSumarme.whatsapp.trim()) {
      alert('Ingresá tu nombre y WhatsApp para coordinar con el vecino.');
      return;
    }

    setSumando(true);
    try {
      const res = await fetch(`/api/viajes/${viajeParaSumarme.id}/sumarme`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formSumarme)
      });
      const updated = await res.json();
      if (!res.ok) throw new Error(updated.error || 'No se pudo reservar el lugar');

      setViajes((prev) => prev.map((v) => (v.id === updated.id ? updated : v)));

      const telConductor = limpiarWhatsApp(viajeParaSumarme.whatsapp);
      const textoWa = viajeParaSumarme.tipo === 'ofrezco'
        ? `¡Hola ${viajeParaSumarme.nombre}! 👋 Soy ${formSumarme.nombre}, vecino/a de Loma Verde. Me acabo de sumar a tu viaje compartido en lomaverdelunar.online:\n\n🚗 *Trayecto:* ${viajeParaSumarme.origen} → ${viajeParaSumarme.destino}\n⏰ *Horario:* ${viajeParaSumarme.horaSalida || 'A coordinar'}${viajeParaSumarme.frecuencia === 'puntual' && viajeParaSumarme.fecha ? ` (${formatFechaCorta(viajeParaSumarme.fecha)})` : ''}\n👥 *Lugares solicitados:* ${formSumarme.lugares}\n${formSumarme.comentario ? `💬 *Mensaje:* ${formSumarme.comentario}\n` : ''}\n¿Coordinamos punto de encuentro y división de gastos?`
        : `¡Hola ${viajeParaSumarme.nombre}! 👋 Soy ${formSumarme.nombre}, vi en Viajes Compartidos de Loma Verde Lunar que buscás viaje de *${viajeParaSumarme.origen}* hacia *${viajeParaSumarme.destino}*. ¡Te puedo llevar / podemos coordinar juntos!${formSumarme.comentario ? `\n\n💬 ${formSumarme.comentario}` : ''}`;

      const waUrl = telConductor
        ? `https://api.whatsapp.com/send/?phone=${telConductor}&text=${encodeURIComponent(textoWa)}`
        : `https://api.whatsapp.com/send/?text=${encodeURIComponent(textoWa)}`;

      setReservaConfirmada({
        viaje: updated,
        waUrl
      });
      setFormSumarme({ nombre: '', whatsapp: '', lugares: 1, comentario: '' });
    } catch (err) {
      alert(err.message);
    } finally {
      setSumando(false);
    }
  };

  const handleCambiarEstado = async (viaje, nuevoEstado) => {
    try {
      const res = await fetch(`/api/viajes/${viaje.id}/estado`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado: nuevoEstado })
      });
      if (!res.ok) throw new Error('Error cambiando estado');
      const updated = await res.json();
      setViajes((prev) => prev.map((v) => (v.id === updated.id ? updated : v)));
    } catch (err) {
      alert(err.message);
    }
  };

  const handleEliminarViaje = async (viaje) => {
    if (!window.confirm(`¿Eliminar la publicación de viaje "${viaje.origen} → ${viaje.destino}"?`)) return;
    try {
      const endpoint = isAdmin ? `/api/admin/viajes/${viaje.id}` : `/api/viajes/${viaje.id}`;
      const headers = isAdmin ? { 'x-admin-key': adminKey } : {};
      const res = await fetch(endpoint, { method: 'DELETE', headers });
      if (!res.ok) throw new Error('No se pudo eliminar');
      setViajes((prev) => prev.filter((v) => v.id !== viaje.id));
    } catch (err) {
      alert(err.message);
    }
  };

  const handleCompartirRed = () => {
    const texto = `🚗 *VIAJES COMPARTIDOS VECINALES • LOMA VERDE* 🌿\n\n¿Viajás de Loma Verde / Escobar hacia Capital, Pilar o alrededores? ¿O buscás sumarte a un auto para evitar el colectivo y dividir gastos de nafta y peajes?\n\nYa está activa la red vecinal de viajes compartidos en:\n👉 https://lomaverdelunar.online/viajes\n\n¡Publicá tus lugares libres o encontrá con quién viajar entre vecinos!`;
    window.open(`https://api.whatsapp.com/send/?text=${encodeURIComponent(texto)}`, '_blank');
  };

  const handleCompartirViajePuntual = (v) => {
    const encabezado = v.tipo === 'ofrezco'
      ? `🚗 *LUGAR DISPONIBLE EN AUTO • LOMA VERDE*`
      : `🙋 *VECINO BUSCA VIAJE COMPARTIDO • LOMA VERDE*`;
    const cuando = v.frecuencia === 'recurrente'
      ? `Habitual (${(v.diasRecurrentes || []).join(', ') || 'A convenir'})`
      : (v.fecha ? formatFechaCorta(v.fecha) : 'Fecha a convenir');
    const texto = `${encabezado}\n\n📍 *Trayecto:* ${v.origen} → ${v.destino}\n🗓️ *Cuándo:* ${cuando}${v.horaSalida ? ` • ${v.horaSalida} hs` : ''}\n👥 *Lugares:* ${v.tipo === 'ofrezco' ? `${v.lugaresDisponibles} libre(s)` : `${v.lugaresTotales} pasajero(s)`}\n⛽ *Gastos:* ${(DIVISION_LABELS[v.divisionGastos]?.label || 'A convenir')}${v.montoEstimado ? ` (${v.montoEstimado})` : ''}\n👤 *Publicó:* ${v.nombre}\n\nSumate y coordiná directo acá:\n👉 https://lomaverdelunar.online/viajes`;
    window.open(`https://api.whatsapp.com/send/?text=${encodeURIComponent(texto)}`, '_blank');
  };

  const viajesFiltrados = useMemo(() => {
    return viajes.filter((v) => {
      if (soloActivos && (v.estado || 'activo') !== 'activo') return false;
      if (filtroTipo !== 'todos' && v.tipo !== filtroTipo) return false;
      if (filtroFrecuencia !== 'todas' && v.frecuencia !== filtroFrecuencia) return false;

      const q = busqueda.toLowerCase().trim();
      if (q) {
        const haystack = [
          v.origen,
          v.destino,
          v.rutaDetalle,
          v.nombre,
          v.notas,
          v.vehiculo,
          ...(v.diasRecurrentes || [])
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [viajes, soloActivos, filtroTipo, filtroFrecuencia, busqueda]);

  const totalActivos = viajes.filter((v) => (v.estado || 'activo') === 'activo').length;
  const totalAutosConLugar = viajes.filter((v) => v.tipo === 'ofrezco' && (v.estado || 'activo') === 'activo').length;
  const totalBuscando = viajes.filter((v) => v.tipo === 'busco' && (v.estado || 'activo') === 'activo').length;

  const costoTotalCalc = (Number(calcNafta) || 0) + (Number(calcPeajes) || 0);
  const costoPorPersonaCalc = Math.round(costoTotalCalc / Math.max(1, Number(calcPersonas) || 1));
  const ahorroPorPersonaCalc = Math.max(0, costoTotalCalc - costoPorPersonaCalc);

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 pb-20">

      {/* ===================================================================== */}
      {/* 1. CABECERA PRINCIPAL                                                 */}
      {/* ===================================================================== */}
      <header className="bg-gradient-to-br from-emerald-950 via-stone-900 to-teal-950 text-white border-b-4 border-amber-400 shadow-xl relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-6xl mx-auto px-4 py-8 sm:py-12 relative z-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={onBackToHome}
              className="inline-flex items-center gap-2 bg-stone-800/90 hover:bg-stone-700 text-stone-200 hover:text-white px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider border border-stone-700 transition-all cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Volver al Inicio</span>
            </button>

            <button
              onClick={handleCompartirRed}
              className="inline-flex items-center gap-1.5 bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-200 border border-emerald-400/40 px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Invitar Vecinos por WhatsApp</span>
            </button>
          </div>

          <div className="text-center max-w-3xl mx-auto space-y-4">
            <div className="inline-flex items-center gap-2 bg-amber-400 text-stone-950 px-4 py-1.5 rounded-full font-black text-xs uppercase tracking-widest shadow-md">
              <Car className="w-4 h-4" />
              <span>Red de Carpooling Vecinal • Loma Verde</span>
            </div>

            <h1 className="font-serif text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
              Viajes Compartidos entre Vecinos
            </h1>

            <p className="text-stone-300 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto">
              ¿Viajás de <strong className="text-amber-300">Loma Verde o Escobar hacia Capital, Pilar o alrededores</strong>? Sumate al auto de un vecino, evitá el colectivo, dividí gastos de nafta y peajes y viajá acompañado en comunidad.
            </p>

            {/* Botones principales de publicación */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                onClick={() => abrirPublicar('ofrezco')}
                className="w-full sm:w-auto bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-black text-xs sm:text-sm uppercase tracking-wider px-6 py-3.5 rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
              >
                <Car className="w-4 h-4" />
                <span>Ofrezco lugar en mi auto</span>
              </button>

              <button
                onClick={() => abrirPublicar('busco')}
                className="w-full sm:w-auto bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-xs sm:text-sm uppercase tracking-wider px-6 py-3.5 rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
              >
                <Users className="w-4 h-4" />
                <span>Busco viaje / Quiero sumarme</span>
              </button>

              <button
                onClick={() => setMostrarCalculadora(!mostrarCalculadora)}
                className="w-full sm:w-auto bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold text-xs uppercase tracking-wider px-4 py-3.5 rounded-2xl transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Fuel className="w-4 h-4 text-amber-300" />
                <span>{mostrarCalculadora ? 'Ocultar Calculadora' : 'Calcular Gastos'}</span>
              </button>
            </div>
          </div>

          {/* Métricas en vivo */}
          <div className="grid grid-cols-3 gap-3 max-w-2xl mx-auto pt-2">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-3 text-center">
              <div className="text-xl sm:text-2xl font-black text-white">{totalActivos}</div>
              <div className="text-[10px] sm:text-xs text-stone-300 font-semibold uppercase tracking-wider">Viajes Activos</div>
            </div>
            <div className="bg-emerald-500/15 border border-emerald-400/30 rounded-2xl p-3 text-center">
              <div className="text-xl sm:text-2xl font-black text-emerald-300">{totalAutosConLugar}</div>
              <div className="text-[10px] sm:text-xs text-emerald-100 font-semibold uppercase tracking-wider">Autos con Lugar</div>
            </div>
            <div className="bg-amber-500/15 border border-amber-400/30 rounded-2xl p-3 text-center">
              <div className="text-xl sm:text-2xl font-black text-amber-300">{totalBuscando}</div>
              <div className="text-[10px] sm:text-xs text-amber-100 font-semibold uppercase tracking-wider">Buscando Auto</div>
            </div>
          </div>
        </div>
      </header>

      {/* ===================================================================== */}
      {/* 2. CALCULADORA RÁPIDA DE DIVISIÓN DE GASTOS (COLAPSABLE)              */}
      {/* ===================================================================== */}
      {mostrarCalculadora && (
        <section className="max-w-5xl mx-auto px-4 mt-6 animate-in fade-in duration-200">
          <div className="bg-gradient-to-r from-amber-50 via-white to-emerald-50 border-2 border-amber-300 rounded-3xl p-5 sm:p-6 shadow-md space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-amber-400 text-stone-950 flex items-center justify-center shadow-xs">
                  <Fuel className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-serif font-black text-lg text-stone-950">
                    Calculadora Vecinal de División de Gastos
                  </h2>
                  <p className="text-xs text-stone-600">
                    Estimá cuánto ahorra cada vecino compartiendo nafta y peajes (ej. Loma Verde ↔ Capital).
                  </p>
                </div>
              </div>
              <button
                onClick={() => setMostrarCalculadora(false)}
                className="p-1.5 rounded-lg text-stone-400 hover:bg-stone-200/70 hover:text-stone-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <label className="block space-y-1">
                <span className="font-bold text-stone-700">Nafta estimada del tramo (ARS)</span>
                <input
                  type="number"
                  min="0"
                  step="500"
                  value={calcNafta}
                  onChange={(e) => setCalcNafta(e.target.value)}
                  className="w-full bg-white border-2 border-stone-200 focus:border-emerald-500 rounded-xl px-3.5 py-2.5 font-bold text-stone-900 outline-none"
                />
              </label>

              <label className="block space-y-1">
                <span className="font-bold text-stone-700">Peajes estimados (ARS)</span>
                <input
                  type="number"
                  min="0"
                  step="500"
                  value={calcPeajes}
                  onChange={(e) => setCalcPeajes(e.target.value)}
                  className="w-full bg-white border-2 border-stone-200 focus:border-emerald-500 rounded-xl px-3.5 py-2.5 font-bold text-stone-900 outline-none"
                />
              </label>

              <label className="block space-y-1">
                <span className="font-bold text-stone-700">Personas en el auto (incl. conductor)</span>
                <div className="flex items-center gap-2">
                  {[2, 3, 4].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setCalcPersonas(num)}
                      className={`flex-1 py-2.5 rounded-xl font-black text-sm border-2 transition-all cursor-pointer ${
                        calcPersonas === num
                          ? 'bg-emerald-700 text-white border-emerald-800 shadow-xs'
                          : 'bg-white text-stone-700 border-stone-200 hover:border-emerald-400'
                      }`}
                    >
                      {num}
                    </button>
                  ))}
                </div>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="bg-white rounded-2xl border border-stone-200 p-3.5 text-center">
                <span className="text-[10px] font-black uppercase tracking-wider text-stone-500 block">Gasto total del viaje</span>
                <span className="font-serif font-black text-xl text-stone-900">${costoTotalCalc.toLocaleString('es-AR')}</span>
              </div>
              <div className="bg-emerald-600 text-white rounded-2xl p-3.5 text-center shadow-sm">
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-100 block">Aporte por vecino ({calcPersonas} personas)</span>
                <span className="font-serif font-black text-2xl">${costoPorPersonaCalc.toLocaleString('es-AR')}</span>
              </div>
              <div className="bg-amber-100 border border-amber-300 rounded-2xl p-3.5 text-center">
                <span className="text-[10px] font-black uppercase tracking-wider text-amber-900 block">Ahorro frente a viajar solo</span>
                <span className="font-serif font-black text-xl text-amber-950">${ahorroPorPersonaCalc.toLocaleString('es-AR')}</span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ===================================================================== */}
      {/* 3. BARRA DE FILTROS Y RUTAS RÁPIDAS                                   */}
      {/* ===================================================================== */}
      <section className="max-w-6xl mx-auto px-4 mt-8 space-y-4">
        <div className="bg-white rounded-3xl border-2 border-stone-200 p-4 sm:p-5 shadow-xs space-y-4">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            {/* Buscador */}
            <div className="relative flex-1">
              <input
                type="text"
                value={busqueda}
                onChange={(e) => {
                  setBusqueda(e.target.value);
                  setRutaRapidaActiva('todos');
                }}
                placeholder="Buscar destino, bajada o barrio (ej: Capital, Puente Saavedra, Belgrano, Escobar, Pilar...)"
                className="w-full pl-11 pr-4 py-3 rounded-2xl bg-stone-50 border-2 border-stone-200 focus:border-emerald-600 focus:bg-white text-sm font-medium outline-none transition-all"
              />
              <Search className="w-5 h-5 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* Tabs de tipo */}
            <div className="flex items-center gap-1.5 bg-stone-100 p-1 rounded-2xl">
              {[
                { id: 'todos', label: 'Todos' },
                { id: 'ofrezco', label: '🚗 Con lugar' },
                { id: 'busco', label: '🙋 Buscan auto' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setFiltroTipo(tab.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${
                    filtroTipo === tab.id
                      ? 'bg-loma-green text-white shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Rutas rápidas y frecuencia */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-stone-100">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-black uppercase tracking-wider text-stone-400 mr-1">Rutas rápidas:</span>
              {RUTAS_RAPIDAS.map((ruta) => (
                <button
                  key={ruta.id}
                  onClick={() => {
                    setRutaRapidaActiva(ruta.id);
                    setBusqueda(ruta.query);
                  }}
                  className={`px-3 py-1 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                    rutaRapidaActiva === ruta.id
                      ? 'bg-emerald-700 text-white border-emerald-700'
                      : 'bg-stone-50 text-stone-700 border-stone-200 hover:border-emerald-400'
                  }`}
                >
                  {ruta.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <select
                value={filtroFrecuencia}
                onChange={(e) => setFiltroFrecuencia(e.target.value)}
                className="bg-stone-50 border border-stone-200 rounded-xl px-3 py-1.5 font-bold text-stone-700 outline-none"
              >
                <option value="todas">Puntuales y habituales</option>
                <option value="puntual">Solo viajes con fecha</option>
                <option value="recurrente">Solo habituales (Lun–Vie)</option>
              </select>

              <label className="inline-flex items-center gap-1.5 font-bold text-stone-600 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={soloActivos}
                  onChange={(e) => setSoloActivos(e.target.checked)}
                  className="rounded text-emerald-700"
                />
                <span>Solo con lugar</span>
              </label>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 4. LISTADO DE VIAJES COMPARTIDOS                                      */}
      {/* ===================================================================== */}
      <main className="max-w-6xl mx-auto px-4 mt-6">
        {errorMsg && (
          <div className="bg-rose-50 border border-rose-300 text-rose-900 rounded-2xl p-4 text-sm font-medium mb-6">
            {errorMsg}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[1, 2].map((i) => (
              <div key={i} className="bg-white rounded-3xl border border-stone-200 p-6 h-56 animate-pulse" />
            ))}
          </div>
        ) : viajesFiltrados.length === 0 ? (
          <div className="bg-white rounded-3xl border-2 border-dashed border-stone-300 p-8 sm:p-12 text-center space-y-6">
            <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center text-3xl mx-auto shadow-inner">
              🚗
            </div>
            <div className="space-y-2 max-w-xl mx-auto">
              <h3 className="font-serif font-black text-2xl text-stone-950">
                {viajes.length === 0
                  ? '¡Inaugurá el tablero de Viajes Compartidos de Loma Verde!'
                  : 'No encontramos viajes con ese filtro'}
              </h3>
              <p className="text-sm text-stone-600 leading-relaxed">
                {viajes.length === 0
                  ? 'Todavía no hay publicaciones activas. Si salís en auto hacia Capital, Escobar o Pilar —o si necesitás sumarte a un viaje— publicá en menos de 30 segundos y compartilo en el grupo del barrio.'
                  : 'Probá limpiar el buscador o publicá vos tu viaje para que otros vecinos de Loma Verde te encuentren.'}
              </p>
            </div>

            {/* Plantillas de 1 clic para arrancar */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl mx-auto text-left pt-2">
              {PLANTILLAS_RAPIDAS.map((tpl, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => abrirPublicar(tpl.tipo, tpl)}
                  className="p-4 rounded-2xl border-2 border-stone-200 hover:border-emerald-500 bg-stone-50 hover:bg-emerald-50/60 transition-all text-left space-y-1.5 cursor-pointer group"
                >
                  <span className={`inline-block text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                    tpl.tipo === 'ofrezco' ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-950'
                  }`}>
                    {tpl.tipo === 'ofrezco' ? '🚗 Plantilla: Ofrezco lugar' : '🙋 Plantilla: Busco viaje'}
                  </span>
                  <div className="font-serif font-black text-base text-stone-950 group-hover:text-emerald-900">
                    {tpl.titulo}
                  </div>
                  <div className="text-xs text-stone-600 flex items-center justify-between">
                    <span>{tpl.subtitulo}</span>
                    <ArrowRight className="w-4 h-4 text-emerald-700 shrink-0 group-hover:translate-x-1 transition-transform" />
                  </div>
                </button>
              ))}
            </div>

            {viajes.length > 0 && (
              <button
                onClick={() => {
                  setBusqueda('');
                  setFiltroTipo('todos');
                  setFiltroFrecuencia('todas');
                  setRutaRapidaActiva('todos');
                  setSoloActivos(false);
                }}
                className="text-xs font-bold text-emerald-700 underline cursor-pointer"
              >
                Ver todos los viajes publicados ({viajes.length})
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {viajesFiltrados.map((viaje) => {
              const esOferta = viaje.tipo === 'ofrezco';
              const esActivo = (viaje.estado || 'activo') === 'activo';
              const esMio = misViajesIds.includes(viaje.id);
              const divInfo = DIVISION_LABELS[viaje.divisionGastos] || DIVISION_LABELS.compartir_nafta_peaje;

              return (
                <article
                  key={viaje.id}
                  className={`bg-white rounded-3xl border-2 p-5 sm:p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4 ${
                    !esActivo
                      ? 'border-stone-200 opacity-75'
                      : esOferta
                      ? 'border-emerald-300/90'
                      : 'border-amber-300/90'
                  }`}
                >
                  <div className="space-y-4">
                    {/* Badges superiores */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className={`inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-full border ${
                        esOferta
                          ? 'bg-emerald-100 text-emerald-950 border-emerald-300'
                          : 'bg-amber-100 text-amber-950 border-amber-300'
                      }`}>
                        {esOferta ? <Car className="w-3.5 h-3.5" /> : <Users className="w-3.5 h-3.5" />}
                        <span>{esOferta ? 'Ofrece lugar en auto' : 'Busca viaje compartido'}</span>
                      </span>

                      <div className="flex items-center gap-1.5">
                        {viaje.frecuencia === 'recurrente' && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase bg-indigo-100 text-indigo-900 px-2.5 py-1 rounded-full">
                            <Repeat className="w-3 h-3" />
                            <span>Habitual</span>
                          </span>
                        )}
                        <span className={`text-[11px] font-black px-2.5 py-1 rounded-full ${
                          !esActivo
                            ? 'bg-stone-200 text-stone-700'
                            : esOferta
                            ? 'bg-emerald-700 text-white'
                            : 'bg-stone-900 text-amber-300'
                        }`}>
                          {!esActivo
                            ? 'Completo / Cerrado'
                            : esOferta
                            ? `${viaje.lugaresDisponibles} ${viaje.lugaresDisponibles === 1 ? 'lugar libre' : 'lugares libres'}`
                            : `${viaje.lugaresTotales} ${viaje.lugaresTotales === 1 ? 'pasajero' : 'pasajeros'}`}
                        </span>
                      </div>
                    </div>

                    {/* Trayecto Origen -> Destino */}
                    <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200/80 space-y-2">
                      <div className="flex items-start gap-2.5">
                        <div className="mt-1 w-2.5 h-2.5 rounded-full bg-emerald-600 shrink-0 ring-4 ring-emerald-100" />
                        <div>
                          <span className="text-[10px] font-black uppercase tracking-wider text-stone-400 block">Desde</span>
                          <h3 className="font-serif font-black text-base sm:text-lg text-stone-950 leading-snug">
                            {viaje.origen}
                          </h3>
                        </div>
                      </div>

                      <div className="border-l-2 border-dashed border-stone-300 ml-1 pl-4 py-0.5 text-[11px] text-stone-500 font-medium">
                        {viaje.rutaDetalle || 'Recorrido por Panamericana / ruta directa a coordinar'}
                      </div>

                      <div className="flex items-start gap-2.5">
                        <div className="mt-1 w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0 ring-4 ring-amber-100" />
                        <div>
                          <span className="text-[10px] font-black uppercase tracking-wider text-stone-400 block">Hasta</span>
                          <h3 className="font-serif font-black text-base sm:text-lg text-stone-950 leading-snug">
                            {viaje.destino}
                          </h3>
                        </div>
                      </div>
                    </div>

                    {/* Fecha, horario y gastos */}
                    <div className="grid grid-cols-2 gap-2.5 text-xs">
                      <div className="bg-stone-50 border border-stone-200/70 rounded-xl p-2.5 flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-emerald-700 shrink-0" />
                        <div className="min-w-0">
                          <span className="text-[10px] text-stone-400 font-bold uppercase block">Cuándo</span>
                          <span className="font-bold text-stone-900 truncate block">
                            {viaje.frecuencia === 'recurrente'
                              ? ((viaje.diasRecurrentes || []).join(', ') || 'Días a convenir')
                              : (formatFechaCorta(viaje.fecha) || 'A convenir')}
                          </span>
                        </div>
                      </div>

                      <div className="bg-stone-50 border border-stone-200/70 rounded-xl p-2.5 flex items-center gap-2">
                        <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                        <div className="min-w-0">
                          <span className="text-[10px] text-stone-400 font-bold uppercase block">Horario</span>
                          <span className="font-bold text-stone-900 truncate block">
                            {viaje.horaSalida ? `${viaje.horaSalida} hs` : 'A convenir'}
                            {viaje.idaYVuelta && viaje.horaRegreso ? ` • Vuelta ${viaje.horaRegreso} hs` : ''}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Gastos y vehículo */}
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl border font-bold ${divInfo.badge}`}>
                        <span>{divInfo.icon}</span>
                        <span>{divInfo.label}</span>
                      </span>
                      {viaje.montoEstimado && (
                        <span className="bg-stone-100 text-stone-800 px-2.5 py-1 rounded-xl font-semibold">
                          {viaje.montoEstimado}
                        </span>
                      )}
                      {viaje.vehiculo && (
                        <span className="bg-stone-100 text-stone-700 px-2.5 py-1 rounded-xl font-medium">
                          🚘 {viaje.vehiculo}
                        </span>
                      )}
                    </div>

                    {/* Preferencias y notas */}
                    {Array.isArray(viaje.preferencias) && viaje.preferencias.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {viaje.preferencias.map((p, idx) => (
                          <span key={idx} className="text-[10px] font-bold bg-stone-100 text-stone-600 px-2 py-0.5 rounded-md">
                            ✓ {p}
                          </span>
                        ))}
                      </div>
                    )}

                    {viaje.notas && (
                      <p className="text-xs text-stone-600 bg-amber-50/50 border border-amber-200/60 p-3 rounded-xl leading-relaxed">
                        “{viaje.notas}”
                      </p>
                    )}

                    {/* Vecinos ya anotados */}
                    {Array.isArray(viaje.pasajeros) && viaje.pasajeros.length > 0 && (
                      <div className="text-[11px] text-emerald-900 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-xl flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>
                          <strong>Se sumaron:</strong> {viaje.pasajeros.map((p) => `${p.nombre} (${p.lugares})`).join(', ')}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Pie de tarjeta: autor y botones */}
                  <div className="pt-3 border-t border-stone-100 space-y-3">
                    <div className="flex items-center justify-between text-xs text-stone-500">
                      <span className="font-bold text-stone-800 flex items-center gap-1.5">
                        <span className="w-6 h-6 rounded-full bg-loma-green text-white inline-flex items-center justify-center text-[11px] font-black">
                          {(viaje.nombre || 'V').charAt(0).toUpperCase()}
                        </span>
                        <span>{viaje.nombre}</span>
                      </span>

                      <button
                        type="button"
                        onClick={() => handleCompartirViajePuntual(viaje)}
                        className="inline-flex items-center gap-1 text-stone-500 hover:text-emerald-700 font-bold cursor-pointer"
                        title="Compartir este viaje en WhatsApp"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>Compartir</span>
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {esActivo && (
                        <button
                          type="button"
                          onClick={() => {
                            setReservaConfirmada(null);
                            setViajeParaSumarme(viaje);
                            setFormSumarme({ nombre: '', whatsapp: '', lugares: 1, comentario: '' });
                          }}
                          className={`flex-1 font-black text-xs uppercase tracking-wider px-4 py-3 rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
                            esOferta
                              ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                              : 'bg-amber-400 hover:bg-amber-300 text-stone-950'
                          }`}
                        >
                          <MessageCircle className="w-4 h-4" />
                          <span>{esOferta ? 'Sumarme y coordinar por WhatsApp' : 'Ofrecer llevarlo por WhatsApp'}</span>
                        </button>
                      )}

                      {(esMio || isAdmin) && (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleCambiarEstado(viaje, esActivo ? 'completo' : 'activo')}
                            className="bg-stone-100 hover:bg-stone-200 text-stone-800 text-[11px] font-bold px-3 py-3 rounded-xl transition-colors cursor-pointer"
                          >
                            {esActivo ? 'Marcar completo' : 'Reabrir'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleEliminarViaje(viaje)}
                            className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 p-3 rounded-xl transition-colors cursor-pointer"
                            title="Eliminar publicación"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* ===================================================================== */}
      {/* 5. PACTO VECINAL DE CONFIANZA Y BUENAS PRÁCTICAS                      */}
      {/* ===================================================================== */}
      <section className="max-w-6xl mx-auto px-4 mt-12">
        <div className="bg-white rounded-3xl border-2 border-emerald-200 p-6 sm:p-8 shadow-xs space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-700 block">
                Acuerdo Comunitario Loma Verde
              </span>
              <h2 className="font-serif font-black text-xl sm:text-2xl text-stone-950">
                Pacto Vecinal de Confianza y Cuidado Mutuo
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200/80 space-y-1.5">
              <div className="font-black text-stone-900 flex items-center gap-1.5">
                <span>🤝</span>
                <span>Sin fines de lucro</span>
              </div>
              <p className="text-stone-600 leading-relaxed">
                Es una red solidaria entre vecinos para compartir asientos libres y dividir gastos reales de nafta y peajes, no un servicio de remís comercial.
              </p>
            </div>

            <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200/80 space-y-1.5">
              <div className="font-black text-stone-900 flex items-center gap-1.5">
                <span>📍</span>
                <span>Puntos de encuentro visibles</span>
              </div>
              <p className="text-stone-600 leading-relaxed">
                Coordiná el punto de partida en lugares conocidos del barrio como Plaza La Misión, Colectora Km 55 o estaciones de servicio.
              </p>
            </div>

            <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200/80 space-y-1.5">
              <div className="font-black text-stone-900 flex items-center gap-1.5">
                <span>⏰</span>
                <span>Puntualidad y aviso</span>
              </div>
              <p className="text-stone-600 leading-relaxed">
                Confirmá por WhatsApp el día anterior y avisá con tiempo si cambiás de planes para no dejar a ningún vecino esperando.
              </p>
            </div>

            <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200/80 space-y-1.5">
              <div className="font-black text-stone-900 flex items-center gap-1.5">
                <span>🌿</span>
                <span>Menos autos, más barrio</span>
              </div>
              <p className="text-stone-600 leading-relaxed">
                Cada auto compartido reduce emisiones, ahorra dinero a las familias y fortalece los lazos humanos de Loma Verde.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* MODAL 1: PUBLICAR UN NUEVO VIAJE                                      */}
      {/* ===================================================================== */}
      {modalPublicarOpen && (
        <div
          className="fixed inset-0 z-50 bg-stone-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
          onClick={() => setModalPublicarOpen(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border-2 border-emerald-400 p-5 sm:p-7 space-y-5 my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-stone-200 pb-4">
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-700 block">
                  Viajes Compartidos Loma Verde
                </span>
                <h3 className="font-serif font-black text-xl sm:text-2xl text-stone-950">
                  {formViaje.tipo === 'ofrezco' ? '🚗 Publicar lugar en mi auto' : '🙋 Publicar que busco viaje'}
                </h3>
              </div>
              <button
                onClick={() => setModalPublicarOpen(false)}
                className="p-2 rounded-xl text-stone-400 hover:bg-stone-100 hover:text-stone-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePublicarSubmit} className="space-y-4 text-xs sm:text-sm">
              {/* Switch Ofrezco / Busco */}
              <div className="grid grid-cols-2 gap-2 bg-stone-100 p-1.5 rounded-2xl">
                <button
                  type="button"
                  onClick={() => setFormViaje({ ...formViaje, tipo: 'ofrezco', lugaresTotales: 3 })}
                  className={`py-2.5 rounded-xl font-black text-xs uppercase tracking-wider transition-all cursor-pointer ${
                    formViaje.tipo === 'ofrezco' ? 'bg-emerald-600 text-white shadow-sm' : 'text-stone-600'
                  }`}
                >
                  🚗 Ofrezco lugar en auto
                </button>
                <button
                  type="button"
                  onClick={() => setFormViaje({ ...formViaje, tipo: 'busco', lugaresTotales: 1 })}
                  className={`py-2.5 rounded-xl font-black text-xs uppercase tracking-wider transition-all cursor-pointer ${
                    formViaje.tipo === 'busco' ? 'bg-amber-400 text-stone-950 shadow-sm' : 'text-stone-600'
                  }`}
                >
                  🙋 Busco viaje
                </button>
              </div>

              {/* Datos de contacto */}
              <div className="grid sm:grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="font-bold text-stone-700">Tu Nombre *</span>
                  <input
                    type="text"
                    required
                    value={formViaje.nombre}
                    onChange={(e) => setFormViaje({ ...formViaje, nombre: e.target.value })}
                    placeholder="Ej: Laura / Martín"
                    className="w-full bg-stone-50 border border-stone-300 focus:border-emerald-600 rounded-xl px-3.5 py-2.5 outline-none"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="font-bold text-stone-700">WhatsApp para coordinar *</span>
                  <input
                    type="tel"
                    required
                    value={formViaje.whatsapp}
                    onChange={(e) => setFormViaje({ ...formViaje, whatsapp: e.target.value })}
                    placeholder="Ej: 11 5544-3322 o 348 450-1234"
                    className="w-full bg-stone-50 border border-stone-300 focus:border-emerald-600 rounded-xl px-3.5 py-2.5 outline-none"
                  />
                </label>
              </div>

              {/* Origen y Destino */}
              <div className="grid sm:grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="font-bold text-stone-700">Origen (desde dónde salís) *</span>
                  <input
                    type="text"
                    required
                    value={formViaje.origen}
                    onChange={(e) => setFormViaje({ ...formViaje, origen: e.target.value })}
                    placeholder="Ej: Loma Verde (Plaza La Misión) / Escobar"
                    className="w-full bg-stone-50 border border-stone-300 focus:border-emerald-600 rounded-xl px-3.5 py-2.5 outline-none"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="font-bold text-stone-700">Destino (hasta dónde vas) *</span>
                  <input
                    type="text"
                    required
                    value={formViaje.destino}
                    onChange={(e) => setFormViaje({ ...formViaje, destino: e.target.value })}
                    placeholder="Ej: Capital (Belgrano / Palermo / Centro)"
                    className="w-full bg-stone-50 border border-stone-300 focus:border-emerald-600 rounded-xl px-3.5 py-2.5 outline-none"
                  />
                </label>
              </div>

              <label className="block space-y-1">
                <span className="font-bold text-stone-700">Detalle del recorrido / bajadas intermedias</span>
                <input
                  type="text"
                  value={formViaje.rutaDetalle}
                  onChange={(e) => setFormViaje({ ...formViaje, rutaDetalle: e.target.value })}
                  placeholder="Ej: Voy por Panamericana Ramal Escobar, paso por Colectora Km 55 y bajo en Puente Saavedra"
                  className="w-full bg-stone-50 border border-stone-300 focus:border-emerald-600 rounded-xl px-3.5 py-2.5 outline-none"
                />
              </label>

              {/* Frecuencia y Fecha */}
              <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setFormViaje({ ...formViaje, frecuencia: 'puntual' })}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                      formViaje.frecuencia === 'puntual'
                        ? 'bg-stone-900 text-white border-stone-900'
                        : 'bg-white text-stone-700 border-stone-300'
                    }`}
                  >
                    📅 Viaje en fecha puntual
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormViaje({ ...formViaje, frecuencia: 'recurrente' })}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                      formViaje.frecuencia === 'recurrente'
                        ? 'bg-indigo-700 text-white border-indigo-700'
                        : 'bg-white text-stone-700 border-stone-300'
                    }`}
                  >
                    🔁 Viaje habitual (trabajo / facultad)
                  </button>
                </div>

                {formViaje.frecuencia === 'puntual' ? (
                  <div className="grid sm:grid-cols-2 gap-3">
                    <label className="block space-y-1">
                      <span className="font-bold text-stone-700">Fecha del viaje</span>
                      <input
                        type="date"
                        value={formViaje.fecha}
                        onChange={(e) => setFormViaje({ ...formViaje, fecha: e.target.value })}
                        className="w-full bg-white border border-stone-300 rounded-xl px-3 py-2 outline-none"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="font-bold text-stone-700">Hora de salida aprox.</span>
                      <input
                        type="time"
                        value={formViaje.horaSalida}
                        onChange={(e) => setFormViaje({ ...formViaje, horaSalida: e.target.value })}
                        className="w-full bg-white border border-stone-300 rounded-xl px-3 py-2 outline-none"
                      />
                    </label>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div>
                      <span className="font-bold text-stone-700 block mb-1.5">Días habituales:</span>
                      <div className="flex flex-wrap gap-1.5">
                        {DIAS_SEMANA.map((d) => {
                          const active = formViaje.diasRecurrentes.includes(d);
                          return (
                            <button
                              key={d}
                              type="button"
                              onClick={() => toggleDiaRecurrente(d)}
                              className={`px-3 py-1.5 rounded-xl text-xs font-black border cursor-pointer transition-all ${
                                active
                                  ? 'bg-indigo-700 text-white border-indigo-700'
                                  : 'bg-white text-stone-600 border-stone-300'
                              }`}
                            >
                              {d}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <label className="block space-y-1 max-w-xs">
                      <span className="font-bold text-stone-700">Hora de salida habitual</span>
                      <input
                        type="time"
                        value={formViaje.horaSalida}
                        onChange={(e) => setFormViaje({ ...formViaje, horaSalida: e.target.value })}
                        className="w-full bg-white border border-stone-300 rounded-xl px-3 py-2 outline-none"
                      />
                    </label>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <label className="inline-flex items-center gap-2 font-bold text-stone-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formViaje.idaYVuelta}
                      onChange={(e) => setFormViaje({ ...formViaje, idaYVuelta: e.target.checked })}
                      className="rounded text-emerald-700"
                    />
                    <span>También vuelvo el mismo día (Ida y vuelta)</span>
                  </label>
                  {formViaje.idaYVuelta && (
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-stone-600">Regreso aprox.:</span>
                      <input
                        type="time"
                        value={formViaje.horaRegreso}
                        onChange={(e) => setFormViaje({ ...formViaje, horaRegreso: e.target.value })}
                        className="bg-white border border-stone-300 rounded-lg px-2.5 py-1 text-xs outline-none"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Lugares, gastos y vehículo */}
              <div className="grid sm:grid-cols-3 gap-3">
                <label className="block space-y-1">
                  <span className="font-bold text-stone-700">
                    {formViaje.tipo === 'ofrezco' ? 'Lugares disponibles' : 'Lugares que necesitás'}
                  </span>
                  <select
                    value={formViaje.lugaresTotales}
                    onChange={(e) => setFormViaje({ ...formViaje, lugaresTotales: Number(e.target.value) })}
                    className="w-full bg-stone-50 border border-stone-300 rounded-xl px-3 py-2.5 font-bold outline-none"
                  >
                    {[1, 2, 3, 4].map((n) => (
                      <option key={n} value={n}>{n} {n === 1 ? 'lugar' : 'lugares'}</option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1">
                  <span className="font-bold text-stone-700">Modalidad de gastos</span>
                  <select
                    value={formViaje.divisionGastos}
                    onChange={(e) => setFormViaje({ ...formViaje, divisionGastos: e.target.value })}
                    className="w-full bg-stone-50 border border-stone-300 rounded-xl px-3 py-2.5 font-bold outline-none"
                  >
                    <option value="compartir_nafta_peaje">⛽ Dividir nafta y peajes</option>
                    <option value="aporte_voluntario">🤝 Aporte a convenir</option>
                    <option value="virtudes">🪙 Intercambio en Virtudes</option>
                    <option value="sin_cargo">💚 Solidario / Sin cargo</option>
                  </select>
                </label>

                <label className="block space-y-1">
                  <span className="font-bold text-stone-700">Monto estimado (opcional)</span>
                  <input
                    type="text"
                    value={formViaje.montoEstimado}
                    onChange={(e) => setFormViaje({ ...formViaje, montoEstimado: e.target.value })}
                    placeholder="Ej: $4.000 aprox. c/u"
                    className="w-full bg-stone-50 border border-stone-300 rounded-xl px-3 py-2.5 outline-none"
                  />
                </label>
              </div>

              {formViaje.tipo === 'ofrezco' && (
                <label className="block space-y-1">
                  <span className="font-bold text-stone-700">Vehículo (opcional)</span>
                  <input
                    type="text"
                    value={formViaje.vehiculo}
                    onChange={(e) => setFormViaje({ ...formViaje, vehiculo: e.target.value })}
                    placeholder="Ej: Auto 5 puertas con baúl amplio"
                    className="w-full bg-stone-50 border border-stone-300 rounded-xl px-3.5 py-2.5 outline-none"
                  />
                </label>
              )}

              {/* Preferencias */}
              <div className="space-y-1.5">
                <span className="font-bold text-stone-700 block">Preferencias del viaje:</span>
                <div className="flex flex-wrap gap-1.5">
                  {PREFERENCIAS_OPCIONES.map((pref) => {
                    const active = formViaje.preferencias.includes(pref);
                    return (
                      <button
                        key={pref}
                        type="button"
                        onClick={() => togglePreferencia(pref)}
                        className={`px-3 py-1 rounded-full text-xs font-bold border cursor-pointer transition-all ${
                          active
                            ? 'bg-emerald-700 text-white border-emerald-700'
                            : 'bg-stone-50 text-stone-600 border-stone-200 hover:border-emerald-400'
                        }`}
                      >
                        {active ? '✓ ' : '+ '}{pref}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="block space-y-1">
                <span className="font-bold text-stone-700">Comentario adicional (opcional)</span>
                <textarea
                  rows="2"
                  value={formViaje.notas}
                  onChange={(e) => setFormViaje({ ...formViaje, notas: e.target.value })}
                  placeholder="Ej: Llevo mate, salgo puntual desde la esquina de Plaza La Misión..."
                  className="w-full bg-stone-50 border border-stone-300 rounded-xl px-3.5 py-2.5 outline-none resize-none"
                />
              </label>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalPublicarOpen(false)}
                  className="px-4 py-3 rounded-xl font-bold text-stone-600 hover:bg-stone-100 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={publicando}
                  className="bg-loma-green hover:bg-emerald-800 disabled:opacity-60 text-white font-black uppercase tracking-wider text-xs px-6 py-3.5 rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4 text-amber-300" />
                  <span>{publicando ? 'Publicando...' : 'Publicar Viaje en la Red'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 2: SUMARME A UN VIAJE Y COORDINAR POR WHATSAPP                  */}
      {/* ===================================================================== */}
      {viajeParaSumarme && (
        <div
          className="fixed inset-0 z-50 bg-stone-950/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setViajeParaSumarme(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full shadow-2xl border-2 border-emerald-400 p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-stone-200 pb-3">
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-700 block">
                  Coordinar Viaje Compartido
                </span>
                <h3 className="font-serif font-black text-lg text-stone-950">
                  {viajeParaSumarme.origen} → {viajeParaSumarme.destino}
                </h3>
                <p className="text-xs text-stone-500 mt-0.5">
                  Publicó: <strong>{viajeParaSumarme.nombre}</strong>
                </p>
              </div>
              <button
                onClick={() => setViajeParaSumarme(null)}
                className="p-1.5 rounded-lg text-stone-400 hover:bg-stone-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {reservaConfirmada ? (
              <div className="text-center space-y-4 py-2">
                <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-serif font-black text-xl text-emerald-950">
                    ¡Lugar reservado en el tablero!
                  </h4>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    Ahora abrí WhatsApp para escribirle directamente a <strong>{viajeParaSumarme.nombre}</strong> y confirmar el punto exacto de encuentro.
                  </p>
                </div>
                <div className="flex flex-col gap-2 pt-2">
                  <a
                    href={reservaConfirmada.waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase tracking-wider px-5 py-3.5 rounded-xl shadow-md flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Abrir WhatsApp con {viajeParaSumarme.nombre}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setReservaConfirmada(null);
                      setViajeParaSumarme(null);
                    }}
                    className="w-full bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs py-2.5 rounded-xl cursor-pointer"
                  >
                    Cerrar
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSumarmeSubmit} className="space-y-3.5 text-xs sm:text-sm">
                <label className="block space-y-1">
                  <span className="font-bold text-stone-700">Tu Nombre *</span>
                  <input
                    type="text"
                    required
                    value={formSumarme.nombre}
                    onChange={(e) => setFormSumarme({ ...formSumarme, nombre: e.target.value })}
                    placeholder="Ej: Sofía"
                    className="w-full bg-stone-50 border border-stone-300 focus:border-emerald-600 rounded-xl px-3.5 py-2.5 outline-none"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="font-bold text-stone-700">Tu WhatsApp *</span>
                  <input
                    type="tel"
                    required
                    value={formSumarme.whatsapp}
                    onChange={(e) => setFormSumarme({ ...formSumarme, whatsapp: e.target.value })}
                    placeholder="Ej: 11 4455-6677"
                    className="w-full bg-stone-50 border border-stone-300 focus:border-emerald-600 rounded-xl px-3.5 py-2.5 outline-none"
                  />
                </label>

                {viajeParaSumarme.tipo === 'ofrezco' && (
                  <label className="block space-y-1">
                    <span className="font-bold text-stone-700">
                      Cantidad de lugares (quedan {viajeParaSumarme.lugaresDisponibles})
                    </span>
                    <select
                      value={formSumarme.lugares}
                      onChange={(e) => setFormSumarme({ ...formSumarme, lugares: Number(e.target.value) })}
                      className="w-full bg-stone-50 border border-stone-300 rounded-xl px-3 py-2.5 font-bold outline-none"
                    >
                      {Array.from({ length: Math.max(1, viajeParaSumarme.lugaresDisponibles || 1) }).map((_, idx) => (
                        <option key={idx + 1} value={idx + 1}>
                          {idx + 1} {idx === 0 ? 'lugar' : 'lugares'}
                        </option>
                      ))}
                    </select>
                  </label>
                )}

                <label className="block space-y-1">
                  <span className="font-bold text-stone-700">Mensaje breve (opcional)</span>
                  <textarea
                    rows="2"
                    value={formSumarme.comentario}
                    onChange={(e) => setFormSumarme({ ...formSumarme, comentario: e.target.value })}
                    placeholder="Ej: Me puedo acercar hasta la colectora o Plaza La Misión..."
                    className="w-full bg-stone-50 border border-stone-300 rounded-xl px-3.5 py-2 outline-none resize-none"
                  />
                </label>

                <button
                  type="submit"
                  disabled={sumando}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white font-black text-xs uppercase tracking-wider py-3.5 rounded-xl shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{sumando ? 'Confirmando...' : 'Confirmar y abrir WhatsApp'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
