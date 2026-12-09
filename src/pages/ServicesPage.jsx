import { ServicesWhatSection } from '../components/ServiceStage.jsx';
import { Accordion } from '../components/Accordion.jsx';
import { HOW_WE_WORK } from '../data/portfolioData.js';

export function ServicesPage() {
  return (
    <>
      <section className="wrap block">
        <div className="reveal-text">
          <h1 className="display">Services<span className="dot">.</span></h1>
        </div>
        <p className="standfirst reveal-text">
          I can join at the wireframe stage, build from an existing Figma file or redesign a product that’s already in use.
        </p>
      </section>

      <ServicesWhatSection />

      <section className="wrap split block">
        <h2 className="reveal-text">How we’ll work</h2>
        <Accordion items={HOW_WE_WORK} />
      </section>
    </>
  );
}
