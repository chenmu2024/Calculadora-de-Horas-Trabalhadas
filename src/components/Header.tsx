import { copyText as writeClipboard } from '../utils/browser';
import { Calculator, Moon, Sun, Menu, X, Share2, Check, History } from 'lucide-react';
import { TOOL_GROUPS } from '../utils/toolNavigation';
import { useState } from 'react';
import { getHrefForTab } from '../utils/routes';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isDark?: boolean;
  toggleDark?: () => void;
  onOpenHistory?: () => void;
}

export default function Header({ activeTab, setActiveTab, isDark, toggleDark, onOpenHistory }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  const handleSelect = (id: string) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Calculadora de Horas Trabalhadas CLT 2026',
          text: 'Calcule horas diárias, 12x36, férias, horas extras e holerite grátis!',
          url: url,
        });
      } catch (err) {
        // user cancelled share
      }
    } else {
      if (!await writeClipboard(url)) return;
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2000);
    }
  };

  return (
    <header className="bg-white dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 sticky top-0 z-30 shadow-xs transition-colors">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-2">
        {/* Logo Brand */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleSelect('daily');
          }}
          className="flex items-center gap-2.5 text-left group min-w-0 flex-1 sm:flex-none"
          title="Calculadora de Horas Trabalhadas - Página Inicial"
        >
          <div className="w-9 h-9 shrink-0 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold shadow-sm group-hover:bg-blue-700 transition-colors">
            <Calculator className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <span className="font-extrabold text-neutral-900 dark:text-white text-xs sm:text-base tracking-tight block truncate leading-none">
              Calculadora de Horas
            </span>
            <span className="text-[10px] text-blue-600 dark:text-blue-400 font-semibold tracking-wider uppercase hidden sm:block mt-0.5">
              calculadoradehorastrabalhadas.org
            </span>
          </div>
        </a>

        {/* Action Controls */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {onOpenHistory && (
            <button
              onClick={onOpenHistory}
              title="Histórico de Cálculos"
              className="flex items-center gap-1 text-xs font-semibold text-neutral-700 dark:text-neutral-200 hover:text-blue-600 dark:hover:text-blue-400 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 px-2.5 py-2 rounded-xl transition-colors cursor-pointer no-print"
            >
              <History className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span className="hidden sm:inline">Histórico</span>
            </button>
          )}

          <button
            onClick={toggleDark}
            title={isDark ? "Alternar para Modo Claro" : "Alternar para Modo Escuro"}
            className="flex items-center justify-center w-8 h-8 text-neutral-600 dark:text-neutral-300 hover:text-blue-600 dark:hover:text-blue-400 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 rounded-lg transition-colors cursor-pointer no-print"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            onClick={handleShare}
            title="Compartilhar Link da Calculadora"
            className="flex items-center gap-1 text-xs font-semibold text-neutral-700 dark:text-neutral-200 hover:text-blue-600 dark:hover:text-blue-400 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 px-3 py-2 rounded-xl transition-colors cursor-pointer no-print"
          >
            {copiedShare ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="hidden sm:inline">Copiado!</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5 text-blue-600" />
                <span className="hidden sm:inline">Compartilhar</span>
              </>
            )}
          </button>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-expanded={mobileMenuOpen} aria-controls="tool-menu" className="p-2 text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
            aria-label={mobileMenuOpen ? "Fechar Menu" : "Abrir Menu"}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      <nav aria-label="Navegação principal" className="hidden lg:flex max-w-7xl mx-auto px-4 py-2 items-center gap-5 text-sm">
        {TOOL_GROUPS.map(group=><details key={group.name} className="relative"><summary className="cursor-pointer font-semibold">{group.name}</summary><div className="absolute top-full left-0 mt-2 min-w-64 p-2 grid gap-1 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 rounded-xl shadow-xl">{group.items.map(([id,label])=><a key={id} aria-current={activeTab===id?'page':undefined} href={getHrefForTab(id)} className={'block rounded-lg p-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 '+(activeTab===id?'font-bold text-blue-700 dark:text-blue-300':'')} onClick={e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();e.currentTarget.closest('details')?.removeAttribute('open');handleSelect(id);}}>{label}</a>)}</div></details>)}
        <a href="/calculadoras-trabalhistas" className="font-semibold text-blue-700 dark:text-blue-300">Todas as calculadoras</a><a href="/guia-clt">Guia CLT</a>
      </nav>
      {mobileMenuOpen&&<nav id="tool-menu" aria-label="Menu de ferramentas" className="max-h-[70vh] overflow-y-auto border-t border-neutral-200 dark:border-neutral-700 p-4 space-y-3 bg-white dark:bg-neutral-900"><div className="flex gap-4 flex-wrap"><a href="/calculadoras-trabalhistas" className="font-bold text-blue-700 dark:text-blue-300">Todas as calculadoras</a><a href="/guia-clt">Guia CLT</a></div>{TOOL_GROUPS.map(group=><section key={group.name}><h2 className="text-xs font-bold mb-1">{group.name}</h2><div className="grid grid-cols-2 sm:grid-cols-3 gap-1">{group.items.map(([id,label])=><a key={id} aria-current={activeTab===id?'page':undefined} href={getHrefForTab(id)} className={'rounded-lg p-2 text-sm hover:bg-neutral-100 dark:hover:bg-neutral-800 '+(activeTab===id?'font-bold text-blue-700 dark:text-blue-300':'')} onClick={e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();handleSelect(id);}}>{label}</a>)}</div></section>)}</nav>}
    </header>
  );
}
