const video = document.querySelector('video');
const status = document.querySelector('[role=status]');
const mime = 'video/mp4; codecs="avc1.64001f, mp4a.40.2"';
const binary = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const notice = text => { status.textContent = text; status.hidden = !text; };
const failed = () => notice('Could not load the film. Check the full link and reload.');
window.addEventListener('hashchange', () => location.reload());

// Each full link opens one film. Its fragment stays in the browser.
async function openFilm() {
  const fragment = location.hash.slice(1);
  if (!/^[A-Za-z0-9_-]{43}$/.test(fragment)) {
    notice('Open the complete screening link to watch this film.');
    return;
  }
  const bytes = binary(fragment.replaceAll('-', '+').replaceAll('_', '/'));
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  const folder = Array.from(digest.slice(0, 12), b => b.toString(16).padStart(2, '0')).join('');
  const key = await crypto.subtle.importKey('raw', bytes, 'AES-GCM', false, ['decrypt']);
  async function read(name) {
    const response = await fetch('./' + folder + '/' + name + '.bin?v=2');
    if (!response.ok) throw Error('Unavailable');
    const data = new Uint8Array(await response.arrayBuffer());
    return crypto.subtle.decrypt({
      name:'AES-GCM', iv:data.subarray(0,12), additionalData:new TextEncoder().encode(String(name))
    }, key, data.subarray(12));
  }
  const {title, starts, duration, init} = JSON.parse(new TextDecoder().decode(await read('info')));
  document.title = title + ' · Futuro';
  video.setAttribute('aria-label', title);
  const header = binary(init);
  video.onloadeddata = () => { video.hidden = false; notice(''); };
  video.onerror = failed;
  // Native MP4 fallback for browsers without a compatible streaming buffer.
  async function wholeFilm() {
    const parts = [header];
    for (let i = 0; i < starts.length; i++) {
      notice('Opening ' + title + ' · ' + Math.round(100*i/starts.length) + '%');
      parts.push(await read(i));
    }
    video.src = URL.createObjectURL(new Blob(parts, {type:'video/mp4'}));
  }
  if (!window.MediaSource?.isTypeSupported(mime)) return wholeFilm();
  const source = new MediaSource();
  const opened = new Promise(resolve => source.addEventListener('sourceopen', resolve, {once:true}));
  video.src = URL.createObjectURL(source);
  await opened;
  const buffer = source.addSourceBuffer(mime);
  function append(data) {
    return new Promise((resolve,reject) => {
      buffer.onupdateend = resolve;
      buffer.onerror = reject;
      buffer.appendBuffer(data);
    });
  }
  await append(header);
  source.duration = duration;
  const contains = t => {
    for (let i=0; i<buffer.buffered.length; i++) {
      if (buffer.buffered.start(i) <= t && t < buffer.buffered.end(i)) return true;
    }
    return false;
  };
  // Load keyframe-aligned pieces near the playhead. A seek changes the next request.
  let loading = false;
  async function pump() {
    if (loading || source.readyState === 'closed') return;
    loading = true;
    try {
      while (source.readyState !== 'closed') {
        const now = video.currentTime;
        let i = starts.findLastIndex(t => t <= now);
        i = Math.max(0, i);
        const limit = now + (video.paused ? 1 : 24);
        while (i < starts.length && starts[i] <= limit &&
               contains((starts[i] + (starts[i+1] ?? duration))/2)) i++;
        if (i === starts.length || starts[i] > limit) break;
        await append(await read(i));
      }
      // Signal the end even after a seek leaves gaps earlier in the film.
      // A later append for a backward seek reopens the media source.
      if (source.readyState === 'open' && contains(duration - 0.1)) source.endOfStream();
    } catch { failed(); }
    finally { loading = false; }
  }
  for (const event of ['play','timeupdate','seeking','waiting']) video.addEventListener(event, pump);
  await pump();
}
openFilm().catch(failed);
