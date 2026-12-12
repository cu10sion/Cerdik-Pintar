import { NextRequest, NextResponse } from 'next/server';
import { Type, ThinkingLevel } from '@google/genai';
import { getGeminiClient } from '@/lib/gemini';

function getGradeGuidance(gradeLevel: string, subjectName: string): string {
  const lower = gradeLevel.toLowerCase();
  const subjLower = subjectName.toLowerCase();
  const isKafa =
    subjLower.includes('kafa') ||
    subjLower.includes('ulum') ||
    subjLower.includes('sirah') ||
    subjLower.includes('adab') ||
    subjLower.includes('jawi') ||
    subjLower.includes('lughah') ||
    subjLower.includes('arab') ||
    subjLower.includes('upkk');

  if (isKafa) {
    return (
      `TAHAP SASARAN: Kurikulum KAFA JAKIM (Persediaan Peperiksaan UPKK) untuk murid ${gradeLevel}. ` +
      'WAJIB ikut silibus rasmi UPKK Malaysia (Akidah, Ibadah, Sirah, Adab, Jawi & Khat, atau Lughah al-Quran / Bahasa Arab). ' +
      'Gunakan bahasa Melayu yang jelas, sopan, berfakta tepat mengikut Ahli Sunnah Wal Jamaah & mazhab Syafie di Malaysia. ' +
      (subjLower.includes('jawi')
        ? 'Untuk subjek Jawi & Khat, sertakan tulisan Jawi yang tepat (contoh: سكوله، ممباچ، حرف ڤموتوس) bersama panduan bacaan atau cerakinan huruf yang mudah difahami murid. '
        : '') +
      (subjLower.includes('arab') || subjLower.includes('lughah')
        ? 'Untuk Lughah al-Quran (Bahasa Arab), sertakan perkataan atau dialog Arab berbaris (contoh: كِتَابٌ، مُعَلِّمٌ، صَبَاحُ الْخَيْرِ) bersama sebutan Rumi dan maksud Bahasa Melayu. '
        : '')
    );
  }

  if (lower.includes('tahun 4')) {
    return (
      'TAHAP SASARAN: Murid Tahun 4 (berumur 10 tahun, KSSR Semakan Tahap 2). ' +
      'WAJIB guna ayat pendek, mesra kanak-kanak, nombor mudah (maksimum 100,000), pecahan asas (1/2, 3/4, 2/5), wang RM & sen harian, atau fakta asas sains/sejarah Tahun 4. ' +
      'DILARANG KERAS memasukkan topik sekolah menengah seperti algebra (x/y), persamaan linear, kecerunan, teorem Pythagoras, pH asid alkali, atau ayat kompleks. ' +
      'Gunakan situasi seharian murid yang menyeronokkan seperti kantin sekolah, duit belanja, haiwan peliharaan, sukaneka, dan keluarga—bukan ayat kaku buku latihan lama.'
    );
  }
  if (lower.includes('tahun 5') || lower.includes('tahun 6')) {
    return (
      `TAHAP SASARAN: Murid ${gradeLevel} (berumur 11-12 tahun, KSSR Semakan). ` +
      'Gunakan ayat yang jelas dan kontekstual (diskaun kedai buku, purata markah, litar elektrik mudah, Rukun Negara). ' +
      'DILARANG memasukkan algebra sekolah menengah (x, y, kuadratik) atau topik SPM.'
    );
  }
  if (lower.includes('tingkatan 1') || lower.includes('tingkatan 2') || lower.includes('tingkatan 3')) {
    return (
      `TAHAP SASARAN: Pelajar ${gradeLevel} (Menengah Rendah KSSM, umur 13-15 tahun). ` +
      'Sesuai dengan silibus menengah rendah dan situasi praktikal dunia sebenar.'
    );
  }
  return (
    `TAHAP SASARAN: Pelajar ${gradeLevel} (Menengah Atas KSSM/SPM, umur 16-17 tahun). ` +
    'Sertakan soalan KBAT ringan dan aplikasi konsep yang jelas.'
  );
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const subjectName = String(body?.subjectName || 'Matematik').slice(0, 80);
    const topicTitle = String(body?.topicTitle || 'Ulang Kaji Umum').slice(0, 120);
    const gradeLevel = String(body?.gradeLevel || 'Tahun 4').slice(0, 32);
    const count = Math.max(3, Math.min(8, Number(body?.count) || 5));
    const excludeList: string[] = Array.isArray(body?.excludeQuestions)
      ? body.excludeQuestions
          .slice(0, 6)
          .map((q: unknown) => String(q || '').trim().slice(0, 120))
          .filter(Boolean)
      : [];

    const ai = getGeminiClient();
    const gradeGuidance = getGradeGuidance(gradeLevel, subjectName);

    const languageNote =
      subjectName.toLowerCase().includes('inggeris') || subjectName.toLowerCase().includes('english')
        ? 'Write questions, options, and explanations in clear, age-appropriate English.'
        : 'Tulis semua soalan, pilihan jawapan, dan penerangan dalam Bahasa Melayu yang mesra, asli, dan mudah difahami mengikut umur murid.';

    const avoidNote =
      excludeList.length > 0
        ? `\n\nELAKKAN mengulang soalan atau nombor yang sama dengan set sebelum ini:\n- ${excludeList.join('\n- ')}`
        : '';

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents:
        `Jana ${count} soalan kuiz objektif aneka pilihan (4 pilihan tepat) yang ASLI dan MENARIK bagi subjek ${subjectName}, topik "${topicTitle}", untuk murid ${gradeLevel}.\n\n` +
        `${gradeGuidance}\n\n${languageNote}${avoidNote}`,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        systemInstruction:
          'Anda ialah guru kreatif Malaysia (KSSR, KAFA UPKK & KSSM) yang mencipta soalan latihan interaktif yang segar, mesra pelajar, dan menepati tahap umur sebenar murid. ' +
          'Elakkan soalan klise yang terlalu sukar atau melangkaui silibus tahun tersebut. ' +
          'Pastikan setiap soalan ada 4 pilihan munasabah, tepat 1 jawapan betul (correctIndex 0-3), penerangan langkah demi langkah yang mudah diikuti pelajar, dan conceptTag ringkas.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              correctIndex: { type: Type.INTEGER },
              explanation: { type: Type.STRING },
              conceptTag: { type: Type.STRING },
            },
            required: ['question', 'options', 'correctIndex', 'explanation', 'conceptTag'],
          },
        },
      },
    });

    const rawText = (response.text ?? '[]').trim();
    const parsed = JSON.parse(rawText);

    if (!Array.isArray(parsed) || parsed.length === 0) {
      throw new Error('Format soalan AI tidak sah.');
    }

    const sanitized = parsed.slice(0, count).map((item, idx) => {
      const opts = Array.isArray(item.options) ? item.options.slice(0, 4).map(String) : [];
      while (opts.length < 4) {
        opts.push(`Pilihan ${opts.length + 1}`);
      }
      const rawIdx = Number(item.correctIndex);
      const correctIndex = Number.isInteger(rawIdx) && rawIdx >= 0 && rawIdx <= 3 ? rawIdx : 0;

      return {
        id: `ai-${Date.now()}-${idx}`,
        question: String(item.question || 'Soalan Latihan').trim(),
        options: [opts[0], opts[1], opts[2], opts[3]] as [string, string, string, string],
        correctIndex,
        explanation: String(item.explanation || 'Sila semak langkah pengiraan atau konsep asas.').trim(),
        conceptTag: String(item.conceptTag || topicTitle).slice(0, 32),
      };
    });

    return NextResponse.json({ questions: sanitized });
  } catch (error) {
    console.error('Quiz generate API error:', error);
    const message =
      error instanceof Error ? error.message : 'Gagal menjana kuiz baharu.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
