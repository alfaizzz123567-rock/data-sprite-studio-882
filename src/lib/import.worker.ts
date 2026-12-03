import * as XLSX from 'xlsx'
self.onmessage = (event: MessageEvent<ArrayBuffer>) => {
  try { const book=XLSX.read(event.data,{type:'array'}); const name=book.SheetNames[0]; const sheet = name ? book.Sheets[name] : undefined; if(!sheet) throw new Error('File tidak memiliki lembar data.'); const headers = (XLSX.utils.sheet_to_json<unknown[]>(sheet,{header:1})[0] ?? []).map(String); if(!['Nama','Email','Status_Sertifikat'].every(h=>headers.includes(h))) throw new Error('Kolom wajib: Nama, Email, Status_Sertifikat.'); self.postMessage({rows:XLSX.utils.sheet_to_json(sheet,{defval:''})}) } catch(error) { self.postMessage({error:error instanceof Error ? error.message : 'File tidak dapat dibaca'}) }
}
