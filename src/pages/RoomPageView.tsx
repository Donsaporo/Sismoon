import { hotelInfo, photosById, roomPages, type RoomPage } from '../data/catalog';
import { Breadcrumbs, PageIntro } from '../components/Shared';
import { BookingModule } from '../components/BookingModule';
import { useNavigate } from '../router';
import { CalendarDays } from 'lucide-react';
import { SmartImage } from '../components/SmartImage';

export default function RoomPageView({ room }: { room: RoomPage }) {
  const navigate = useNavigate();
  const related = room.folderRelated.map((id) => photosById[id]);
  const fallback = room.fallback.map((id) => photosById[id]);
  const interiors = ['sm-026', 'sm-027', 'sm-028'].map((id) => photosById[id]).filter(Boolean);
  const display = [...related, ...fallback, ...interiors].filter((photo, index, all) => all.findIndex((item) => item.id === photo.id) === index);

  const scrollToBooking = () => {
    document.getElementById('booking-module')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="page">
      <Breadcrumbs items={[{ label: 'Inicio', to: '/' }, { label: 'Habitaciones', to: '/habitaciones' }, { label: room.label }]} />
      <PageIntro overline="HABITACIÓN" title={room.label} copy="Revisa disponibilidad y tarifa para tus fechas. Elige tu plan y continúa con la reserva desde esta página." />

      <div className="villa-layout">
        <div className="villa-main">
          <section className="gallery-section">
            <h2>Habitaciones y espacios</h2>
            <p className="small-copy">La galería combina exteriores con interiores representativos de las habitaciones; confirma disponibilidad para esta unidad con el selector de fechas.</p>
            <div className="room-photo-grid">
              {display.map((photo, index) => (
                <button key={photo.id} className="room-photo-item" aria-label={`Ver galería: ${photo.alt}`} onClick={() => navigate('/galeria')}>
                  <SmartImage
                    src={photo.url}
                    alt={photo.alt}
                    className="room-photo-image"
                    loading={index < 2 ? 'eager' : 'lazy'}
                    sizes="(max-width: 768px) 100vw, (max-width: 1100px) 50vw, 640px"
                  />
                </button>
              ))}
            </div>
          </section>

          <section className="conditions-box">
            <h3>Planes del hotel</h3>
            <p>Esta habitación está disponible con y sin desayuno americano. Consulta la disponibilidad y el total para tus fechas usando el módulo de reserva.</p>
          </section>

          <section className="conditions-box">
            <h3>Condiciones</h3>
            <p>Consulta la tarifa para tus fechas. Atención {hotelInfo.hours.toLowerCase()}.</p>
          </section>
        </div>

        <aside className="villa-aside">
          <div id="booking-module">
            <BookingModule
              accommodationId={room.slug}
              capacity={2}
              maxCapacity={4}
            />
          </div>
          <div className="aside-box">
            <h3>Otras habitaciones</h3>
            <div className="aside-links">
              {roomPages.filter((entry) => entry.slug !== room.slug).map((entry) => (
                <button key={entry.slug} onClick={() => navigate(`/habitaciones/${entry.slug}`)}>{entry.label}</button>
              ))}
            </div>
          </div>
        </aside>
      </div>

      <div className="mobile-sticky-bar">
        <span className="mobile-sticky-label">{room.label}</span>
        <button className="dark-button" onClick={scrollToBooking}>
          <CalendarDays size={16} /> Reservar
        </button>
      </div>
    </div>
  );
}
