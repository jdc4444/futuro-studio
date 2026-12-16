/* Load the exact measured aggregate packet only when an original catalog record is opened. */
(function (root) {
  'use strict';
  const baseSrc = (typeof document !== 'undefined' && document.currentScript && document.currentScript.src)
    ? document.currentScript.src
    : (typeof location !== 'undefined' ? location.href : '');
  const scriptUrl = baseSrc ? new URL('./archive-packet.js', baseSrc).href : './archive-packet.js';
  const decoder = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
  let pending;

  async function openArchive() {
    if (!root.CUBE_ARCHIVE_PACKET) {
      await new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = scriptUrl;
        script.onload = () => { script.remove(); resolve(); };
        script.onerror = () => { script.remove(); reject(new Error('Could not load the local archive packet.')); };
        document.head.append(script);
      });
    }
    const wire = Uint8Array.from(atob(root.CUBE_ARCHIVE_PACKET), c => c.charCodeAt(0));
    delete root.CUBE_ARCHIVE_PACKET;
    const bytes = root.CubeCodec.decodeBytes(wire);
    const ends = new Map();
    let start = 1;
    if (bytes[0] !== 91) throw new Error('Expected a catalog array.');
    for (const row of root.CUBE_CORPUS) {
      if (!Number.isSafeInteger(row.canonicalBytes) || row.canonicalBytes <= 0) {
        throw new Error('Missing record size.');
      }
      const end = start + row.canonicalBytes;
      if (
        bytes[start] !== 123 || bytes[end - 1] !== 125 ||
        bytes[end] !== (end === bytes.length - 1 ? 93 : 44)
      ) {
        throw new Error('Catalog boundary mismatch.');
      }
      ends.set(row.id, [start, end]);
      start = end + 1;
    }
    if (start !== bytes.length || ends.size !== root.CUBE_CORPUS.length) {
      throw new Error('Catalog index mismatch.');
    }
    return { bytes, ends };
  }

  root.CubeArchive = {
    async record(id) {
      pending ||= openArchive().catch(error => {
        pending = null;
        throw error;
      });
      const { bytes, ends } = await pending;
      const bounds = ends.get(id);
      if (!bounds) throw new Error('Unknown archive occurrence.');
      return decoder.decode(bytes.subarray(bounds[0], bounds[1]));
    },
  };
})(globalThis);
