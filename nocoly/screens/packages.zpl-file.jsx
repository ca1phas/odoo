function ZplFile({ formData, env }) {
  // Saves the ZPL text of this record as a .zpl file, ready to send to a label printer.
  const get = (k) => String(((env[k] && formData[env[k]]) || {}).value || '');
  const zpl = get('zpl');
  const [note, setNote] = useState('');
  const labels = (zpl.match(/\^XA/g) || []).length;
  if (!labels) return <div className="text-sm text-gray-400">No ZPL labels yet.</div>;
  const name = (get('name') || 'labels').replace(/[^\w.-]+/g, '-').replace(/^-+|-+$/g, '') + '.zpl';
  const save = () => {
    const url = URL.createObjectURL(new Blob([zpl], { type: 'application/octet-stream' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    setNote('Saved as ' + name);
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(zpl);
    } catch (e) {
      const t = document.createElement('textarea');
      t.value = zpl;
      document.body.appendChild(t);
      t.select();
      document.execCommand('copy');
      t.remove();
    }
    setNote('Copied');
  };
  return (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      <button type="button" onClick={save} className="inline-flex items-center gap-2 rounded px-3 py-1.5 text-white" style={{ background: '#1677ff' }}>
        <LucideIcon name="Download" size="15" /> Download .zpl
      </button>
      <button type="button" onClick={copy} className="inline-flex items-center gap-2 rounded border border-gray-300 px-3 py-1.5 text-gray-700">
        <LucideIcon name="Copy" size="15" /> Copy
      </button>
      <span className="text-gray-500">{labels} {labels === 1 ? 'label' : 'labels'}</span>
      {note && <span className="text-green-600">{note}</span>}
    </div>
  );
}
