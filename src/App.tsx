import FiscalYearNotice,{FISCAL_TABS} from './components/FiscalYearNotice';
import { ARTICLE_META } from './utils/articles';
import CalculationReference from './components/CalculationReference';
import HoursToolContent from './components/HoursToolContent';
import { HOURS_CONTENT } from './utils/hoursContent';
import { TOOL_ANSWERS } from './utils/editorial';
import { TOOL_GROUPS } from './utils/toolNavigation';
import BrowserNotice from './components/BrowserNotice';
import CalculatorErrorBoundary from './components/CalculatorErrorBoundary';
import React, { useState, useEffect, Suspense } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import SEOHead from './components/SEOHead';
import PWAInstallPrompt from './components/PWAInstallPrompt';

const HourCounterCalculator = React.lazy(() => import('./components/HourCounterCalculator'));
const DecimalHoursCalculator = React.lazy(() => import('./components/DecimalHoursCalculator'));
const BusinessDaysCalculator = React.lazy(() => import('./components/BusinessDaysCalculator'));
const ServiceTimeCalculator = React.lazy(() => import('./components/ServiceTimeCalculator'));
const HoursMinutesCalculator = React.lazy(() => import('./components/HoursMinutesCalculator'));
const DailyCalculator = React.lazy(() => import('./components/DailyCalculator'));
const TimesheetCalculator = React.lazy(() => import('./components/TimesheetCalculator'));
const MonthlyCalculator = React.lazy(() => import('./components/MonthlyCalculator'));
const BancoDeHorasCalculator = React.lazy(() => import('./components/BancoDeHorasCalculator'));
const TimeSumCalculator = React.lazy(() => import('./components/TimeSumCalculator'));
const HourlyRateCalculator = React.lazy(() => import('./components/HourlyRateCalculator'));
const OvertimeCalculator = React.lazy(() => import('./components/OvertimeCalculator'));
const NightHoursCalculator = React.lazy(() => import('./components/NightHoursCalculator'));
const HoleriteCalculator = React.lazy(() => import('./components/HoleriteCalculator'));
const RescisaoCalculator = React.lazy(() => import('./components/RescisaoCalculator'));
const Escala12x36Calculator = React.lazy(() => import('./components/Escala12x36Calculator'));
const FaltasAtrasosCalculator = React.lazy(() => import('./components/FaltasAtrasosCalculator'));
const FeriasCalculator = React.lazy(() => import('./components/FeriasCalculator'));
const DecimoTerceiroCalculator = React.lazy(() => import('./components/DecimoTerceiroCalculator'));
const SeguroDesempregoCalculator = React.lazy(() => import('./components/SeguroDesempregoCalculator'));
const InsalubridadePericulosidadeCalculator = React.lazy(() => import('./components/InsalubridadePericulosidadeCalculator'));
const CltVsPjCalculator = React.lazy(() => import('./components/CltVsPjCalculator'));
const FGTSCalculator = React.lazy(() => import('./components/FGTSCalculator'));
const FolhaDePontoCalculator = React.lazy(() => import('./components/FolhaDePontoCalculator'));
const FiscalTools = React.lazy(() => import('./components/FiscalTools'));
const ProjectTimesheet = React.lazy(() => import('./components/ProjectTimesheet'));
const ShiftCalendar = React.lazy(() => import('./components/ShiftCalendar'));
const LaborHub = React.lazy(() => import('./components/LaborHub'));
const ExcelDownloadSection = React.lazy(() => import('./components/ExcelDownloadSection'));
const BlogSection = React.lazy(() => import('./components/BlogSection'));

const FAQSection = React.lazy(() => import('./components/FAQSection'));
const SEOContent = React.lazy(() => import('./components/SEOContent'));
import Breadcrumb from './components/Breadcrumb';
const CalculationHistoryModal = React.lazy(() => import('./components/CalculationHistoryModal'));

const AboutUsPage = React.lazy(() => import('./components/AboutUsPage'));
const ContactPage = React.lazy(() => import('./components/ContactPage'));
const TermsPage = React.lazy(() => import('./components/TermsPage'));
const PrivacyPage = React.lazy(() => import('./components/PrivacyPage'));
const NotFound = React.lazy(() => import('./components/NotFound'));

