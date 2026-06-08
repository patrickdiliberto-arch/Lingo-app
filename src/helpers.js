export function pcmToWav(pcmData, sampleRate) {
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = sampleRate * numChannels * (bitsPerSample / 8);
  const blockAlign = numChannels * (bitsPerSample / 8);
  const dataSize = pcmData.length * (bitsPerSample / 8);
  const chunkSize = 36 + dataSize;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);
  
  const writeString = (view, offset, string) => {
    for (let i = 0; i < string.length; i++) view.setUint8(offset + i, string.charCodeAt(i));
  };
  
  writeString(view, 0, 'RIFF');
  view.setUint32(4, chunkSize, true);
  writeString(view, 8, 'WAVE');
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);
  writeString(view, 36, 'data');
  view.setUint32(40, dataSize, true);
  
  for (let i = 0; i < pcmData.length; i++) view.setInt16(44 + i * 2, pcmData[i], true);
  
  return new Blob([view], { type: 'audio/wav' });
}

export const formatDateDDMMYY = (ms) => {
    if (!ms) return "00/00/00";
    const d = new Date(ms);
    const dd = d.getDate().toString().padStart(2, '0');
    const mm = (d.getMonth() + 1).toString().padStart(2, '0');
    const yy = d.getFullYear().toString().slice(-2);
    return `${dd}/${mm}/${yy}`;
};

export const getReviewInterval = (level) => {
    const days = { 
        1: 1,    // 1 giorno
        2: 3,    // 3 giorni
        3: 7,    // 1 settimana
        4: 14,   // 2 settimane
        5: 30,   // 1 mese
        6: 90,   // 3 mesi
        7: 180,  // 6 mesi
        8: 365   // 1 anno
    };
    return (days[level] || 1) * 24 * 60 * 60 * 1000;
};

export const createCompositeKey = (word, translation) => {
    const w = (word || '').trim().toLowerCase();
    const t = (translation || '').trim().toLowerCase();
    return `${w}::${t}`;
};

export const migrateVocabData = (data) => {
    if (!data) return {};
    const migrated = {};
    Object.entries(data).forEach(([key, val]) => {
        let k = key;
        if (!k.includes('::')) {
            const trans = (val.translation || '').trim().toLowerCase();
            k = `${key}::${trans}`;
        }
        migrated[k] = { 
          ...val, 
          word: val.word || key.split('::')[0],
          // Sostituiamo le vecchie logiche con il sistema SRS (flashcards)
          srsLevel: val.srsLevel || 1, 
          lastReviewedAt: val.lastReviewedAt || val.lastReviewed || 0 
        };
    });
    return migrated;
};

export const migrateKnownData = (data) => {
    if (!data) return {};
    const migrated = {};
    Object.entries(data).forEach(([key, val]) => {
        let k = key;
        if (!k.includes('::')) {
            const trans = (val.translation || '').trim().toLowerCase();
            k = `${key}::${trans}`;
        }
        migrated[k] = { 
            ...val, 
            word: val.word || key.split('::')[0],
            srsLevel: val.srsLevel || 1,
            lastReviewedAt: val.lastReviewedAt || val.addedAt || Date.now()
        };
    });
    return migrated;
};