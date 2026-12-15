import FiscalYearNotice,{FISCAL_TABS} from './FiscalYearNotice';
import LaborHub from './LaborHub';
import WorkweekTransition, { WORKWEEK_TABS } from './WorkweekTransition';
import HoursToolContent from './HoursToolContent';
import { HOURS_CONTENT } from '../utils/hoursContent';
import AboutUsPage from './AboutUsPage';
import ContactPage from './ContactPage';
import TermsPage from './TermsPage';
import PrivacyPage from './PrivacyPage';
import BlogSection from './BlogSection';
import SEOContent from './SEOContent';
import FAQSection from './FAQSection';
import CalculationReference from './CalculationReference';
import { TOOL_ANSWERS } from '../utils/editorial';

export default function StaticPageContent({ tab, articleId }: { tab: string; articleId?: string }) {
  if (tab === 'laborhub') return <LaborHub />;
  if (tab === 'about') return <AboutUsPage onSelectCalculator={() => {}} />;
  if (tab === 'contact') return <ContactPage />;
  if (tab === 'terms') return <TermsPage />;
  if (tab === 'privacy') return <PrivacyPage />;
  if (tab === 'blog') return <><BlogSection initialArticleId={articleId} onSelectCalculator={() => {}} /><WorkweekTransition/></>;
  if (tab === 'not-found') return <p>A página não existe. <a href="/">Voltar ao início</a></p>;
  if (HOURS_CONTENT[tab]) return <>{FISCAL_TABS.includes(tab)&&<FiscalYearNotice/>}{WORKWEEK_TABS.includes(tab) && <WorkweekTransition />}<HoursToolContent tab={tab} /></>;
  return <>{FISCAL_TABS.includes(tab)&&<FiscalYearNotice/>}{WORKWEEK_TABS.includes(tab) && <WorkweekTransition />}<CalculationReference activeTab={tab} /><SEOContent activeTab={tab} />{TOOL_ANSWERS[tab] && <FAQSection activeTab={tab} />}</>;
}