import CookieBanner from './components/CookieBanner';
const QuickConverterModal = React.lazy(() => import('./components/QuickConverterModal'));
const HolidayCalendarModal = React.lazy(() => import('./components/HolidayCalendarModal').then(module => ({ default: module.HolidayCalendarModal })));
const LegalFAQModal = React.lazy(() => import('./components/LegalFAQModal').then(module => ({ default: module.LegalFAQModal })));
import { FileSpreadsheet, Clock, Sparkles, CheckCircle, Calculator, ArrowRightLeft, Calendar, BookOpen, Scale, WifiOff, Moon, Sun, ShieldAlert, Biohazard, Gift, Palmtree } from 'lucide-react';
import { getTabFromLocation, getHrefForTab, TAB_ROUTES } from './utils/routes';
import { useOfflineStatus } from './hooks/useOfflineStatus';
import { useDarkMode } from './hooks/useDarkMode';

const initialTab = getTabFromLocation();
const initialCalculator = typeof document === 'undefined' ? null : document.getElementById('prerender-calculator');
const initialCalculatorHTML = initialCalculator?.dataset.tab===initialTab ? initialCalculator.innerHTML : '';

import WorkweekTransition, { WORKWEEK_TABS } from './components/WorkweekTransition';

export const PAGE_SUBTITLES: Record<string, string> = {
  daily: 'Use a calculadora de horas para calcular horas trabalhadas, intervalo, saldo da jornada e hora extra.',
  counter: "Calcule o tempo entre dois horários, inclusive ao cruzar a meia-noite. Veja HH:MM e decimal.",
  decimal: "Converta horas decimais nos dois sentidos: HH:MM para decimal e decimal para horas.",
  business: "Use o contador de dias uteis entre duas datas, com opções de finais de semana e feriados.",
  service: "Calcule o intervalo entre datas em anos, meses e dias, com o total de dias corridos.",
  minutes: "Some e subtraia durações com segundos opcionais. Veja total de minutos e horas decimais.",
  timesheet: 'Calcule o cartão de ponto da semana completa. Apuração automática de horas normais, banco de horas e saldo de horas extras.',
  monthly: 'Calcule o total de horas trabalhadas no mês inteiro com divisor contratual informado, saldo de horas e total a receber.',
  banco: 'Descubra se você tem horas a compensar ou a receber como hora extra conforme a convenção CLT.',
  sum: 'Ferramenta rápida para somar e subtrair horas e minutos. Ideal para conferir cartões de ponto, atestados e relatórios de ponto.',
  holerite: 'Simule o seu holerite completo com cálculo de salário líquido, descontos de INSS, IRRF, vale transporte e adicionais.',
  rescisao: 'Use a calculadora para calcular rescisão trabalhista e conferir saldo de salário, aviso prévio, 13º e férias. Veja as verbas, FGTS separado e estimativa líquida opcional.',
  fgts: 'Calcule depósitos do FGTS por salário e mês, inclua 13º e estime a multa sobre a base rescisória oficial. Simulação gratuita no navegador.',
  rate: 'Descubra exatamente quanto vale a sua hora de trabalho com base no salário bruto e divisor oficial CLT.',
  overtime: 'Calcule o valor exato das suas horas extras com adicional de 50% em dias úteis e 100% aos domingos e feriados.',
  night: 'Calcule o valor do adicional noturno de 20% e a redução da hora ficta (52min30s) para jornadas noturnas na CLT.',
  escala12x36: 'Plantões de 12 horas com cálculo de hora noturna, feriados trabalhados em dobro e estimativa de remuneração.',
  faltas: 'Calcule os descontos de atrasos por minuto, faltas injustificadas e reflexo na perda do DSR (Lei 605/49).',
  ferias: 'Confira o cálculo de férias integrais ou férias proporcionais, com 1/3 constitucional, médias, faltas injustificadas e abono pecuniário. Estimativa bruta e líquida opcional, sem salvar seus dados.',
  decimo: 'Simule a 1ª e 2ª parcelas do 13º salário com cálculo de meses trabalhados e deduções progressivas de 2026.',
  seguro: 'Calcule a quantidade de parcelas (3 a 5) e o valor de cada parcela do seguro-desemprego segundo a tabela oficial do MTE.',
  insalubridade: 'Calcule adicionais de insalubridade (10%, 20%, 40%) e periculosidade (30%) com reflexos em 13º, férias e FGTS.',
  cltpj: 'Compare seu salário líquido CLT com propostas PJ. Descubra quanto cobrar para manter seu padrão financeiro.',
  excel: 'Modelos de planilhas prontas para controle de ponto diário, semanal e mensal em Excel com fórmulas automáticas.',
  folha: 'Monte sua folha de ponto mensal com quatro marcações, metas diárias, saldo de horas, exportação Excel e CSV e impressão. Sem cadastro.',
  inss: "Calcule o INSS mensal de 2026 com alíquotas progressivas, teto e memória por faixa.",
  irrf: "Simule o IRRF mensal de 2026 com dependentes, INSS, deduções e redução do imposto.",
  vale: "Calcule custo mensal de transporte, desconto do trabalhador e participação do empregador.",
  liquido: "Calcule rapidamente o salário líquido mensal de 2026 após INSS, IRRF e outros descontos informados.",
  projetos: 'Registre horas por projeto, cliente e tarefa, calcule valores faturáveis, filtre por período e exporte relatórios CSV. Sem cadastro.',
  escalas: 'Gere um calendário mensal de trabalho e folgas com ciclos 5x2, 6x1, 12x36 ou personalizados. Exporte CSV ou calendário ICS.',
  laborhub: "Escolha calculadoras de rescisão, férias, FGTS, seguro-desemprego, salário líquido, INSS e folha de ponto.",
  blog: 'Aprenda tudo sobre regras de ponto, tolerância de 10 minutos, intervalo intrajornada, adicional noturno e divisor 220 da CLT.',
  about: 'Conheça nossa missão, transparência, precisão dos cálculos e compromisso com os direitos trabalhistas no Brasil.',
  contact: 'Entre em contato com nossa equipe para dúvidas sobre cálculos, report de divergências ou parcerias comerciais.',
  terms: 'Aviso legal e termos de utilização das ferramentas de cálculo de horas trabalhadas do portal.',
  privacy: 'Entenda como garantimos a total privacidade dos seus dados. Processamento 100% no seu navegador.'
};

