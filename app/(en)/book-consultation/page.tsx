import { PageHero, Paper } from '@/components/Blocks';
import ConsultationForm from '@/components/ConsultationForm';
import { seo } from '@/lib/seo';

export const generateMetadata = () => seo('Book a private consultation', 'Tell ELLOR what you would like to talk about: an acquisition, a sale, a portfolio, leasing or a renovation. We will arrange the right conversation.', '/book-consultation');

export default function BookConsultation() {
  return (
    <Paper>
      <PageHero title="Start with the right conversation." intro="Three short steps. Tell us the subject, how you would like to talk and where to reach you." trail={[['Book a consultation', '/book-consultation']]} />
      <ConsultationForm />
    </Paper>
  );
}
