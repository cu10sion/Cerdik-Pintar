import { NextRequest, NextResponse } from 'next/server';
import { Type, ThinkingLevel } from '@google/genai';
import { getGeminiClient } from '@/lib/gemini';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const subjectName = String(body?.subjectName || 'Matematik').slice(0, 80);
    const gradeLevel = String(body?.gradeLevel || 'Tahun 4').slice(0, 32);
    const question = String(body?.question || '').trim().slice(0, 600);

    if (!question) {
      return NextResponse.json(
        { error: 'Sila masukkan soalan terlebih dahulu.' },
        { status: 400 }
      );
    }

    const isPrimary = gradeLevel.toLowerCase().includes('tahun');
    const subjLower = subjectName.toLowerCase();
    const isKafa =
      subjLower.includes('ulum') ||
      subjLower.includes('sirah') ||
      subjLower.includes('adab') ||
      subjLower.includes('jawi') ||
      subjLower.includes('lughah') ||
      subjLower.includes('arab') ||
      subjLower.includes('kafa');

    const toneInstruction = isKafa
      ? `Pelajar sedang membuat persediaan KAFA / peperiksaan UPKK (${gradeLevel}). Terangkan mengikut silibus JAKIM Malaysia dengan sopan, jelas, contoh amali harian, dan sertakan tulisan Jawi/Arab berbaris bersama sebutan Rumi apabila berkaitan.`
      : isPrimary
      ? `Pelajar bersekolah rendah (${gradeLevel}, umur 10-12 tahun). Gunakan bahasa yang sangat mesra, ayat ringkas, contoh harian yang senang dibayangkan (seperti duit belanja, kepingan piza, atau haiwan), dan elakkan istilah teknikal sekolah menengah.`
      : `Pelajar sekolah menengah (${gradeLevel}). Berikan penerangan berstruktur, langkah kerja jelas, dan tip peperiksaan KSSM.`;

    const ai = getGeminiClient();

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Subjek: ${subjectName}\nTahap: ${gradeLevel}\nSoalan pelajar: ${question}`,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        systemInstruction:
          'Anda ialah Cikgu AI Cerdik, guru tuisyen pakar kurikulum sekolah Malaysia (KSSR, KAFA UPKK & KSSM). ' +
          toneInstruction +
          ' Jawab dalam Bahasa Melayu yang mesra (atau Bahasa Inggeris jika subjeknya Bahasa Inggeris). ' +
          'Berikan jawapan ringkas (sekitar 100-220 patah perkataan) menggunakan Markdown, ' +
          'serta sediakan satu cadangan kad imbas ulang kaji (front dan back) berdasarkan konsep yang diterangkan.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reply: {
              type: Type.STRING,
              description: 'Penerangan lengkap langkah demi langkah dalam format Markdown.',
            },
            flashcardFront: {
              type: Type.STRING,
              description: 'Soalan ringkas kad imbas (maksimum 180 aksara).',
            },
            flashcardBack: {
              type: Type.STRING,
              description: 'Jawapan atau rumus ringkas kad imbas (maksimum 400 aksara).',
            },
          },
          required: ['reply', 'flashcardFront', 'flashcardBack'],
        },
      },
    });

    const rawText = (response.text ?? '{}').trim();
    const parsed = JSON.parse(rawText);

    return NextResponse.json({
      reply: String(parsed.reply || ''),
      flashcardFront: String(parsed.flashcardFront || question).slice(0, 300),
      flashcardBack: String(parsed.flashcardBack || parsed.reply || '').slice(0, 1000),
    });
  } catch (error) {
    console.error('Tutor API error:', error);
    const message =
      error instanceof Error ? error.message : 'Gagal menghubungi Cikgu AI.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