export const PAGE_H1_TITLES: Record<string, string> = {
  daily: 'Calculadora de Horas Trabalhadas',
  counter: "Contador de Horas",
  decimal: "Horas Decimais: Converter Horas em Decimal",
  business: "Calculadora de Dias Úteis",
  service: "Calculadora de Tempo de Serviço",
  minutes: "Calculadora de Horas e Minutos",
  timesheet: 'Calculadora de Horas Trabalhadas Semanal',
  monthly: 'Calculadora de Horas Trabalhadas Mensal',
  banco: 'Calculadora de Banco de Horas (Saldo Positivo e Negativo)',
  sum: 'Somador e Subtraidor de Horas Online',
  holerite: 'Simulador de Holerite Completo (CLT)',
  rescisao: 'Calculadora de Rescisão Trabalhista',
  fgts: 'Calculadora de FGTS',
  rate: 'Calculadora de Valor da Hora de Trabalho',
  overtime: 'Calculadora de Horas Extras e DSR (50% e 100%)',
  night: 'Calculadora de Adicional Noturno e Hora Ficta',
  escala12x36: 'Calculadora de Escala 12x36 (Plantões e Noturno)',
  faltas: 'Calculadora de Faltas, Atrasos e Perda do DSR',
  ferias: 'Calculadora de Férias',
  decimo: 'Calculadora de 13º Salário (1ª e 2ª Parcelas)',
  seguro: 'Calculadora de Seguro-Desemprego 2026',
  insalubridade: 'Calculadora de Insalubridade e Periculosidade',
  cltpj: 'Calculadora CLT x PJ (Comparador de Salário Líquido)',
  excel: 'Planilhas de Controle de Ponto em Excel',
  folha: 'Folha de Ponto Online',
  inss: "Calculadora de INSS",
  irrf: "Calculadora de IRRF",
  vale: "Calculadora de Vale-Transporte",
  liquido: "Calculadora de Salário Líquido",
  projetos: 'Timesheet de Projetos',
  escalas: 'Simulador de Escala de Trabalho',
  laborhub: "Calculadoras Trabalhistas",
  blog: 'Guia Completo da CLT e Horas Trabalhadas',
  about: 'Sobre Nós - Transparência e Precisão no Cálculo CLT',
  contact: 'Fale Conosco - Atendimento e Suporte',
  terms: 'Termos de Uso e Condições de Serviço',
  privacy: 'Política de Privacidade e Conformidade LGPD',
};

