import React, { useState, useEffect } from 'react';
import { Calendar, MapPin, Sparkles, Moon, Sun, ArrowRight, Newspaper, HeartHandshake, Download, Eye, X, Compass, Feather, BookOpen, Vote, Palette, Store, Music } from 'lucide-react';
import { getLunarPhase } from '../utils/lunarCalc';
import { getEnergiaDelDia } from '../utils/energiaCalc';

export default function HeroSection({ config, noticias, setActiveTab, openTroquelModal, showMercado }) {
  const [currentDate, setCurrentDate] = useState(() => new Date());

  useEffect(() => {
    const checkDate = () => {
      const now = new Date();
      if (now.getDate() !== currentDate.getDate()) {
        setCurrentDate(now);
      }
    };
    const interval = setInterval(checkDate, 60000);
    window.addEventListener('focus', checkDate);
    document.addEventListener('visibilitychange', checkDate);
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', checkDate);
      document.removeEventListener('visibilitychange', checkDate);
    };
  }, [currentDate]);

  const moon = getLunarPhase(currentDate);
  const energiaHoy = getEnergiaDelDia(config, currentDate);
  const [showFlyerModal, setShowFlyerModal] = useState(false);

  const signoSimbolo = config?.simboloZodiacal || '♉';

  return (
    <div className="relative overflow-hidden pb-16">
      
      {/* ========================================================================= */}
      {/* FONDO DECORATIVO INSPIRADO EN EL FLYER (Atmósfera de Parque, Sol y Guirnaldas) */}
      {/* ========================================================================= */}
      <div className="absolute inset-0 pointer-events-none -z-10 overflow-hidden">
        {/* Luz solar cálida superior derecha */}
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-gradient-to-br from-amber-200/40 via-yellow-100/30 to-transparent blur-3xl" />
        {/* Brillo lunar sutil superior izquierdo */}
        <div className="absolute -top-20 -left-20 w-80 h-80 rounded-full bg-gradient-to-tr from-emerald-100/40 via-teal-50/20 to-transparent blur-2xl" />
        
        {/* Banderines / Guirnalda festiva decorativa (SVG) */}
        <div className="w-full flex justify-center opacity-80 pt-1">
          <svg className="w-full max-w-5xl h-12 text-loma-green" viewBox="0 0 1000 60" fill="none" preserveAspectRatio="none">
            <path d="M0,5 Q250,30 500,10 Q750,30 1000,5" stroke="#2b5329" strokeWidth="2" strokeDasharray="6 4" fill="none" />
            <polygon points="50,9 70,36 90,12" fill="#c48c26" />
            <polygon points="130,15 150,42 170,18" fill="#2b5329" />
            <polygon points="210,21 230,48 250,24" fill="#65773e" />
            <polygon points="290,24 310,50 330,23" fill="#d97706" />
            <polygon points="370,20 390,46 410,17" fill="#2b5329" />
            <polygon points="450,13 470,39 490,11" fill="#c48c26" />
            <polygon points="530,11 550,38 570,14" fill="#65773e" />
            <polygon points="610,18 630,45 650,21" fill="#c48c26" />
            <polygon points="690,23 710,49 730,24" fill="#2b5329" />
            <polygon points="770,22 790,48 810,19" fill="#d97706" />
            <polygon points="850,16 870,42 890,13" fill="#65773e" />
            <polygon points="930,8 950,34 970,5" fill="#c48c26" />
          </svg>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 1. LUNA GRANDE Y HEADER CENTRAL VINTAGE DEL FLYER */}
      {/* ========================================================================= */}
      <div className="max-w-5xl mx-auto px-4 pt-4 sm:pt-8 text-center">

        {/* BANNER DESTACADO DE ALERTA VECINAL: NO A LA ANTENA 5G */}
        <div 
          onClick={() => setActiveTab('antena')}
          className="mb-4 max-w-2xl mx-auto bg-gradient-to-r from-red-700 via-red-800 to-stone-900 text-white p-3 sm:p-3.5 rounded-2xl shadow-md border-2 border-amber-400 cursor-pointer hover:scale-[1.01] transition-transform text-left flex items-center justify-between gap-3 group"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-400 text-stone-950 flex items-center justify-center font-black text-base flex-shrink-0 animate-bounce">
              ⚠️
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-[10px] sm:text-xs font-black uppercase tracking-wider text-amber-300">
                <span>Alerta Vecinal en Loma Verde</span>
                <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-ping" />
              </div>
              <h3 className="font-serif font-bold text-xs sm:text-sm text-white leading-tight">
                No a la Antena 5G de Telmex • Exigimos Fibra Óptica Limpia
              </h3>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-1 bg-white/20 group-hover:bg-white/30 text-white px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-colors flex-shrink-0">
            <span>Ver Alerta</span>
            <ArrowRight className="w-3 h-3" />
          </div>
        </div>

        {/* TARJETA INTERACTIVA: LA ENERGÍA DE HOY (SOL EN LIBRA • LUNA EN SAGITARIO • KIN PERRO ESPECTRAL) */}
        <div 
          onClick={() => setActiveTab('energia')}
          className="mb-6 max-w-2xl mx-auto bg-gradient-to-r from-amber-500 via-amber-600 to-yellow-600 text-stone-950 p-3.5 sm:p-4 rounded-2xl shadow-lg border-2 border-white cursor-pointer hover:scale-[1.01] transition-transform text-left flex items-center justify-between gap-3 group"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-stone-900 text-amber-300 flex items-center justify-center font-black text-lg flex-shrink-0 shadow-xs">
              ☀️
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-[10px] sm:text-xs font-black uppercase tracking-wider text-stone-900">
                <span>La Energía de Hoy • Sincronía 13:20</span>
                <span className="w-1.5 h-1.5 rounded-full bg-stone-900 animate-ping" />
              </div>
              <h3 className="font-serif font-bold text-sm sm:text-base text-stone-950 leading-tight">
                Sol en {energiaHoy.sol.signo} {energiaHoy.sol.simbolo} • Luna en {energiaHoy.luna.signo} {energiaHoy.luna.simbolo} • {energiaHoy.maya.kinNombre} {energiaHoy.maya.selloIcono || '✨'}
              </h3>
              <p className="text-[11px] sm:text-xs text-stone-900/80 line-clamp-1 font-medium">
                {energiaHoy.maya.ondaEncantada}
                {energiaHoy.psicrono?.disponible ? ` • Psicrono: Kin ${energiaHoy.psicrono.kinNumero} (${energiaHoy.psicrono.kinNombre})` : ` • ${energiaHoy.maya.selloPoder}.`}
              </p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-1 bg-stone-900 text-amber-300 group-hover:bg-stone-800 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-colors flex-shrink-0 shadow-xs">
            <span>Ver Sintonía</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* BANNER INTERACTIVO: MURO CÓSMICO & RED SOCIAL (DONDE CONVERGE MI ARTE Y EL ARTE DEL MUNDO) */}
        <div 
          onClick={() => setActiveTab('muro')}
          className="mb-6 max-w-2xl mx-auto bg-gradient-to-r from-purple-950 via-slate-900 to-indigo-950 text-white p-3.5 sm:p-4 rounded-2xl shadow-lg border-2 border-purple-400/70 cursor-pointer hover:scale-[1.01] transition-transform text-left flex items-center justify-between gap-3 group"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/30 border border-purple-400/40 text-purple-200 flex items-center justify-center font-black text-lg flex-shrink-0 shadow-xs">
              🎨
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-[10px] sm:text-xs font-black uppercase tracking-wider text-purple-300">
                <span>Muro Cósmico • Red Social Comunitaria</span>
                <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-ping" />
              </div>
              <h3 className="font-serif font-bold text-sm sm:text-base text-purple-100 leading-tight">
                Donde converge mi arte y el arte del mundo ✨
              </h3>
              <p className="text-[11px] sm:text-xs text-stone-300 line-clamp-1 font-light">
                Poesía, fotos, música y saberes compartidos desde WhatsApp, Instagram, Facebook y el barrio.
              </p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-1 bg-purple-600 hover:bg-purple-500 text-white px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-colors flex-shrink-0 shadow-xs">
            <span>Ver Muro</span>
            <ArrowRight className="w-3 h-3" />
          </div>
        </div>

        {/* BANNER INTERACTIVO: EL DIARIO LUNAR (NOTICIAS Y CRÓNICAS DE CADA LUNA) */}
        <div 
          onClick={() => setActiveTab('diario')}
          className="mb-6 max-w-2xl mx-auto bg-white/95 text-stone-900 p-3.5 sm:p-4 rounded-2xl shadow-md border-2 border-stone-900 cursor-pointer hover:scale-[1.01] transition-transform text-left flex items-center justify-between gap-3 group"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-stone-900 text-amber-300 flex items-center justify-center font-black text-lg flex-shrink-0 shadow-xs">
              📰
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-[10px] sm:text-xs font-black uppercase tracking-wider text-red-700">
                <span>El Diario Lunar • Crónicas de Cada Luna</span>
                <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-ping" />
              </div>
              <h3 className="font-serif font-black text-sm sm:text-base text-stone-950 leading-tight">
                Noticias comunitarias, asambleas y memorias vivas
              </h3>
              <p className="text-[11px] sm:text-xs text-stone-600 line-clamp-1 font-normal">
                Leé la edición de la Luna Llena en Tauro, la lucha vecinal contra la antena y la economía en virtudes.
              </p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-1 bg-stone-900 group-hover:bg-amber-900 text-white px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-colors flex-shrink-0 shadow-xs">
            <span>Leer Diario</span>
            <ArrowRight className="w-3 h-3" />
          </div>
        </div>

        {/* BANNER INTERACTIVO: VIAJES COMPARTIDOS VECINALES (CARPOOLING LOMA VERDE) */}
        <div 
          onClick={() => setActiveTab('viajes')}
          className="mb-6 max-w-2xl mx-auto bg-gradient-to-r from-teal-900 via-emerald-950 to-stone-900 text-white p-3.5 sm:p-4 rounded-2xl shadow-lg border-2 border-amber-400/80 cursor-pointer hover:scale-[1.01] transition-transform text-left flex items-center justify-between gap-3 group"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-400/20 border border-amber-400/50 text-amber-300 flex items-center justify-center font-black text-lg flex-shrink-0 shadow-xs">
              🚗
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-[10px] sm:text-xs font-black uppercase tracking-wider text-amber-300">
                <span>Nuevo • Red Vecinal de Carpooling</span>
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
              </div>
              <h3 className="font-serif font-black text-sm sm:text-base text-white leading-tight">
                Viajes Compartidos: Loma Verde ↔ Escobar ↔ Capital
              </h3>
              <p className="text-[11px] sm:text-xs text-emerald-100/90 line-clamp-1 font-normal">
                Ofrecé lugar en tu auto o sumate con un vecino para evitar el colectivo y dividir nafta y peajes.
              </p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-1 bg-amber-400 hover:bg-amber-300 text-stone-950 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-colors flex-shrink-0 shadow-xs">
            <span>Ver Viajes</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* BANNER INTERACTIVO: GUÍA DE RECICLAJE Y PUNTO VERDE GIRSU */}
        <div 
          onClick={() => setActiveTab('reciclaje')}
          className="mb-6 max-w-2xl mx-auto bg-gradient-to-r from-emerald-900 via-stone-900 to-teal-950 text-white p-3.5 sm:p-4 rounded-2xl shadow-lg border-2 border-emerald-400/80 cursor-pointer hover:scale-[1.01] transition-transform text-left flex items-center justify-between gap-3 group"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/30 border border-emerald-400/50 text-emerald-300 flex items-center justify-center font-black text-lg flex-shrink-0 shadow-xs">
              ♻️
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-[10px] sm:text-xs font-black uppercase tracking-wider text-emerald-300">
                <span>Guía Vecinal • Punto Verde GIRSU</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              </div>
              <h3 className="font-serif font-black text-sm sm:text-base text-white leading-tight">
                ¿Qué se puede tirar y qué no? 🌿 Plástico, Cartón, Metal y Vidrio
              </h3>
              <p className="text-[11px] sm:text-xs text-emerald-100/90 line-clamp-1 font-normal">
                Regla de oro "Limpio y Seco", buscador interactivo y recepción este domingo en la plaza.
              </p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-1 bg-emerald-500 hover:bg-emerald-400 text-stone-950 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-colors flex-shrink-0 shadow-xs">
            <span>Ver Guía</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </div>
        
        {/* LUNA DORADA RADIANTE CON LAURELES BOTÁNICOS */}
        <div className="relative inline-flex flex-col items-center mb-4 group cursor-pointer" onClick={() => setShowFlyerModal(true)}>
          <div className="relative">
            {/* Resplandor áureo */}
            <div className="absolute inset-0 rounded-full bg-amber-300/40 blur-xl scale-125 animate-pulse" />
            
            {/* Disco Lunar */}
            <div className="w-32 h-32 sm:w-44 sm:h-44 rounded-full border-4 border-amber-200/90 shadow-[0_10px_35px_rgba(196,140,38,0.45)] bg-gradient-to-br from-amber-100 via-amber-200 to-yellow-500 relative z-10 flex items-center justify-center overflow-hidden transition-transform duration-500 group-hover:scale-105">
              <div className="absolute inset-0 opacity-40 mix-blend-multiply bg-[radial-gradient(circle_at_30%_35%,rgba(168,111,20,0.6)_8%,transparent_25%),radial-gradient(circle_at_70%_60%,rgba(168,111,20,0.5)_14%,transparent_35%),radial-gradient(circle_at_45%_75%,rgba(168,111,20,0.4)_10%,transparent_30%)]" />
              <span className="text-5xl sm:text-7xl drop-shadow-md select-none transform hover:rotate-6 transition-transform">
                {signoSimbolo}
              </span>
            </div>

            {/* Guirnalda / Laureles botánicos */}
            <div className="absolute -inset-4 sm:-inset-6 z-20 pointer-events-none flex items-center justify-between">
              <span className="text-2xl sm:text-4xl transform -rotate-45 drop-shadow">🌿</span>
              <span className="text-2xl sm:text-4xl transform rotate-45 drop-shadow">🌿</span>
            </div>
          </div>

          {/* Badge informativo de fase en vivo */}
          <div className="mt-3 inline-flex items-center gap-1.5 bg-white/95 text-loma-green border border-loma-wood/40 px-3 py-1 rounded-full text-xs font-bold shadow-sm">
            <span>{moon.emoji}</span>
            <span>Fase actual: {moon.name} ({moon.illumination}%)</span>
          </div>
        </div>

        {/* CINTA / BANNER SUPERIOR: ENCUENTRO VECINAL */}
        <div className="mt-2 mb-3">
          <span className="inline-block bg-loma-green text-amber-100 font-serif font-bold text-xs sm:text-sm uppercase tracking-[0.25em] px-6 py-2 rounded-lg shadow-md border border-amber-300/40 relative">
            ✦ ENCUENTRO VECINAL ✦
          </span>
        </div>

        {/* TÍTULO PRINCIPAL: LUNA LLENA EN TAURO */}
        <h1 className="font-serif text-4xl sm:text-6xl md:text-7xl font-extrabold text-loma-green tracking-tight drop-shadow-sm uppercase">
          LUNA LLENA
        </h1>
        <p className="font-serif italic text-2xl sm:text-4xl text-loma-wood font-normal -mt-1 sm:-mt-2 mb-6 flex items-center justify-center gap-2">
          <span>en {config?.signo || 'Tauro'}</span>
          <span className="text-3xl text-loma-accent font-bold not-italic">{signoSimbolo}</span>
        </p>

        {/* PLACA ORNAMENTADA DE FECHA Y HORARIO */}
        <div className="max-w-2xl mx-auto bg-gradient-to-b from-amber-50/95 to-white/95 border-2 border-loma-accent/60 p-6 sm:p-8 rounded-3xl shadow-[6px_6px_0px_rgba(43,83,41,0.12)] relative backdrop-blur-xs">
          
          {/* DÍA DE LA SEMANA */}
          <div className="text-xs sm:text-sm font-black uppercase tracking-[0.3em] text-loma-accent flex items-center justify-center gap-2 mb-1">
            <span>🌾</span>
            <span>{config?.diaSemanaTexto || 'DOMINGO'}</span>
            <span>🌾</span>
          </div>

          {/* FECHA DEL EVENTO */}
          <div className="font-serif text-3xl sm:text-5xl md:text-6xl font-bold text-loma-green tracking-tight my-1 uppercase">
            {config?.fechaEventoTexto || '5 DE DICIEMBRE'}
          </div>

          {/* HORARIO */}
          <div className="font-serif text-lg sm:text-2xl font-bold text-loma-wood tracking-wide mt-1 mb-2 flex items-center justify-center gap-2">
            <span>✦</span>
            <span>{config?.horarioTexto || 'DE 12 A 18 HS'}</span>
            <span>✦</span>
          </div>

          {/* HORARIOS DETALLADOS FERIANTES & PÚBLICO */}
          <div className="inline-flex items-center gap-1.5 bg-amber-100/95 text-amber-950 border border-amber-300/80 px-3.5 py-1 rounded-full text-xs font-bold mb-4 shadow-2xs">
            <span>🎪</span>
            <span>{config?.horarioArmadoTexto || "Armado feriantes: 15 hs"} • Feria: {config?.horarioPublicoTexto || "16 a 21 hs"}</span>
          </div>

          {/* PLACA VERDE DE UBICACIÓN */}
          <div className="bg-loma-green text-white p-3 sm:p-4 rounded-2xl shadow-inner border border-emerald-900/40 max-w-lg mx-auto">
            <div className="font-serif font-bold text-sm sm:text-base tracking-wider uppercase">
              LOMA VERDE • ESCOBAR
            </div>
            <div className="text-xs sm:text-sm text-emerald-100 flex items-center justify-center gap-1.5 mt-0.5">
              <MapPin className="w-4 h-4 text-amber-300 shrink-0" />
              <span>{config?.lugarTexto || 'Plaza La Misión y Nigromante'}</span>
            </div>
          </div>

          {/* LEMA INSPIRADOR */}
          <p className="font-serif italic text-sm sm:text-base text-gray-700 mt-5 max-w-md mx-auto leading-relaxed">
            "{config?.lema || config?.motto || 'Un encuentro para compartir, conectar y fortalecer nuestra comunidad.'} ♡"
          </p>

          {/* BOTONES DE ACCIÓN RÁPIDA */}
          <div className="flex flex-wrap justify-center gap-3 mt-6 pt-5 border-t border-loma-accent/20">
            <button
              onClick={() => setActiveTab('feria')}
              className="bg-loma-green hover:bg-loma-wood text-white px-5 py-3 rounded-xl font-bold text-xs sm:text-sm uppercase tracking-wider shadow-md hover:-translate-y-0.5 transition-all flex items-center gap-2"
            >
              <Store className="w-4 h-4 text-amber-300" />
              <span>🌿 La Feria & Feriantes</span>
            </button>
            <button
              onClick={() => setActiveTab('directorio')}
              className="bg-emerald-800 hover:bg-emerald-900 text-white px-5 py-3 rounded-xl font-bold text-xs sm:text-sm uppercase tracking-wider shadow-md hover:-translate-y-0.5 transition-all flex items-center gap-2"
            >
              <BookOpen className="w-4 h-4 text-amber-300" />
              <span>Directorio Barrial</span>
            </button>
            <button
              onClick={() => setActiveTab('escenario')}
              className="bg-loma-accent hover:bg-amber-600 text-white px-5 py-3 rounded-xl font-bold text-xs sm:text-sm uppercase tracking-wider shadow-md hover:-translate-y-0.5 transition-all flex items-center gap-2"
            >
              <Music className="w-4 h-4 text-white" />
              <span>Escenario & Música</span>
            </button>
            <button
              onClick={() => setShowFlyerModal(true)}
              className="bg-white hover:bg-amber-50 text-loma-green border-2 border-loma-green px-4 py-3 rounded-xl font-bold text-xs sm:text-sm uppercase tracking-wider hover:-translate-y-0.5 transition-all flex items-center gap-1.5 shadow-xs"
            >
              <Eye className="w-4 h-4 text-loma-accent" />
              <span>Ver Flyer Oficial</span>
            </button>
          </div>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* 2. SECCIÓN DESTACADA: MÍSTICA DE LA LUNA LLENA EN VIVO */}
      {/* ========================================================================= */}
      <div className="max-w-5xl mx-auto px-4 mt-12">
        <div className="bg-gradient-to-r from-emerald-900 via-loma-green to-teal-900 text-white rounded-3xl p-6 sm:p-10 shadow-xl border-2 border-amber-300/40 relative overflow-hidden">
          
          {/* Decoración astronómica de fondo */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-10 -left-10 text-9xl opacity-10 select-none pointer-events-none font-serif">
            {config?.simboloZodiacal || signoSimbolo}
          </div>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
            
            {/* Texto de Mística */}
            <div className="lg:col-span-2">
              <div className="inline-flex items-center gap-2 bg-amber-400/20 text-amber-200 border border-amber-300/30 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-3">
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>Mística del Ciclo Sincrónico • {config?.elemento || 'Tierra Fija 🌿🐂'}</span>
              </div>
              
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-amber-100 mb-3">
                La Magia de la Luna Llena en {config?.signo || 'Tauro'} {config?.simboloZodiacal || signoSimbolo}
              </h2>
              
              <p className="text-emerald-100 text-sm sm:text-base leading-relaxed mb-4">
                {config?.mistica || 'La Luna Llena en Tauro nos enraíza en la belleza y fertilidad de la tierra. Momento de honrar los frutos de la huerta, las manos hacedoras, la economía fraterna y el cuidado paciente de lo que amamos. Conectamos con el valor genuino de la materia viva y la reciprocidad comunitaria. ♉🌿🐂🌾'}
              </p>

              <div className="flex flex-wrap gap-4 text-xs font-semibold text-amber-200/90 pt-2 border-t border-emerald-700/50">
                <span className="flex items-center gap-1">✨ Frecuencia 13:20</span>
                <span className="flex items-center gap-1">🌱 Economía Comunitaria</span>
                <span className="flex items-center gap-1">🎶 Música y Arte en Vivo</span>
                <span className="flex items-center gap-1">🌿 Soberanía Barrial</span>
              </div>
            </div>

            {/* Pizarra de Convocatoria */}
            <div className="bg-stone-900 border-4 border-amber-800/80 p-5 rounded-2xl shadow-2xl text-center transform lg:rotate-1 hover:rotate-0 transition-transform">
              <div className="border border-dashed border-stone-600 p-4 rounded-xl">
                <span className="text-xs font-extrabold uppercase text-amber-400 tracking-widest block mb-1">
                  ✦ CONVOCATORIA ✦
                </span>
                <h3 className="font-serif text-xl sm:text-2xl font-bold text-amber-100 leading-tight">
                  Abierta para Feriantes y Artistas
                </h3>
                <div className="text-2xl my-2 text-rose-300">♡</div>
                <p className="text-stone-300 text-xs leading-relaxed mb-3">
                  ¿Tienes una propuesta artesanal, gastronómica, artística u holística? ¡Súmate a la red!
                </p>
                <button
                  onClick={() => {
                    const el = document.getElementById('seccion-inscripcion');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="w-full bg-loma-accent hover:bg-amber-600 text-white font-bold text-xs uppercase tracking-wider py-2.5 px-3 rounded-lg shadow transition-all"
                >
                  Inscribirme Ahora
                </button>
              </div>
            </div>

          </div>

        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. PROPUESTAS VECINALES: DIRECTORIO Y ESCENARIO */}
      {/* ========================================================================= */}
      <div className="max-w-5xl mx-auto px-4 mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Páginas Amarillas / Directorio */}
        <div className="bg-gradient-to-br from-emerald-50 to-emerald-100/70 p-6 sm:p-8 rounded-3xl border-2 border-loma-green/60 shadow-sm flex flex-col justify-between">
          <div>
            <span className="bg-loma-green text-white text-[10px] font-black uppercase px-2.5 py-1 rounded-full tracking-wider inline-block mb-3">
              Red Comunitaria
            </span>
            <h3 className="font-serif text-2xl font-bold text-loma-green mb-2">
              Directorio de Emprendedores 📖
            </h3>
            <p className="text-xs sm:text-sm text-gray-700 leading-relaxed mb-4">
              Conoce a los artesanos, productores de alimentos agroecológicos, terapeutas y artistas de Loma Verde con contacto directo por WhatsApp e Instagram.
            </p>
          </div>

          <button
            onClick={() => setActiveTab('directorio')}
            className="w-full bg-loma-green hover:bg-loma-wood text-white font-bold text-xs uppercase tracking-wider py-3.5 px-4 rounded-xl shadow transition-all text-center flex items-center justify-center gap-2"
          >
            <BookOpen className="w-4 h-4 text-amber-300" />
            <span>Explorar Directorio Completo</span>
          </button>
        </div>

        {/* Escenario y Cultura */}
        <div className="bg-white/95 backdrop-blur-sm p-6 sm:p-8 rounded-3xl border-2 border-loma-green shadow-sm flex flex-col justify-between">
          <div>
            <span className="bg-loma-accent text-white text-[10px] font-black uppercase px-2.5 py-1 rounded-full tracking-wider inline-block mb-3">
              Música & Encuentro
            </span>
            <h3 className="font-serif text-2xl font-bold text-loma-green mb-2">
              Escenario y Artistas en Vivo 🎶
            </h3>
            <p className="text-xs sm:text-sm text-gray-700 leading-relaxed mb-4">
              Disfruta de música acústica, danzas, poesía y expresiones culturales al aire libre en el corazón de la Plaza La Misión.
            </p>
          </div>

          <button
            onClick={() => setActiveTab('escenario')}
            className="w-full bg-loma-accent hover:bg-amber-600 text-white font-bold text-xs uppercase tracking-wider py-3.5 px-4 rounded-xl shadow transition-all text-center flex items-center justify-center gap-2"
          >
            <Music className="w-4 h-4 text-white" />
            <span>Conocer a los Artistas</span>
          </button>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* 4. EL DIARIO LUNAR • CRÓNICAS Y NOTICIAS                                  */}
      {/* ========================================================================= */}
      {noticias && noticias.length > 0 && (
        <div className="max-w-6xl mx-auto px-4 mt-14">
          
          <div className="text-center space-y-2 mb-8">
            <div className="inline-flex items-center gap-1.5 bg-stone-900 text-amber-300 px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-widest shadow-2xs">
              <Newspaper className="w-3.5 h-3.5" />
              <span>El Diario Lunar • Crónicas de Cada Luna</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl text-stone-950 font-black tracking-tight">
              Noticias & Voces de Nuestra Comunidad 📰
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 max-w-xl mx-auto font-medium">
              Crónicas periodísticas, defensa de la tierra, huertas, feria y memorias de cada plenilunio.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {noticias.slice(0, 3).map((n) => (
              <div 
                key={n.id}
                onClick={() => {
                  setActiveTab('diario');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="bg-white rounded-3xl border-2 border-stone-200 overflow-hidden shadow-2xs hover:shadow-xl transition-all flex flex-col justify-between cursor-pointer group hover:-translate-y-1"
              >
                {n.img && (
                  <div className="relative overflow-hidden aspect-video bg-stone-100">
                    <img 
                      src={n.img} 
                      alt={n.titulo} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-3 left-3 bg-stone-900 text-white text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded shadow-xs">
                      {n.volanta || n.seccionEtiqueta || 'Actualidad'}
                    </span>
                  </div>
                )}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div className="space-y-2">
                    <span className="text-[10px] font-bold text-amber-900 uppercase tracking-wider block">
                      {n.lunaNombre || 'Luna Llena'}
                    </span>
                    <h3 className="font-serif font-black text-base sm:text-lg text-stone-950 leading-snug group-hover:text-amber-900 transition-colors">
                      {n.titulo}
                    </h3>
                    <p className="text-stone-600 text-xs line-clamp-3 leading-relaxed">
                      {n.copete || n.bajada || n.texto}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-stone-100 flex justify-between items-center text-[11px] text-stone-500 font-semibold">
                    <span>{n.fechaTexto || n.fecha || 'Edición Activa'}</span>
                    <span className="text-amber-900 font-bold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                      <span>Leer nota</span>
                      <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-8">
            <button
              onClick={() => {
                setActiveTab('diario');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-2 bg-stone-900 hover:bg-stone-800 text-amber-300 font-bold px-6 py-3 rounded-2xl text-xs uppercase tracking-wider shadow-md transition-all active:scale-95 cursor-pointer"
            >
              <Newspaper className="w-4 h-4" />
              <span>Abrir Portada Completa de El Diario Lunar →</span>
            </button>
          </div>

        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL DE PREVISUALIZACIÓN DEL FLYER OFICIAL */}
      {/* ========================================================================= */}
      {showFlyerModal && (
        <div 
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowFlyerModal(false)}
        >
          <div 
            className="bg-white rounded-3xl max-w-lg w-full p-4 sm:p-6 shadow-2xl relative border-2 border-loma-accent"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-serif font-bold text-lg text-loma-green">
                Flyer Oficial • Luna Llena en {config?.signo || 'Tauro'} {config?.simboloZodiacal || '♉'}
              </h3>
              <button 
                onClick={() => setShowFlyerModal(false)}
                className="p-1 rounded-full text-gray-500 hover:bg-gray-100 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="rounded-2xl overflow-hidden shadow-md border border-gray-200">
              <img 
                src={config?.flyerUrl || "/flyer-geminis.jpg"} 
                alt="Flyer Oficial Luna Llena en Géminis" 
                className="w-full h-auto object-contain max-h-[70vh] mx-auto"
              />
            </div>

            <div className="mt-4 flex justify-between items-center gap-2">
              <span className="text-xs text-gray-500">
                {config?.diaSemanaTexto || 'Domingo'} {config?.fechaEventoTexto || '5 de Diciembre'} • {config?.horarioTexto || 'De 16 a 21 hs (Armado: 15 hs)'}
              </span>
              <a 
                href={config?.flyerUrl || "/flyer-geminis.jpg"} 
                download="Flyer_Loma_Verde_Luna_Geminis.jpg"
                className="bg-loma-green hover:bg-loma-wood text-white px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow transition-all"
              >
                <Download className="w-4 h-4" />
                <span>Descargar HD</span>
              </a>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
