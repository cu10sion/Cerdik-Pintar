import { NextRequest, NextResponse } from 'next/server';
import { Type, ThinkingLevel } from '@google/genai';
import { getGeminiClient } from '@/lib/gemini';

interface SubjectSummaryInput {
  subjectName: string;
  attempts: number;
  accuracyPct: number;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const studentName = String(body?.studentName || 'Pelajar').slice(0, 80);
    const gradeLevel = String(body?.gradeLevel || 'Tahun 4').slice(0, 32);
    const xp = Number(body?.xp) || 0;
    const streakDays = Number(body?.streakDays) || 0;
    const quizzesCompleted = Number(body?.quizzesCompleted) || 0;
    const overallAccuracy = Number(body?.overallAccuracy) || 0;
    const masteredFlashcards = Number(body?.masteredFlashcards) || 0;
    const subjectStats: SubjectSummaryInput[] = Array.isArray(body?.subjectStats)
      ? body.subjectStats.slice(0, 12)
      : [];

    const statsText = subjectStats
      .map(
        (s) =>
          `- ${s.subjectName}: ${s.attempts} kuiz, ketepatan ${s.accuracyPct}%`
      )
      .join('\n');

    const ai = getGeminiClient();

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents:
        `Profil Pelajar:\n` +
        `Nama: ${studentName}\n` +
        `Tahap: ${gradeLevel}\n` +
        `Jumlah XP: ${xp}\n` +
        `Rentetan Harian: ${streakDays} hari\n` +
        `Kuiz Selesai: ${quizzesCompleted}\n` +
        `Ketepatan Keseluruhan: ${overallAccuracy}%\n` +
        `Kad Imbas Dikuasai: ${masteredFlashcards}\n` +
        `Pecahan Subjek:\n${statsText || 'Tiada rekod subjek lagi.'}`,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        systemInstruction:
          'Anda ialah penasihat akademik pendidikan Malaysia (KSSR, KAFA UPKK & KSSM) yang menyediakan laporan kemajuan yang jelas, jujur, dan membina untuk ibu bapa. ' +
          'Gunakan Bahasa Melayu yang sopan, mudah difahami ibu bapa, dan berikan cadangan praktikal yang boleh dibuat di rumah berdasarkan data sebenar pelajar. ' +
          'Jika pelajar belum mempunyai banyak rekod kuiz, galakkan langkah permulaan yang ringan dan konsisten.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            ringkasanKeseluruhan: {
              type: Type.STRING,
              description: 'Ringkasan 2-3 ayat tentang prestasi dan konsistensi anak.',
            },
            kekuatanUtama: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '2 hingga 3 kekuatan pelajar.',
            },
            fokusSeterusnya: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '2 hingga 3 bidang atau tabiat yang perlu diberi tumpuan.',
            },
            tipsIbuBapa: {
              type: Type.STRING,
              description: 'Satu cadangan praktikal harian untuk sokongan ibu bapa di rumah.',
            },
          },
          required: [
            'ringkasanKeseluruhan',
            'kekuatanUtama',
            'fokusSeterusnya',
            'tipsIbuBapa',
          ],
        },
      },
    });

    const rawText = (response.text ?? '{}').trim();
    const parsed = JSON.parse(rawText);

    return NextResponse.json({
      ringkasanKeseluruhan: String(parsed.ringkasanKeseluruhan || ''),
      kekuatanUtama: Array.isArray(parsed.kekuatanUtama)
        ? parsed.kekuatanUtama.slice(0, 4).map(String)
        : [],
      fokusSeterusnya: Array.isArray(parsed.fokusSeterusnya)
        ? parsed.fokusSeterusnya.slice(0, 4).map(String)
        : [],
      tipsIbuBapa: String(parsed.tipsIbuBapa || ''),
    });
  } catch (error) {
    console.error('Parent report API error:', error);
    const message =
      error instanceof Error
        ? error.message
        : 'Gagal menjana ulasan laporan ibu bapa.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