export const PAGE_FRAME_CLASS="min-h-screen flex flex-col bg-neutral-100/60 dark:bg-neutral-950 font-sans text-neutral-900 dark:text-neutral-100";
export const PAGE_MAIN_CLASS="page-shell flex-1 w-full pb-10";
export const TOOL_GRID_CLASS="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7";
export const toolColumnClass=(tab:string)=>(tab==='laborhub'?"lg:col-span-12":"lg:col-span-9")+" min-w-0 space-y-5";
export function PageHeading({activeTab,pathname,onSelectTab}:{activeTab:string;pathname:string;onSelectTab:(tab:string)=>void}){
 const isStandalonePage=['about','contact','terms','privacy'].includes(activeTab);
 return (<section className="page-heading"><div className="page-shell">
          <Breadcrumb activeTab={activeTab} onSelectTab={onSelectTab} />
          <h1 className="page-title">{ARTICLE_META.find(row => pathname.replace(/\/$/, '') === `/guia-clt/${row.slug}`)?.title || PAGE_H1_TITLES[activeTab] || 'Calculadora de Horas Trabalhadas'}</h1>
          <p className="page-description">{ARTICLE_META.find(row => pathname.replace(/\/$/, '') === `/guia-clt/${row.slug}`)?.description || PAGE_SUBTITLES[activeTab] || 'Ferramentas gratuitas para horas, salário e direitos trabalhistas.'}</p>
          {!isStandalonePage&&activeTab!=='blog'&&activeTab!=='not-found'&&<div className="page-trust"><span><CheckCircle size={14}/> Grátis · Sem cadastro</span><span>Calculado no navegador</span></div>}
        </div></section>);
}
export function RelatedToolsPanel({activeTab,onQuick,onCalendar,onLegal}:{activeTab:string;onQuick?:()=>void;onCalendar?:()=>void;onLegal?:()=>void}){
 return (activeTab!=='laborhub'&&<aside className="lg:col-span-3 min-w-0 space-y-4 no-print"><section className="side-panel"><h2>Ferramentas relacionadas</h2><div className="side-links">{(TOOL_ANSWERS[activeTab]?.related ?? ['daily','folha','liquido','rescisao']).filter(id=>id!==activeTab).map(id=><a key={id} href={getHrefForTab(id)}>{TOOL_GROUPS.flatMap(g=>g.items).find(([tab])=>tab===id)?.[1]??PAGE_H1_TITLES[id]??id}<span aria-hidden="true">›</span></a>)}</div><a className="side-all" href="/calculadoras-trabalhistas">Todas as calculadoras →</a></section><section className="side-panel"><h2>Recursos úteis</h2><div className="side-links"><a href="/planilha-excel-ponto">Planilhas Excel <FileSpreadsheet size={16}/></a><button onClick={()=>onQuick?.()}>Conversor rápido <ArrowRightLeft size={16}/></button><button onClick={()=>onCalendar?.()}>Calendário de 2026 <Calendar size={16}/></button><button onClick={()=>onLegal?.()}>Regras da jornada <BookOpen size={16}/></button></div></section><section className="side-panel side-privacy"><h2>Simule com confiança</h2><p>Os cálculos são feitos no navegador. Confira as premissas e fontes oficiais de cada ferramenta.</p><a href="/sobre#metodologia-editorial">Metodologia e fontes →</a></section></aside>);
}

