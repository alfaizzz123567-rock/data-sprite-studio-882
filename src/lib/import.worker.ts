import * as XLSX from 'xlsx'
const REQUIRED = ['Nama', 'Email', 'Status_Sertifikat']
// Scan every sheet (and its first rows) for the header, so multi-sheet workbooks like "Data_Final" are detected automatically.
self.onmessage = (event: MessageEvent<ArrayBuffer>) => {
  try {
    const book = XLSX.read(event.data, { type: 'array' })
    for (const name of book.SheetNames) {
      const sheet = book.Sheets[name]; if (!sheet) continue
      const grid = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, defval: '' })
      const at = grid.slice(0, 10).findIndex(r => REQUIRED.every(h => r.map(c => String(c).trim()).includes(h)))
      if (at < 0) continue
      self.postMessage({ rows: XLSX.utils.sheet_to_json(sheet, { defval: '', range: at }), sheet: name }); return
    }
    throw new Error('Tidak ditemukan lembar dengan kolom Nama, Email, Status_Sertifikat.')
  } catch (error) { self.postMessage({ error: error instanceof Error ? error.message : 'File tidak dapat dibaca' }) }
}
