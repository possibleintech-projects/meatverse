import { SiteChrome } from '@/components/layout/SiteChrome';
import { BackLink } from '@/components/shared/BackLink';
import { PageWidth } from '@/components/shared/PageWidth';
import { COPY } from '@/constants/copy';
import { ROUTES } from '@/constants/routes';

export default function NotFound() {
  return (
    <SiteChrome>
      <PageWidth className="py-24">
        <BackLink href={ROUTES.home} label={COPY.backHome} />
        <h1 className="font-display text-5xl font-black uppercase italic leading-display">{COPY.notFoundTitle}</h1>
        <p className="mt-4 text-muted">{COPY.notFoundBody}</p>
      </PageWidth>
    </SiteChrome>
  );
}
