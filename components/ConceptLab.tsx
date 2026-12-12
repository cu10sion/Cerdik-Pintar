'use client';

import React, { useState, useEffect } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Sliders,
  Activity,
  CheckCircle2,
  AlertTriangle,
  PieChart,
} from 'lucide-react';
import { isPrimaryGrade } from '@/lib/curriculum';
import { useFirebase } from './FirebaseProvider';

type LabMode = 'fractions' | 'math' | 'science';
type MathCurveType = 'linear' | 'quadratic';

export function ConceptLab() {
  const { profile, guestGrade } = useFirebase();
  const activeGrade = profile?.gradeLevel || guestGrade;
  const primaryDefault = isPrimaryGrade(activeGrade);

  const [labMode, setLabMode] = useState<LabMode>(
    primaryDefault ? 'fractions' : 'math'
  );

  // Fraction Lab State (Primary KSSR)
  const [numerator, setNumerator] = useState<number>(3);
  const [denominator, setDenominator] = useState<number>(8);

  // Math Graph Lab State (Secondary KSSM)
  const [curveType, setCurveType] = useState<MathCurveType>('linear');
  const [slopeM, setSlopeM] = useState<number>(1.5);
  const [interceptC, setInterceptC] = useState<number>(1.0);
  const [quadA, setQuadA] = useState<number>(0.5);

  // Science Lab State (Photosynthesis & Vascular Flow)
  const [lightIntensity, setLightIntensity] = useState<number>(75);
  const [co2Level, setCo2Level] = useState<number>(65);
  const [temperature, setTemperature] = useState<number>(28);
  const [isSimPlaying, setIsSimPlaying] = useState<boolean>(true);
  const [pulsePhase, setPulsePhase] = useState<number>(0);

  useEffect(() => {
    if (!isSimPlaying || labMode !== 'science') return;
    const timer = window.setInterval(() => {
      setPulsePhase((p) => (p + 1) % 100);
    }, 80);
    return () => window.clearInterval(timer);
  }, [isSimPlaying, labMode]);

  const safeNumerator = Math.min(numerator, denominator);
  const fractionPct = Math.round((safeNumerator / denominator) * 100);

  // Compute Photosynthesis Rate (0-100%)
  const tempFactor =
    temperature <= 32
      ? Math.max(0.15, (temperature - 5) / 27)
      : Math.max(0.05, 1 - (temperature - 32) / 16);
  const rawRate = Math.min(lightIntensity, co2Level) * tempFactor;
  const photosynthesisRate = Math.round(Math.max(0, Math.min(100, rawRate)));

  const limitingFactor =
    temperature > 37
      ? 'Suhu Terlalu Tinggi (Enzim Ternyahasli)'
      : lightIntensity < co2Level
      ? 'Keamatan Cahaya'
      : co2Level < lightIntensity
      ? 'Kepekatan Karbon Dioksida'
      : 'Seimbang';

  const isOptimal = photosynthesisRate >= 55 && temperature <= 36;

  // Build SVG path for Math Coordinate Plane
  const width = 440;
  const height = 340;
  const cx = width / 2;
  const cy = height / 2;
  const scale = 22;

  const toSvgX = (x: number) => cx + x * scale;
  const toSvgY = (y: number) => cy - y * scale;

  const buildCurvePath = () => {
    const pts: string[] = [];
    for (let x = -9; x <= 9; x += 0.25) {
      const y =
        curveType === 'linear'
          ? slopeM * x + interceptC
          : quadA * x * x + slopeM * x + interceptC;
      const sx = toSvgX(x);
      const sy = toSvgY(y);
      if (sy >= -40 && sy <= height + 40) {
        pts.push(`${pts.length === 0 ? 'M' : 'L'} ${sx.toFixed(1)} ${sy.toFixed(1)}`);
      }
    }
    return pts.join(' ');
  };

  const resetFractions = () => {
    setNumerator(3);
    setDenominator(8);
  };

  const resetMath = () => {
    setSlopeM(1.5);
    setInterceptC(1.0);
    setQuadA(0.5);
  };

  const resetScience = () => {
    setLightIntensity(75);
    setCo2Level(65);
    setTemperature(28);
    setIsSimPlaying(true);
  };

  return (
    <section aria-labelledby="lab-heading" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Makmal Konsep Interaktif · {activeGrade}
          </p>
          <h2 id="lab-heading" className="text-2xl font-semibold text-slate-900 mt-1">
            Eksperimen &amp; Visualisasi Langsung
          </h2>
        </div>

        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl self-start">
          <button
            type="button"
            onClick={() => setLabMode('fractions')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              labMode === 'fractions'
                ? 'bg-[#D97706] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Pecahan &amp; Peratus
          </button>
          <button
            type="button"
            onClick={() => setLabMode('math')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              labMode === 'math'
                ? 'bg-[#0284C7] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Graf Koordinat
          </button>
          <button
            type="button"
            onClick={() => setLabMode('science')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              labMode === 'science'
                ? 'bg-[#059669] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Simulasi Tumbuhan
          </button>
        </div>
      </div>

      {/* Two-Zone Sandbox Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Zone: Interactive Stage */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between">
          {labMode === 'fractions' ? (
            <>
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <span className="text-xs text-slate-500">Pecahan Aktif</span>
                  <p className="text-2xl font-mono font-bold text-[#D97706] tabular-nums mt-0.5">
                    {safeNumerator} / {denominator}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-500">Peratus &amp; Perpuluhan</span>
                  <p className="text-sm font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
                    {fractionPct}% · {(safeNumerator / denominator).toFixed(2)}
                  </p>
                </div>
              </div>

              {/* Visual Bar & Circle Split */}
              <div className="my-6 space-y-6">
                <div className="space-y-2">
                  <p className="text-xs font-medium text-slate-600">
                    Bar Pecahan ({safeNumerator} daripada {denominator} bahagian berlorek)
                  </p>
                  <div
                    className="grid gap-1.5 h-16 p-2 rounded-xl border border-slate-200 bg-[#F8FAFC]"
                    style={{
                      gridTemplateColumns: `repeat(${denominator}, minmax(0, 1fr))`,
                    }}
                  >
                    {Array.from({ length: denominator }, (_, idx) => {
                      const filled = idx < safeNumerator;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setNumerator(idx + 1)}
                          aria-label={`Pilih ${idx + 1} daripada ${denominator}`}
                          className={`rounded-lg border transition-colors cursor-pointer ${
                            filled
                              ? 'bg-[#F59E0B] border-[#D97706]'
                              : 'bg-white border-slate-200 hover:bg-amber-50'
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>

                {/* Visual Pie Slices */}
                <div className="flex items-center justify-center py-2">
                  <svg
                    viewBox="0 0 180 180"
                    className="w-44 h-44"
                    role="img"
                    aria-label={`Carta pai menunjukkan ${safeNumerator} daripada ${denominator} bahagian`}
                  >
                    {Array.from({ length: denominator }, (_, idx) => {
                      const startAngle = (idx * 2 * Math.PI) / denominator - Math.PI / 2;
                      const endAngle = ((idx + 1) * 2 * Math.PI) / denominator - Math.PI / 2;
                      const r = 76;
                      const x1 = 90 + r * Math.cos(startAngle);
                      const y1 = 90 + r * Math.sin(startAngle);
                      const x2 = 90 + r * Math.cos(endAngle);
                      const y2 = 90 + r * Math.sin(endAngle);
                      const largeArc = 1 / denominator > 0.5 ? 1 : 0;
                      const filled = idx < safeNumerator;
                      const d =
                        denominator === 1
                          ? `M 90 14 A 76 76 0 1 1 89.9 14 Z`
                          : `M 90 90 L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;

                      return (
                        <path
                          key={idx}
                          d={d}
                          fill={filled ? '#F59E0B' : '#F1F5F9'}
                          stroke="#FFFFFF"
                          strokeWidth={2.5}
                          onClick={() => setNumerator(idx + 1)}
                          className="cursor-pointer"
                        />
                      );
                    })}
                  </svg>
                </div>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                Klik mana-mana petak atau hirisan piza di atas untuk menukar nilai <span className="font-semibold text-slate-900">pengangka</span> (nombor atas) secara langsung!
              </p>
            </>
          ) : labMode === 'math' ? (
            <>
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <span className="text-xs text-slate-500">Persamaan Aktif</span>
                  <p className="text-lg font-mono font-semibold text-[#0284C7] tabular-nums mt-0.5">
                    {curveType === 'linear'
                      ? `y = ${slopeM.toFixed(1)}x ${interceptC >= 0 ? '+' : '-'} ${Math.abs(interceptC).toFixed(1)}`
                      : `y = ${quadA.toFixed(1)}x² ${slopeM >= 0 ? '+' : '-'} ${Math.abs(slopeM).toFixed(1)}x ${interceptC >= 0 ? '+' : '-'} ${Math.abs(interceptC).toFixed(1)}`}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-500">Pintasan-y</span>
                  <p className="text-sm font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
                    (0, {interceptC.toFixed(1)})
                  </p>
                </div>
              </div>

              <div className="my-4 w-full overflow-hidden rounded-xl border border-slate-200 bg-[#F8FAFC] flex items-center justify-center">
                <svg
                  viewBox={`0 0 ${width} ${height}`}
                  className="w-full h-auto max-h-[340px]"
                  role="img"
                  aria-label="Satah koordinat interaktif bagi persamaan graf"
                >
                  {Array.from({ length: 19 }, (_, idx) => idx - 9).map((n) => (
                    <React.Fragment key={n}>
                      <line
                        x1={toSvgX(n)}
                        y1={0}
                        x2={toSvgX(n)}
                        y2={height}
                        stroke={n === 0 ? '#64748B' : '#E2E8F0'}
                        strokeWidth={n === 0 ? 1.5 : 1}
                      />
                      <line
                        x1={0}
                        y1={toSvgY(n)}
                        x2={width}
                        y2={toSvgY(n)}
                        stroke={n === 0 ? '#64748B' : '#E2E8F0'}
                        strokeWidth={n === 0 ? 1.5 : 1}
                      />
                    </React.Fragment>
                  ))}

                  <text x={width - 18} y={cy - 8} className="fill-slate-600 text-[11px] font-mono">
                    x
                  </text>
                  <text x={cx + 8} y={16} className="fill-slate-600 text-[11px] font-mono">
                    y
                  </text>

                  <path
                    d={buildCurvePath()}
                    fill="none"
                    stroke="#0284C7"
                    strokeWidth={3}
                    strokeLinecap="round"
                  />

                  {toSvgY(interceptC) >= 8 && toSvgY(interceptC) <= height - 8 && (
                    <g>
                      <circle
                        cx={toSvgX(0)}
                        cy={toSvgY(interceptC)}
                        r={6}
                        fill="#D97706"
                        stroke="#FFFFFF"
                        strokeWidth={2}
                      />
                      <text
                        x={toSvgX(0) + 10}
                        y={toSvgY(interceptC) - 8}
                        className="fill-slate-800 text-[11px] font-mono font-semibold"
                      >
                        c = {interceptC.toFixed(1)}
                      </text>
                    </g>
                  )}
                </svg>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                {curveType === 'linear'
                  ? 'Laraskan kecerunan (m) untuk melihat kecondongan garis lurus dan pintasan-y (c) untuk mengalihkan kedudukan garis pada paksi menegak.'
                  : 'Nilai pekali a menentukan sama ada lengkung parabola terbuka ke atas (a > 0) atau ke bawah (a < 0) serta kelebarannya.'}
              </p>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <span className="text-xs text-slate-500">Kadar Fotosintesis Bersih</span>
                  <p className="text-lg font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
                    {photosynthesisRate}% Kapasiti Maksimum
                  </p>
                </div>
                <div
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                    isOptimal ? 'text-[#059669]' : 'text-[#D97706]'
                  }`}
                >
                  {isOptimal ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      <span>OPTIMUM</span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                      <span>FAKTOR PENGHAD</span>
                    </>
                  )}
                </div>
              </div>

              <div className="my-4 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
                <svg
                  viewBox="0 0 460 280"
                  className="w-full h-auto max-h-[290px]"
                  role="img"
                  aria-label="Simulasi pengangkutan air dan makanan dalam tumbuhan"
                >
                  <circle
                    cx={60}
                    cy={48}
                    r={22}
                    fill="#F59E0B"
                    opacity={0.2 + (lightIntensity / 100) * 0.8}
                  />
                  {[0, 1, 2].map((ray) => (
                    <line
                      key={ray}
                      x1={88}
                      y1={42 + ray * 12}
                      x2={175}
                      y2={75 + ray * 15}
                      stroke="#F59E0B"
                      strokeWidth={2}
                      strokeDasharray="6 4"
                      opacity={0.15 + (lightIntensity / 100) * 0.85}
                    />
                  ))}
                  <text x={24} y={88} className="fill-slate-600 text-[11px] font-mono">
                    Cahaya: {lightIntensity}%
                  </text>

                  <path
                    d="M 160 115 Q 245 35 355 100 Q 265 170 160 115 Z"
                    fill="#DCFCE7"
                    stroke="#059669"
                    strokeWidth={2.5}
                  />
                  <line x1={165} y1={115} x2={340} y2={101} stroke="#059669" strokeWidth={2} />

                  <rect x={148} y={115} width={16} height={135} rx={4} fill="#E0F2FE" stroke="#0EA5E9" strokeWidth={1.5} />
                  {[0, 1, 2].map((dot) => {
                    const speed = Math.max(0.2, photosynthesisRate / 100);
                    const yOffset = (pulsePhase * speed * 1.4 + dot * 42) % 120;
                    return (
                      <circle key={dot} cx={156} cy={240 - yOffset} r={4} fill="#0EA5E9" />
                    );
                  })}
                  <text x={80} y={266} className="fill-[#0284C7] text-[11px] font-mono font-semibold">
                    Air dari akar (↑)
                  </text>

                  <rect x={174} y={115} width={16} height={135} rx={4} fill="#FEF3C7" stroke="#EAB308" strokeWidth={1.5} />
                  {[0, 1, 2].map((dot) => {
                    const speed = Math.max(0.2, photosynthesisRate / 100);
                    const yOffset = (pulsePhase * speed * 1.2 + dot * 42) % 120;
                    return (
                      <circle key={dot} cx={182} cy={125 + yOffset} r={4} fill="#D97706" />
                    );
                  })}
                  <text x={174} y={266} className="fill-[#B45309] text-[11px] font-mono font-semibold">
                    Makanan daun (↓)
                  </text>

                  {photosynthesisRate > 10 &&
                    [0, 1, 2].map((b) => {
                      const shift = (pulsePhase * (photosynthesisRate / 50) + b * 24) % 70;
                      return (
                        <g key={b} opacity={1 - shift / 75}>
                          <circle cx={340 + b * 18} cy={90 - shift} r={5} fill="#059669" />
                          <text x={348 + b * 18} y={93 - shift} className="fill-slate-700 text-[10px] font-mono">
                            O₂
                          </text>
                        </g>
                      );
                    })}

                  <text x={228} y={208} className="fill-slate-700 text-[11px] font-mono">
                    Cahaya + Air + CO₂ → Glukosa + O₂
                  </text>
                  <text x={228} y={228} className="fill-slate-500 text-[11px]">
                    Penghad: {limitingFactor}
                  </text>
                </svg>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                Air diserap dari akar ke daun (<span className="font-semibold text-[#0284C7]">biru</span>), manakala makanan yang dibuat oleh daun dihantar ke seluruh pokok (<span className="font-semibold text-[#B45309]">emas</span>).
              </p>
            </>
          )}
        </div>

        {/* Right Zone: Control & Concept Deck */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-6">
          {labMode === 'fractions' ? (
            <>
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                    <PieChart className="w-4 h-4 text-[#D97706]" aria-hidden="true" />
                    <span>Kawalan Pecahan</span>
                  </div>
                  <button
                    type="button"
                    onClick={resetFractions}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Set Semula</span>
                  </button>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <label htmlFor="slider-num" className="font-medium text-slate-700">
                      Pengangka (Bahagian Berlorek)
                    </label>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {safeNumerator}
                    </span>
                  </div>
                  <input
                    id="slider-num"
                    type="range"
                    min={1}
                    max={denominator}
                    step={1}
                    value={safeNumerator}
                    onChange={(e) => setNumerator(Number(e.target.value))}
                    className="w-full accent-[#D97706] cursor-pointer"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <label htmlFor="slider-den" className="font-medium text-slate-700">
                      Penyebut (Jumlah Bahagian Sama Besar)
                    </label>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {denominator}
                    </span>
                  </div>
                  <input
                    id="slider-den"
                    type="range"
                    min={2}
                    max={12}
                    step={1}
                    value={denominator}
                    onChange={(e) => {
                      const nextDen = Number(e.target.value);
                      setDenominator(nextDen);
                      if (numerator > nextDen) setNumerator(nextDen);
                    }}
                    className="w-full accent-[#0284C7] cursor-pointer"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-600">
                <p className="font-semibold text-slate-900">Tip Mudah Tahun 4</p>
                <p>
                  Nombor di atas dipanggil <span className="font-semibold">pengangka</span> (bahagian yang diambil), manakala nombor di bawah dipanggil <span className="font-semibold">penyebut</span> (jumlah kesemua bahagian yang sama saiz).
                </p>
              </div>
            </>
          ) : labMode === 'math' ? (
            <>
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                    <Sliders className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
                    <span>Parameter Graf</span>
                  </div>
                  <button
                    type="button"
                    onClick={resetMath}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Set Semula</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setCurveType('linear')}
                    className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      curveType === 'linear'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Linear (y = mx + c)
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurveType('quadratic')}
                    className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      curveType === 'quadratic'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Kuadratik (ax² + bx + c)
                  </button>
                </div>

                {curveType === 'quadratic' && (
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <label htmlFor="slider-quad-a" className="font-medium text-slate-700">
                        Pekali Lengkungan (a)
                      </label>
                      <span className="font-mono font-semibold text-slate-900 tabular-nums">
                        {quadA.toFixed(1)}
                      </span>
                    </div>
                    <input
                      id="slider-quad-a"
                      type="range"
                      min={-1.5}
                      max={1.5}
                      step={0.1}
                      value={quadA}
                      onChange={(e) => setQuadA(Number(e.target.value))}
                      className="w-full accent-[#0284C7] cursor-pointer"
                    />
                  </div>
                )}

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <label htmlFor="slider-slope" className="font-medium text-slate-700">
                      {curveType === 'linear' ? 'Kecerunan Garis (m)' : 'Pekali Linear (b)'}
                    </label>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {slopeM.toFixed(1)}
                    </span>
                  </div>
                  <input
                    id="slider-slope"
                    type="range"
                    min={-4}
                    max={4}
                    step={0.5}
                    value={slopeM}
                    onChange={(e) => setSlopeM(Number(e.target.value))}
                    className="w-full accent-[#0284C7] cursor-pointer"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <label htmlFor="slider-intercept" className="font-medium text-slate-700">
                      Pintasan-y (c)
                    </label>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {interceptC.toFixed(1)}
                    </span>
                  </div>
                  <input
                    id="slider-intercept"
                    type="range"
                    min={-6}
                    max={6}
                    step={0.5}
                    value={interceptC}
                    onChange={(e) => setInterceptC(Number(e.target.value))}
                    className="w-full accent-[#D97706] cursor-pointer"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-600">
                <p className="font-semibold text-slate-900">Ringkasan Konsep Peperiksaan</p>
                <p>
                  {curveType === 'linear'
                    ? slopeM > 0
                      ? 'Kecerunan positif (m > 0): Garis menaik dari kiri ke kanan.'
                      : slopeM < 0
                      ? 'Kecerunan negatif (m < 0): Garis menurun dari kiri ke kanan.'
                      : 'Kecerunan sifar (m = 0): Garis mengufuk selari dengan paksi-x.'
                    : quadA > 0
                    ? 'Nilai a > 0 menghasilkan graf bentuk senyum (titik minimum).'
                    : quadA < 0
                    ? 'Nilai a < 0 menghasilkan graf bentuk masam (titik maksimum).'
                    : 'Apabila a = 0, graf kuadratik bertukar menjadi garis lurus.'}
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                    <Activity className="w-4 h-4 text-[#059669]" aria-hidden="true" />
                    <span>Kawalan Persekitaran</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsSimPlaying((p) => !p)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      {isSimPlaying ? (
                        <>
                          <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Jeda</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Mula</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={resetScience}
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Set Semula</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <label htmlFor="slider-light" className="font-medium text-slate-700">
                      Keamatan Cahaya (%)
                    </label>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {lightIntensity}%
                    </span>
                  </div>
                  <input
                    id="slider-light"
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={lightIntensity}
                    onChange={(e) => setLightIntensity(Number(e.target.value))}
                    className="w-full accent-[#D97706] cursor-pointer"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <label htmlFor="slider-co2" className="font-medium text-slate-700">
                      Kepekatan CO₂ (%)
                    </label>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {co2Level}%
                    </span>
                  </div>
                  <input
                    id="slider-co2"
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={co2Level}
                    onChange={(e) => setCo2Level(Number(e.target.value))}
                    className="w-full accent-[#0284C7] cursor-pointer"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <label htmlFor="slider-temp" className="font-medium text-slate-700">
                      Suhu Persekitaran (°C)
                    </label>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {temperature}°C
                    </span>
                  </div>
                  <input
                    id="slider-temp"
                    type="range"
                    min={10}
                    max={48}
                    step={1}
                    value={temperature}
                    onChange={(e) => setTemperature(Number(e.target.value))}
                    className="w-full accent-[#059669] cursor-pointer"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-600">
                <p className="font-semibold text-slate-900">Analisis Faktor Penghad</p>
                <p>
                  {temperature > 37
                    ? 'Amaran Biologi: Suhu melebihi 37°C menyebabkan enzim fotosintesis ternyahasli dan kadar menurun mendadak.'
                    : `Faktor penghad semasa ialah ${limitingFactor}. Tingkatkan faktor terendah untuk mempercepat penghasilan glukosa dan oksigen.`}
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
