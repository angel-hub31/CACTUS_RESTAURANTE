import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  Users,
  User,
  MessageSquare,
  Send,
  Sparkles,
} from 'lucide-react';
import { RESTAURANT_INFO } from '../data/menuData';

export default function ReservationSection() {
  const [fullName, setFullName] = useState('');
  const [guests, setGuests] = useState('2');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleReservationSubmit = (e) => {
    e.preventDefault();

    if (!fullName.trim() || !guests || !date || !time) {
      setErrorMsg(
        'Por favor completa tu Nombre y Apellido, número de personas, fecha y hora.'
      );
      return;
    }

    setErrorMsg('');

    const lines = [
      `¡Alli Puncha! Solicitud de reserva C.A.C.T.U.S cocina kichwa`,
      `Nombre y apellido: ${fullName.trim()}`,
      `Numero de personas: ${guests}`,
      `Fecha de reserva: ${date}`,
      `Hora de reserva: ${time}`,
      `Notas: ${notes.trim() || 'Ninguna'}`,
    ];

    const encodedText = encodeURIComponent(lines.join('\n'));
    const whatsappUrl = `https://wa.me/${RESTAURANT_INFO.whatsappNumber}?text=${encodedText}`;
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <section
      id="reservas"
      className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-10 mb-12"
    >
      <div className="relative overflow-hidden rounded-3xl bg-white border border-[#D5D7DC] p-5 sm:p-8 shadow-sm">
        <div
          className="pointer-events-none absolute -right-20 -top-20 w-64 h-64 rounded-full bg-[#C8B9A6]/15 blur-3xl"
          aria-hidden="true"
        />

        <div className="mb-6">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-[#1E2124] text-[#C8B9A6] border border-[#4A525D] mb-2">
            <Sparkles className="w-3 h-3 text-[#C8B9A6]" />
            Atención Personalizada
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#1E2124] tracking-wide">
            Reserva tu Mesa por WhatsApp
          </h2>
          <p className="text-xs sm:text-sm text-[#4A525D] mt-1">
            Completa tus datos y envíanos tu solicitud de reserva directamente a nuestro WhatsApp.
          </p>
        </div>

        <form onSubmit={handleReservationSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label
                htmlFor="res-name"
                className="flex items-center gap-1.5 text-xs font-semibold text-[#1E2124] mb-1.5"
              >
                <User className="w-3.5 h-3.5 text-[#4A525D]" />
                <span>Nombre y Apellido *</span>
              </label>
              <input
                id="res-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ej. Carlos Gualapuro"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FA] border border-[#D5D7DC] focus:border-[#1E2124] text-xs sm:text-sm text-[#1E2124] placeholder-[#A0A5AF] focus:outline-none focus:ring-2 focus:ring-[#1E2124]/15 transition-all"
              />
            </div>

            <div>
              <label
                htmlFor="res-guests"
                className="flex items-center gap-1.5 text-xs font-semibold text-[#1E2124] mb-1.5"
              >
                <Users className="w-3.5 h-3.5 text-[#4A525D]" />
                <span>Número de personas *</span>
              </label>
              <input
                id="res-guests"
                type="number"
                min="1"
                max="100"
                value={guests}
                onChange={(e) => setGuests(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FA] border border-[#D5D7DC] focus:border-[#1E2124] text-xs sm:text-sm text-[#1E2124] focus:outline-none focus:ring-2 focus:ring-[#1E2124]/15 transition-all"
              />
            </div>

            <div>
              <label
                htmlFor="res-date"
                className="flex items-center gap-1.5 text-xs font-semibold text-[#1E2124] mb-1.5"
              >
                <Calendar className="w-3.5 h-3.5 text-[#4A525D]" />
                <span>Fecha de reserva *</span>
              </label>
              <input
                id="res-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FA] border border-[#D5D7DC] focus:border-[#1E2124] text-xs sm:text-sm text-[#1E2124] focus:outline-none focus:ring-2 focus:ring-[#1E2124]/15 transition-all"
              />
            </div>

            <div>
              <label
                htmlFor="res-time"
                className="flex items-center gap-1.5 text-xs font-semibold text-[#1E2124] mb-1.5"
              >
                <Clock className="w-3.5 h-3.5 text-[#4A525D]" />
                <span>Hora de reserva *</span>
              </label>
              <input
                id="res-time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FA] border border-[#D5D7DC] focus:border-[#1E2124] text-xs sm:text-sm text-[#1E2124] focus:outline-none focus:ring-2 focus:ring-[#1E2124]/15 transition-all"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="res-notes"
              className="flex items-center gap-1.5 text-xs font-semibold text-[#1E2124] mb-1.5"
            >
              <MessageSquare className="w-3.5 h-3.5 text-[#4A525D]" />
              <span>Notas o peticiones del cliente (Opcional)</span>
            </label>
            <textarea
              id="res-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ej. Celebración de cumpleaños, mesa junto a la ventana..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FA] border border-[#D5D7DC] focus:border-[#1E2124] text-xs sm:text-sm text-[#1E2124] placeholder-[#A0A5AF] focus:outline-none focus:ring-2 focus:ring-[#1E2124]/15 transition-all resize-none"
            />
          </div>

          {errorMsg && (
            <p className="text-xs font-medium text-[#1E2124] bg-[#C8B9A6]/25 border border-[#C8B9A6] rounded-xl px-3.5 py-2">
              {errorMsg}
            </p>
          )}

          <div className="pt-1 flex justify-end">
            <button
              type="submit"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-xs sm:text-sm bg-[#1E2124] hover:bg-[#4A525D] text-[#F7F8FA] shadow-md active:scale-95 transition-all cursor-pointer"
            >
              <Send className="w-4 h-4 stroke-[2.2] text-[#C8B9A6]" />
              <span>Enviar Reserva por WhatsApp</span>
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
