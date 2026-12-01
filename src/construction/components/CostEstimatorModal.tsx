import { LocalizedValue } from '../../components/ui/LocalizedValue';
import { InterfaceText } from '../../components/ui/InterfaceText';
import { ManagedButton, ManagedInput } from '../../components/ui/ManagedElements';
import { useTextOverride } from '../../context/TextOverrideContext';
import React, { useState } from 'react';
import {
  X,
  Calculator,
  Building2,
  Layers,
  Sliders,
  Check,
  ArrowRight,
  ArrowLeft,
  FileText,
  Clock,
  Coins,
  ShieldCheck,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';
import { useConstruction } from '../context/ConstructionContext';
import { formatAreaBUA, formatAreaSimple, formatConstructionDigits } from '../utils/constructionFormatters';
import { ConstructionProjectType, FinishingLevel, CostEstimateParams } from '../types';
import { formatSAR } from '../utils/costCalculator';

const DEFAULT_COST_PARAMS: CostEstimateParams = {
  projectType: 'villa',
  finishingLevel: 'deluxe',
  builtUpArea: 1200,
  floors: 2,
  hasBasement: false,
  hasPool: true,
  hasElevator: true,
  hasSmartHome: true,
  location: 'Riyadh',
};

export function CostEstimatorModal() {
  const {
    language,
    isCostEstimatorOpen,
    closeCostEstimator,
    costParams,
    setCostParams,
    currentEstimate,
    transferEstimateToQuote,
  } = useConstruction();

  const { construction: constructionTranslations } = useTextOverride();
  const t = constructionTranslations[language];
  const isAr = language === 'ar';
  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  const [activeStep, setActiveStep] = useState<1 | 2 | 3>(1);

  if (!isCostEstimatorOpen) return null;

  const projectTypes: { id: ConstructionProjectType; label: string; icon: string }[] = [
    { id: 'villa', label: t.calculator.types.villa, icon: '🏡' },
    { id: 'commercial-building', label: t.calculator.types.commercial, icon: '🏢' },
    { id: 'duplex', label: t.calculator.types.duplex, icon: '🏘️' },
    { id: 'residential-compound', label: t.calculator.types.compound, icon: '🏰' },
    { id: 'warehouse', label: t.calculator.types.warehouse, icon: '🏭' },
  ];

  const finishingLevels: { id: FinishingLevel; label: string; desc: string }[] = [
    {
      id: 'skeleton',
      label: t.calculator.finishing.skeleton,
      desc: isAr
        ? 'يشمل أعمال الحفر، الأساسات، الهيكل الخرساني، وتأسيس السباكة والكهرباء.'
        : 'Includes deep foundations, reinforced concrete frame, and initial MEP rough-in.',
    },
    {
      id: 'commercial',
      label: t.calculator.finishing.commercial,
      desc: isAr
        ? 'تشطيب تجاري قياسي معتمد للمكاتب والمباني الاستثمارية.'
        : 'Standard commercial fit-out for corporate offices and rental plazas.',
    },
    {
      id: 'deluxe',
      label: t.calculator.finishing.deluxe,
      desc: isAr
        ? 'تشطيب سكني وتجاري راقٍ يشمل البورسلان الإسباني وتكييف الكونسيلد.'
        : 'Premium residential turnkey with Spanish porcelain & concealed AC.',
    },
    {
      id: 'super-luxury',
      label: t.calculator.finishing.superLuxury,
      desc: isAr
        ? 'أعلى درجات الفخامة: رخام إيطالي طبيعي، واجهات زجاجية، وأنظمة ذكية متكاملة.'
        : 'Super VIP Luxury: Imported Italian marble, structural glazing & smart systems.',
    },
  ];

  const getActiveExtrasList = () => {
    const list: string[] = [];
    if (costParams.hasBasement) list.push(isAr ? 'قبو مجهز' : 'Basement');
    if (costParams.hasPool) list.push(isAr ? 'مسبح خرساني' : 'Swimming Pool');
    if (costParams.hasElevator) list.push(isAr ? 'مصعد إيطالي' : 'Elevator');
    if (costParams.hasSmartHome) list.push(isAr ? 'منزل ذكي KNX' : 'KNX Automation');
    if (list.length === 0) return isAr ? 'لا توجد إضافات' : 'None Selected';
    return list.join(' • ');
  };

  const handleAreaInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value, 10);
    if (isNaN(val)) {
      setCostParams((prev) => ({ ...prev, builtUpArea: 150 }));
      return;
    }
    const safeArea = Math.min(Math.max(val, 50), 20000);
    setCostParams((prev) => ({ ...prev, builtUpArea: safeArea }));
  };

  const isProjectTypeDefault = costParams.projectType === DEFAULT_COST_PARAMS.projectType;
  const isFinishingDefault = costParams.finishingLevel === DEFAULT_COST_PARAMS.finishingLevel;
  const isAreaDefault =
    costParams.builtUpArea === DEFAULT_COST_PARAMS.builtUpArea &&
    costParams.floors === DEFAULT_COST_PARAMS.floors;
  const isExtrasDefault =
    costParams.hasBasement === DEFAULT_COST_PARAMS.hasBasement &&
    costParams.hasPool === DEFAULT_COST_PARAMS.hasPool &&
    costParams.hasElevator === DEFAULT_COST_PARAMS.hasElevator &&
    costParams.hasSmartHome === DEFAULT_COST_PARAMS.hasSmartHome;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center overflow-hidden bg-slate-950/60 p-0 sm:p-4 backdrop-blur-sm [padding-top:env(safe-area-inset-top)] sm:[padding-top:1rem]">
      <div className="relative flex w-full min-w-0 max-w-4xl flex-col overflow-hidden border border-slate-200 bg-white text-slate-900 shadow-2xl max-h-[calc(100dvh-env(safe-area-inset-top))] sm:max-h-[calc(100dvh-2rem)] rounded-t-3xl sm:rounded-3xl my-0 sm:my-4">
        {/* Modal Header */}
        <div className="p-6 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-3 text-start">
            <div className="p-2.5 rounded-xl bg-[#eef7ff] border border-sky-100 text-[#009ee2]">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold font-display-serif text-black">
                <LocalizedValue value={t.calculator.title} />
              </h2>
              <p className="text-xs text-slate-500"><LocalizedValue value={t.calculator.subtitle} /></p>
            </div>
          </div>

          <ManagedButton copyScope="construction.CostEstimatorModal"
            type="button"
            onClick={closeCostEstimator}
            className="p-2 rounded-xl bg-white hover:bg-slate-100 text-slate-500 hover:text-slate-900 border border-slate-200 transition-colors cursor-pointer"
            aria-label={isAr ? 'إغلاق الحاسبة' : 'Close cost estimator'}
          >
            <X className="w-5 h-5" />
          </ManagedButton>
        </div>

        {/* Step Indicator Tabs */}
        <div className="grid shrink-0 grid-cols-3 bg-slate-50/80 border-b border-slate-200 text-[11px] sm:text-xs font-bold text-center">
          <button
            type="button"
            onClick={() => setActiveStep(1)}
            className={`py-3 px-2 border-b-2 transition-all cursor-pointer ${
              activeStep === 1
                ? 'border-[#0072b8] text-[#0072b8] bg-sky-50/70'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <LocalizedValue value={t.calculator.step1} />
          </button>
          <button
            type="button"
            onClick={() => setActiveStep(2)}
            className={`py-3 px-2 border-b-2 transition-all cursor-pointer ${
              activeStep === 2
                ? 'border-[#0072b8] text-[#0072b8] bg-sky-50/70'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <LocalizedValue value={t.calculator.step2} />
          </button>
          <button
            type="button"
            onClick={() => setActiveStep(3)}
            className={`py-3 px-2 border-b-2 transition-all cursor-pointer ${
              activeStep === 3
                ? 'border-[#0072b8] text-[#0072b8] bg-sky-50/70'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <LocalizedValue value={t.calculator.step3} />
          </button>
        </div>

        {/* Body Content */}
        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] text-start sm:space-y-6 sm:p-8 sm:pb-8">
          {/* Live Calculation Assumptions Summary Banner */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#0f243e]">
                  {isAr ? <InterfaceText id="construction.CostEstimatorModal.k26aczd" source="فرضيات ومعايير التقدير الحالية:" /> : <InterfaceText id="construction.CostEstimatorModal.kvahv21" source="Current Active Calculation Assumptions:" />}
                </span>
              </div>
              <span className="text-[10px] font-semibold text-slate-600 bg-white px-2.5 py-0.5 rounded-full border border-slate-200">
                {isAr ? <InterfaceText id="construction.CostEstimatorModal.k1o3skts" source="محدث تلقائياً" /> : <InterfaceText id="construction.CostEstimatorModal.k1aftms" source="Live Auto-Updated" />}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {/* Project Type */}
              <div className="p-2.5 rounded-xl bg-white border border-slate-200 space-y-1">
                <div className="flex items-center justify-between text-[10px] text-slate-600 font-medium">
                  <span>{isAr ? <InterfaceText id="construction.CostEstimatorModal.k1f4p1f6" source="نوع المنشأة" /> : <InterfaceText id="construction.CostEstimatorModal.kitubsq" source="Project Type" />}</span>
                  <span
                    className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
                      isProjectTypeDefault
                        ? 'bg-slate-100 text-slate-700'
                        : 'bg-sky-50 text-[#0072b8] border border-sky-200'
                    }`}
                  >
                    <LocalizedValue value={isProjectTypeDefault ? (isAr ? 'افتراضي' : 'Default') : (isAr ? 'مخصص' : 'Custom')} />
                  </span>
                </div>
                <div className="text-xs font-bold text-slate-900 truncate">
                  {projectTypes.find((p) => p.id === costParams.projectType)?.label}
                </div>
              </div>

              {/* Finish Level */}
              <div className="p-2.5 rounded-xl bg-white border border-slate-200 space-y-1">
                <div className="flex items-center justify-between text-[10px] text-slate-500">
                  <span>{isAr ? <InterfaceText id="construction.CostEstimatorModal.k19okn76" source="مستوى التشطيب" /> : <InterfaceText id="construction.CostEstimatorModal.k1gsvxtw" source="Finish Level" />}</span>
                  <span
                    className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
                      isFinishingDefault
                        ? 'bg-slate-100 text-slate-600'
                        : 'bg-sky-50 text-[#009ee2] border border-sky-200'
                    }`}
                  >
                    <LocalizedValue value={isFinishingDefault ? (isAr ? 'افتراضي' : 'Default') : (isAr ? 'مخصص' : 'Custom')} />
                  </span>
                </div>
                <div className="text-xs font-bold text-slate-900 truncate">
                  {finishingLevels.find((f) => f.id === costParams.finishingLevel)?.label}
                </div>
              </div>

              {/* Area & Floors */}
              <div className="p-2.5 rounded-xl bg-white border border-slate-200 space-y-1">
                <div className="flex items-center justify-between text-[10px] text-slate-500">
                  <span>{isAr ? <InterfaceText id="construction.CostEstimatorModal.kgeihvc" source="المساحة والأدوار" /> : <InterfaceText id="construction.CostEstimatorModal.kxlzlzc" source="BUA & Floors" />}</span>
                  <span
                    className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
                      isAreaDefault
                        ? 'bg-slate-100 text-slate-600'
                        : 'bg-sky-50 text-[#009ee2] border border-sky-200'
                    }`}
                  >
                    <LocalizedValue value={isAreaDefault ? (isAr ? 'افتراضي' : 'Default') : (isAr ? 'مخصص' : 'Custom')} />
                  </span>
                </div>
                <div className="text-xs font-bold text-slate-900 truncate">
                  <LocalizedValue value={formatAreaBUA(costParams.builtUpArea, language)} /> • <LocalizedValue value={formatConstructionDigits(costParams.floors, language)} /> {isAr ? <InterfaceText id="construction.CostEstimatorModal.ksvtzxp" source="أدوار" /> : <InterfaceText id="construction.CostEstimatorModal.klhz96b" source="Fl." />}
                </div>
              </div>

              {/* Extras */}
              <div className="p-2.5 rounded-xl bg-white border border-slate-200 space-y-1">
                <div className="flex items-center justify-between text-[10px] text-slate-500">
                  <span>{isAr ? <InterfaceText id="construction.CostEstimatorModal.ka37nsu" source="الإضافات الخاصة" /> : <InterfaceText id="construction.CostEstimatorModal.kacch63" source="Selected Extras" />}</span>
                  <span
                    className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
                      isExtrasDefault
                        ? 'bg-slate-100 text-slate-600'
                        : 'bg-sky-50 text-[#009ee2] border border-sky-200'
                    }`}
                  >
                    <LocalizedValue value={isExtrasDefault ? (isAr ? 'افتراضي' : 'Default') : (isAr ? 'مخصص' : 'Custom')} />
                  </span>
                </div>
                <div className="text-xs font-bold text-slate-900 truncate" title={getActiveExtrasList()}>
                  <LocalizedValue value={getActiveExtrasList()} />
                </div>
              </div>
            </div>
          </div>

          {/* Step 1: Project Type */}
          {activeStep === 1 && (
            <div className="space-y-4 animate-in fade-in-50">
              <label className="text-sm font-bold text-[#0f243e] block">
                <LocalizedValue value={t.calculator.step1} />
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {projectTypes.map((pt) => {
                  const isSelected = costParams.projectType === pt.id;
                  return (
                    <button
                      key={pt.id}
                      type="button"
                      onClick={() => setCostParams((prev) => ({ ...prev, projectType: pt.id }))}
                      className={`p-4 rounded-2xl border text-start transition-all cursor-pointer flex items-center justify-between ${
                        isSelected
                          ? 'bg-[#eef7ff] border-[#009ee2] text-[#0f243e] shadow-xs ring-1 ring-[#009ee2]'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-sky-200'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl"><LocalizedValue value={pt.icon} /></span>
                        <span className="text-xs sm:text-sm font-bold"><LocalizedValue value={pt.label} /></span>
                      </div>
                      {isSelected && <Check className="w-4 h-4 text-[#009ee2]" />}
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setActiveStep(2)}
                  className="px-6 py-2.5 rounded-xl bg-hard-gradient hover:brightness-105 hover:shadow-md text-white font-bold text-xs flex items-center gap-2 cursor-pointer shadow-2xs"
                >
                  <span>{isAr ? <InterfaceText id="construction.CostEstimatorModal.klsa7he" source="التالي: مستوى التشطيب" /> : <InterfaceText id="construction.CostEstimatorModal.keb7dxd" source="Next: Finishing Level" />}</span>
                  <ArrowIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Finishing Level */}
          {activeStep === 2 && (
            <div className="space-y-4 animate-in fade-in-50">
              <label className="text-sm font-bold text-[#0f243e] block">
                <LocalizedValue value={t.calculator.step2} />
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {finishingLevels.map((fl) => {
                  const isSelected = costParams.finishingLevel === fl.id;
                  return (
                    <button
                      key={fl.id}
                      type="button"
                      onClick={() => setCostParams((prev) => ({ ...prev, finishingLevel: fl.id }))}
                      className={`p-5 rounded-2xl border text-start transition-all cursor-pointer flex flex-col justify-between space-y-3 ${
                        isSelected
                          ? 'bg-[#eef7ff] border-[#009ee2] text-[#0f243e] shadow-xs ring-1 ring-[#009ee2]'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-sky-200'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="text-sm font-bold text-[#0f243e]"><LocalizedValue value={fl.label} /></span>
                        {isSelected && <Check className="w-4 h-4 text-[#009ee2]" />}
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed"><LocalizedValue value={fl.desc} /></p>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setActiveStep(1)}
                  className="px-4 py-2 text-xs font-semibold text-slate-500 hover:text-slate-900 cursor-pointer"
                >
                  {isAr ? <InterfaceText id="construction.CostEstimatorModal.k1wz6mnq" source="السابق" /> : <InterfaceText id="construction.CostEstimatorModal.k1t5jxvs" source="Previous" />}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveStep(3)}
                  className="px-6 py-2.5 rounded-xl bg-hard-gradient hover:brightness-105 hover:shadow-md text-white font-bold text-xs flex items-center gap-2 cursor-pointer shadow-2xs"
                >
                  <span>{isAr ? <InterfaceText id="construction.CostEstimatorModal.kpg9l4o" source="التالي: المساحة والإضافات" /> : <InterfaceText id="construction.CostEstimatorModal.k1c4eg3g" source="Next: Area & Addons" />}</span>
                  <ArrowIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Area, Floors & Addons */}
          {activeStep === 3 && (
            <div className="space-y-6 animate-in fade-in-50">
              {/* Built-up Area Slider & Direct Numerical Input */}
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <label className="text-xs sm:text-sm font-bold text-[#0f243e] flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-[#009ee2]" />
                    <span><LocalizedValue value={t.calculator.buaLabel} /></span>
                  </label>
                  <div className="flex items-center gap-2">
                    <ManagedInput copyScope="construction.CostEstimatorModal"
                      type="number"
                      min={50}
                      max={20000}
                      step={10}
                      value={costParams.builtUpArea}
                      onChange={handleAreaInputChange}
                      className="w-28 px-3 py-1 text-xs font-bold text-end text-[#009ee2] bg-white border border-[#d0e9fa] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#009ee2]"
                      aria-label={isAr ? 'إدخال المساحة بالمتر المربع' : 'Enter area in square meters'}
                    />
                    <span className="px-3 py-1 rounded-lg bg-[#e8f4fc] text-[#009ee2] font-extrabold text-xs border border-[#d0e9fa]">
                      <LocalizedValue value={formatAreaBUA(costParams.builtUpArea, language)} />
                    </span>
                  </div>
                </div>

                <input
                  type="range"
                  min={150}
                  max={5000}
                  step={50}
                  value={costParams.builtUpArea}
                  onChange={(e) =>
                    setCostParams((prev) => ({ ...prev, builtUpArea: Number(e.target.value) }))
                  }
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#009ee2]"
                />

                <div className="flex justify-between text-[10px] text-slate-500 font-medium">
                  <span><LocalizedValue value={formatAreaSimple(150, language)} /></span>
                  <span><LocalizedValue value={formatAreaSimple(1500, language)} /></span>
                  <span><LocalizedValue value={formatAreaSimple(3000, language)} /></span>
                  <span><LocalizedValue value={formatAreaSimple(5000, language)} /></span>
                </div>
              </div>

              {/* Number of Floors */}
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <label className="text-xs sm:text-sm font-bold text-[#0f243e] block">
                  <LocalizedValue value={t.calculator.floorsLabel} />
                </label>
                <div className="flex flex-wrap gap-2">
                  {[1, 2, 3, 4, 5, 6].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setCostParams((prev) => ({ ...prev, floors: num }))}
                      className={`w-12 h-10 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        costParams.floors === num
                          ? 'bg-hard-gradient hover:brightness-105 hover:shadow-md text-white font-black shadow-xs'
                          : 'bg-white border border-slate-200 text-slate-700 hover:border-sky-200'
                      }`}
                    >
                      <LocalizedValue value={num} /> {isAr ? <InterfaceText id="construction.CostEstimatorModal.ksvtzxp" source="أدوار" /> : <InterfaceText id="construction.CostEstimatorModal.klhz96b" source="Fl." />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Addons Grid */}
              <div className="space-y-3">
                <label className="text-xs sm:text-sm font-bold text-[#0f243e] block">
                  {isAr ? <InterfaceText id="construction.CostEstimatorModal.k1uo02ld" source="الإضافات والمرافق الإنشائية:" /> : <InterfaceText id="construction.CostEstimatorModal.kl0qxi0" source="Structural Addons & Features:" />}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Basement Toggle */}
                  <label className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between cursor-pointer hover:border-sky-200">
                    <span className="text-xs font-semibold text-slate-700">
                      <LocalizedValue value={t.calculator.addons.basement} />
                    </span>
                    <input
                      type="checkbox"
                      checked={costParams.hasBasement}
                      onChange={(e) =>
                        setCostParams((prev) => ({ ...prev, hasBasement: e.target.checked }))
                      }
                      className="w-4 h-4 accent-[#009ee2] rounded cursor-pointer"
                    />
                  </label>

                  {/* Pool Toggle */}
                  <label className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between cursor-pointer hover:border-sky-200">
                    <span className="text-xs font-semibold text-slate-700">
                      <LocalizedValue value={t.calculator.addons.pool} />
                    </span>
                    <input
                      type="checkbox"
                      checked={costParams.hasPool}
                      onChange={(e) =>
                        setCostParams((prev) => ({ ...prev, hasPool: e.target.checked }))
                      }
                      className="w-4 h-4 accent-[#009ee2] rounded cursor-pointer"
                    />
                  </label>

                  {/* Elevator Toggle */}
                  <label className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between cursor-pointer hover:border-sky-200">
                    <span className="text-xs font-semibold text-slate-700">
                      <LocalizedValue value={t.calculator.addons.elevator} />
                    </span>
                    <input
                      type="checkbox"
                      checked={costParams.hasElevator}
                      onChange={(e) =>
                        setCostParams((prev) => ({ ...prev, hasElevator: e.target.checked }))
                      }
                      className="w-4 h-4 accent-[#009ee2] rounded cursor-pointer"
                    />
                  </label>

                  {/* Smart Home Toggle */}
                  <label className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between cursor-pointer hover:border-sky-200">
                    <span className="text-xs font-semibold text-slate-700">
                      <LocalizedValue value={t.calculator.addons.smartHome} />
                    </span>
                    <input
                      type="checkbox"
                      checked={costParams.hasSmartHome}
                      onChange={(e) =>
                        setCostParams((prev) => ({ ...prev, hasSmartHome: e.target.checked }))
                      }
                      className="w-4 h-4 accent-[#009ee2] rounded cursor-pointer"
                    />
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* Live Estimate Result Display Box (Visible across all steps) */}
          <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-50 via-[#eef7ff]/50 to-slate-50 border border-sky-200 space-y-6 shadow-sm">
            {/* Preliminary Disclaimer Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold">
              <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                {isAr
                  ? <InterfaceText id="construction.CostEstimatorModal.k1h6s87l" source="تقدير أولي استرشادي (نسبة التفاوت المقدرة ±٧٪) — يتطلب الاعتماد النهائي دراسة المخططات وجداول الكميات (BOQ)" />
                  : <InterfaceText id="construction.CostEstimatorModal.k1qntxq4" source="Preliminary Baseline Estimate (±7% Variance) — Final contract pricing requires BOQ & architectural review" />}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 pb-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#009ee2]">
                  <LocalizedValue value={t.calculator.resultsTitle} />
                </span>
                <div className="text-2xl sm:text-3xl font-black font-display-serif text-[#0f243e] pt-1">
                  <LocalizedValue value={formatSAR(currentEstimate.minTotalSAR, isAr)} /> -<LocalizedValue value={' '} />
                  <LocalizedValue value={formatSAR(currentEstimate.maxTotalSAR, isAr)} />
                </div>
                <div className="text-xs text-slate-500 font-medium pt-0.5">
                  <LocalizedValue value={t.calculator.breakdown.averageM2} /><LocalizedValue value={' '} />
                  <span className="font-bold text-[#009ee2]">
                    <LocalizedValue value={formatSAR(currentEstimate.pricePerM2SAR, isAr)} />
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-white border border-sky-100 text-start shadow-2xs">
                  <div className="text-[10px] text-slate-500"><LocalizedValue value={t.calculator.estimatedDuration} /></div>
                  <div className="text-base font-bold text-[#009ee2] flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    <span>
                      <LocalizedValue value={formatConstructionDigits(currentEstimate.estimatedDurationMonths, language)} /> <LocalizedValue value={t.calculator.months} />
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Cost Breakdown Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-white border border-slate-200 text-start space-y-1 shadow-2xs">
                <div className="text-[10px] text-slate-500">
                  <LocalizedValue value={t.calculator.breakdown.structural} />
                </div>
                <div className="font-bold text-[#0f243e]">
                  <LocalizedValue value={formatSAR(currentEstimate.structuralCostSAR, isAr)} />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-white border border-slate-200 text-start space-y-1 shadow-2xs">
                <div className="text-[10px] text-slate-500">
                  <LocalizedValue value={t.calculator.breakdown.finishing} />
                </div>
                <div className="font-bold text-[#0f243e]">
                  <LocalizedValue value={formatSAR(currentEstimate.finishingCostSAR, isAr)} />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-white border border-slate-200 text-start space-y-1 shadow-2xs">
                <div className="text-[10px] text-slate-500"><LocalizedValue value={t.calculator.breakdown.mep} /></div>
                <div className="font-bold text-[#0f243e]">
                  <LocalizedValue value={formatSAR(currentEstimate.mepCostSAR, isAr)} />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-white border border-slate-200 text-start space-y-1 shadow-2xs">
                <div className="text-[10px] text-slate-500"><LocalizedValue value={t.calculator.breakdown.addons} /></div>
                <div className="font-bold text-[#0f243e]">
                  <LocalizedValue value={formatSAR(currentEstimate.addonsCostSAR, isAr)} />
                </div>
              </div>
            </div>

            {/* Transfer to Proposal Button */}
            <button
              type="button"
              onClick={transferEstimateToQuote}
              className="w-full py-3.5 px-6 rounded-xl bg-hard-gradient hover:brightness-105 hover:shadow-md text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-md shadow-sky-500/20 cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              <span><LocalizedValue value={t.calculator.exportBtn} /></span>
              <ArrowIcon className="w-4 h-4" />
            </button>

            <p className="text-[10px] text-slate-500 text-center"><LocalizedValue value={t.calculator.disclaimer} /></p>
          </div>
        </div>
      </div>
    </div>
  );
}
