import { ServicesWhatSection } from '../components/ServiceStage.jsx';
import { Accordion } from '../components/Accordion.jsx';
import { useContent } from '../context/ContentContext.jsx';

export function ServicesPage() {
  const { content } = useContent();
  const { services } = content;

  return (
    <>
      <section className="wrap block">
        <div className="reveal-text">
          <h1 className="display">{services.heading}<span className="dot">.</span></h1>
        </div>
        <p className="standfirst reveal-text">{services.standfirst}</p>
      </section>

      <ServicesWhatSection />

      <section className="wrap split block">
        <h2 className="reveal-text">{services.howHeading}</h2>
        <Accordion items={services.howItems} />
      </section>
    </>
  );
}
