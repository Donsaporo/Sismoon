import { ArrowRight } from 'lucide-react';
import { Breadcrumbs, PageIntro } from '../components/Shared';
import InstagramReels from '../components/InstagramReels';
import { useNavigate } from '../router';

export default function About() {
  const navigate = useNavigate();

  return (
    <div className="page">
      <Breadcrumbs items={[{ label: 'Inicio', to: '/' }, { label: 'Acerca de' }]} />
      <PageIntro overline="ACERCA DE SISTER MOON" title={<>Una historia de isla, creada por el Capitán Hallax.</>} copy="Sister Moon empezó como un lugar propio y fue creciendo poco a poco hasta convertirse en hotel, villas y cabañas." />

      <section id="capitan-hallax" className="about-story">
        <div className="about-text">
          <p className="overline">CAPITÁN HALLAX</p>
          <h2>De una casa a Sister Moon</h2>
          <p className="body-copy">La idea comenzó con un lugar para descansar y disfrutar la isla. Hallax fue construyendo y habitando nuevos espacios; poco a poco, aquellas cabañas dieron paso al hotel.</p>
          <blockquote>
            <p>“Una cabañita, dos cabañitas, tres cabañitas.”</p>
            <cite>Capitán Hallax</cite>
          </blockquote>
          <p className="body-copy">Hoy, esa historia sigue en cada rincón y en una invitación sencilla: venir a relajarse.</p>
        </div>
        <figure className="about-captain-photo">
          <img src="/images/capitan-hallax.jpg" alt="Capitán Efraín Hallax a bordo de una lancha." loading="lazy" />
          <figcaption>Capitán Hallax</figcaption>
        </figure>
      </section>

      <section id="capitan-hallax-reels" className="about-reels">
        <InstagramReels />
      </section>

      <section className="about-cta">
        <h2>Encuentra tu lugar en Sister Moon</h2>
        <div className="center-row">
          <button className="dark-button" onClick={() => navigate('/alojamientos')}>Ver alojamientos <ArrowRight size={15} /></button>
          <button className="ghost-button" onClick={() => navigate('/contacto')}>Consultar una estancia <ArrowRight size={15} /></button>
        </div>
      </section>
    </div>
  );
}