export default function App() {
  const [activeTab, setActiveTabState] = useState(() => getTabFromLocation());
  const [pathname, setPathname] = useState(() => window.location.pathname);
  const isOffline = useOfflineStatus();
  const { isDark, toggle: toggleDark } = useDarkMode();

  const [auxOpen, setAuxOpen] = useState(() => window.matchMedia('(min-width: 640px)').matches);
  useEffect(() => {
    const media = window.matchMedia('(min-width: 640px)');
    const sync = () => setAuxOpen(media.matches);
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  const [isQuickConverterOpen, setIsQuickConverterOpen] = useState(false);
  const [isHolidayCalendarOpen, setIsHolidayCalendarOpen] = useState(false);
  const [isLegalFAQOpen, setIsLegalFAQOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [loadedModals, setLoadedModals] = useState({ quick: false, calendar: false, legal: false, history: false });
  useEffect(() => {
    if (isQuickConverterOpen || isHolidayCalendarOpen || isLegalFAQOpen || isHistoryOpen) {
      setLoadedModals(previous => ({ quick: previous.quick || isQuickConverterOpen, calendar: previous.calendar || isHolidayCalendarOpen, legal: previous.legal || isLegalFAQOpen, history: previous.history || isHistoryOpen }));
    }
  }, [isQuickConverterOpen, isHolidayCalendarOpen, isLegalFAQOpen, isHistoryOpen]);

  // Sync state with browser URL
  const setActiveTab = (tab: string) => {
    setActiveTabState(tab);
    const path = getHrefForTab(tab);
    if (window.location.pathname !== path) {
      window.history.pushState({ tab }, '', path);
    }
    setPathname(window.location.pathname);
  };

  useEffect(() => {
    const handlePopState = () => {
      setPathname(window.location.pathname);
      setActiveTabState(getTabFromLocation());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const isStandalonePage = ['about', 'contact', 'terms', 'privacy'].includes(activeTab);

  return (
    <div className={PAGE_FRAME_CLASS}>
      {/* SEO Head Dynamic Metadata */}
      <SEOHead activeTab={activeTab} pathname={pathname} />
      <BrowserNotice />

      {/* Offline Alert Banner */}
      {isOffline && (
        <div className="bg-amber-500 text-neutral-950 px-4 py-2 text-xs font-bold flex items-center justify-center gap-2 shadow-sm animate-in fade-in duration-300">
          <WifiOff className="w-4 h-4" />
          <span>Modo offline: ferramentas já armazenadas podem funcionar sem conexão.</span>
        </div>
      )}

      {/* Header */}
      <Header 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        isDark={isDark} 
        toggleDark={toggleDark} 
        onOpenHistory={() => setIsHistoryOpen(true)}
      />

      <PageHeading activeTab={activeTab} pathname={pathname} onSelectTab={setActiveTab} />
      <main className={PAGE_MAIN_CLASS}>
        {isStandalonePage ? (
          <Suspense fallback={<div className="p-8 text-center text-xs text-neutral-500">Carregando conteúdo...</div>}>
            {activeTab === 'about' && <AboutUsPage onSelectCalculator={setActiveTab} />}
            {activeTab === 'contact' && <ContactPage onSelectCalculator={setActiveTab} />}
            {activeTab === 'terms' && <TermsPage />}
            {activeTab === 'privacy' && <PrivacyPage />}
          </Suspense>
        ) : (
          <div className={TOOL_GRID_CLASS}>
            {/* Main Column (8 cols) */}
            <div className={toolColumnClass(activeTab)}>
              
              {FISCAL_TABS.includes(activeTab) && <FiscalYearNotice tab={activeTab}/>}
              {/* Main Calculator Container Card */}
              {activeTab === 'not-found' ? (
                <Suspense fallback={<div className="p-8 text-center text-xs text-neutral-500">Carregando...</div>}>
                  <NotFound onNavigateHome={() => setActiveTab('daily')} />
                </Suspense>
              ) : (
                <div id="main-calculator" className="calculator-surface">
                  <CalculatorErrorBoundary key={activeTab}><Suspense fallback={activeTab === initialTab && initialCalculatorHTML ? <div inert aria-busy="true" dangerouslySetInnerHTML={{ __html: initialCalculatorHTML }} /> : <div className="p-12 text-center text-xs text-neutral-400">Carregando calculadora...</div>}>
                    {activeTab === 'counter' && <HourCounterCalculator />}
                    {activeTab === 'decimal' && <DecimalHoursCalculator />}
                    {activeTab === 'business' && <BusinessDaysCalculator />}
                    {activeTab === 'service' && <ServiceTimeCalculator />}
                    {activeTab === 'minutes' && <HoursMinutesCalculator />}
                    {activeTab === 'daily' && <DailyCalculator onSelectTab={setActiveTab} />}
                    {activeTab === 'timesheet' && <TimesheetCalculator onSelectTab={setActiveTab} />}
                    {activeTab === 'monthly' && <MonthlyCalculator onSelectTab={setActiveTab} />}
                    {activeTab === 'banco' && <BancoDeHorasCalculator onSelectTab={setActiveTab} />}
                    {activeTab === 'sum' && <TimeSumCalculator onSelectTab={setActiveTab} />}
                    {activeTab === 'holerite' && <HoleriteCalculator onSelectTab={setActiveTab} />}
                    {activeTab === 'rescisao' && <RescisaoCalculator onSelectTab={setActiveTab} />}
                    {activeTab === 'fgts' && <FGTSCalculator />}
                    {activeTab === 'rate' && <HourlyRateCalculator onSelectTab={setActiveTab} />}
                    {activeTab === 'overtime' && <OvertimeCalculator onSelectTab={setActiveTab} />}
                    {activeTab === 'night' && <NightHoursCalculator onSelectTab={setActiveTab} />}
                    {activeTab === 'escala12x36' && <Escala12x36Calculator onSelectTab={setActiveTab} />}
                    {activeTab === 'faltas' && <FaltasAtrasosCalculator onSelectTab={setActiveTab} />}
                    {activeTab === 'ferias' && <FeriasCalculator onSelectTab={setActiveTab} />}
                    {activeTab === 'decimo' && <DecimoTerceiroCalculator onSelectTab={setActiveTab} />}
                    {activeTab === 'seguro' && <SeguroDesempregoCalculator onSelectTab={setActiveTab} />}
                    {activeTab === 'insalubridade' && <InsalubridadePericulosidadeCalculator onSelectTab={setActiveTab} />}
                    {activeTab === 'cltpj' && <CltVsPjCalculator onSelectTab={setActiveTab} />}
                    {activeTab === 'excel' && <ExcelDownloadSection />}
                    {activeTab === 'folha' && <FolhaDePontoCalculator />}
                    {['inss','irrf','vale','liquido'].includes(activeTab) && <FiscalTools key={activeTab} mode={activeTab as 'inss'|'irrf'|'vale'|'liquido'} />}
                    {activeTab === 'projetos' && <ProjectTimesheet />}
                    {activeTab === 'escalas' && <ShiftCalendar />}
                    {activeTab === 'laborhub' && <LaborHub />}
                    {activeTab === 'blog' && <BlogSection onSelectCalculator={setActiveTab} />}
                  </Suspense></CalculatorErrorBoundary>
                </div>
              )}

              
              {WORKWEEK_TABS.includes(activeTab) && <WorkweekTransition />}
               {HOURS_CONTENT[activeTab] ? <HoursToolContent tab={activeTab} /> : <CalculationReference activeTab={activeTab} />}
              {/* SEO Structured Content */}
              <div className="no-print"><CalculatorErrorBoundary key={`guide-${activeTab}`} message="Não foi possível carregar o guia. Tente novamente."><Suspense fallback={null}>{!HOURS_CONTENT[activeTab] && <SEOContent activeTab={activeTab} onSelectTab={setActiveTab} />}</Suspense></CalculatorErrorBoundary></div>

              {/* FAQ Section */}
              <div className="no-print"><CalculatorErrorBoundary key={`faq-${activeTab}`} message="Não foi possível carregar as perguntas frequentes. Tente novamente."><Suspense fallback={null}>{!HOURS_CONTENT[activeTab] && TOOL_ANSWERS[activeTab] && <FAQSection activeTab={activeTab} onSelectTab={setActiveTab} />}</Suspense></CalculatorErrorBoundary></div>
            </div>

            <RelatedToolsPanel activeTab={activeTab} onQuick={()=>setIsQuickConverterOpen(true)} onCalendar={()=>setIsHolidayCalendarOpen(true)} onLegal={()=>setIsLegalFAQOpen(true)} />
          </div>
        )}
      </main>

      {/* Footer */}
      <Footer setActiveTab={setActiveTab} />
      <button className="text-xs underline py-3 bg-neutral-100 dark:bg-neutral-900 no-print" onClick={() => window.dispatchEvent(new Event('cookie-preferences'))}>Gerenciar preferências de cookies</button>

      {/* Quick Converter Modal */}
      {(isQuickConverterOpen || loadedModals.quick) && <Suspense fallback={null}><QuickConverterModal
        isOpen={isQuickConverterOpen}
        onClose={() => setIsQuickConverterOpen(false)}
      /></Suspense>}

      {/* Holiday & Working Days Calendar Modal */}
      {(isHolidayCalendarOpen || loadedModals.calendar) && <Suspense fallback={null}><HolidayCalendarModal
        isOpen={isHolidayCalendarOpen}
        onClose={() => setIsHolidayCalendarOpen(false)}
      /></Suspense>}

      {/* CLT Legal FAQ Modal */}
      {(isLegalFAQOpen || loadedModals.legal) && <Suspense fallback={null}><LegalFAQModal
        isOpen={isLegalFAQOpen}
        onClose={() => setIsLegalFAQOpen(false)}
      /></Suspense>}

      {/* Calculation History Modal */}
      {(isHistoryOpen || loadedModals.history) && <Suspense fallback={null}><CalculationHistoryModal
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        onSelectTab={setActiveTab}
      /></Suspense>}

      {/* PWA Floating Install Prompt */}
      <PWAInstallPrompt />

      {/* LGPD & AdSense Cookie Consent Banner */}
      <CookieBanner onOpenPrivacy={() => setActiveTab('privacy')} />
    </div>
  );
}
