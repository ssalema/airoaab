import { CardGrid } from './CardGrid.jsx';
import { PageSection } from './PageSection.jsx';

const STRENGTHS = [
  { icon: 'fa-tools', title: 'Expertise', text: 'Years of industry experience delivering top-notch solutions.' },
  { icon: 'fa-shield-alt', title: 'Reliability', text: 'Trusted and certified technicians for dependable service.' },
  { icon: 'fa-handshake', title: 'Customer Focus', text: 'Dedicated to your satisfaction and comfort.' },
  { icon: 'fa-lightbulb', title: 'Innovation', text: 'Utilising cutting-edge technology and smart solutions.' },
];

/** Reasons to choose Airoaab (Home and About pages). */
export const Strengths = ({ id, title }) => (
  <PageSection id={id} title={title} tinted>
    <CardGrid items={STRENGTHS} accent />
  </PageSection>
);
