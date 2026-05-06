/* Tweaks panel for Guelaguetza deck */

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "palette": "noche",
  "density": "normal",
  "showNotes": false
}/*EDITMODE-END*/;

const PALETTES = [
  { value: 'noche',  label: 'Noche tinto',  swatches: ['#1a0d1f', '#E91E63', '#00BCD4', '#FFC400'] },
  { value: 'fiesta', label: 'Fiesta neón',  swatches: ['#2c0a1c', '#FF2E7E', '#2DEAD8', '#FFD400'] },
  { value: 'tierra', label: 'Tierra clara', swatches: ['#f5ecdc', '#C2185B', '#00838F', '#F9A825'] },
];

const DENSITIES = [
  { value: 'tight',  label: 'Compacta' },
  { value: 'normal', label: 'Normal' },
  { value: 'cozy',   label: 'Amplia' },
];

function applyDeckClasses(palette, density) {
  const stage = document.querySelector('deck-stage');
  if (!stage) return;
  // strip existing palette-* and density-*
  stage.classList.forEach(c => {
    if (c.startsWith('palette-') || c.startsWith('density-')) stage.classList.remove(c);
  });
  stage.classList.add(`palette-${palette}`);
  stage.classList.add(`density-${density}`);
}

function NotesOverlay({ notes, slideIdx }) {
  if (!notes || notes.length === 0) return null;
  const note = notes[slideIdx] || '';
  return (
    <div style={{
      position: 'fixed',
      left: 24,
      bottom: 24,
      maxWidth: 520,
      maxHeight: '50vh',
      overflow: 'auto',
      background: 'rgba(26, 13, 31, 0.94)',
      color: '#fff7ea',
      border: '1px solid rgba(255, 247, 234, 0.2)',
      borderRadius: 14,
      padding: '18px 22px',
      fontFamily: '"DM Sans", system-ui, sans-serif',
      fontSize: 14,
      lineHeight: 1.5,
      zIndex: 998,
      boxShadow: '0 12px 40px rgba(0,0,0,0.5)',
      backdropFilter: 'blur(8px)',
    }}>
      <div style={{
        textTransform: 'uppercase',
        letterSpacing: '0.18em',
        fontSize: 10,
        fontWeight: 700,
        color: '#E91E63',
        marginBottom: 8,
      }}>
        Notas · slide {slideIdx + 1}
      </div>
      <div style={{ whiteSpace: 'pre-wrap' }}>{note}</div>
    </div>
  );
}

function TweaksApp() {
  const { TweaksPanel, TweakSection, TweakRadio, TweakToggle, useTweaks } = window;
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [slideIdx, setSlideIdx] = React.useState(0);
  const [notes, setNotes] = React.useState([]);

  // load speaker notes from inline JSON
  React.useEffect(() => {
    const el = document.getElementById('speaker-notes');
    if (el) {
      try { setNotes(JSON.parse(el.textContent)); } catch(e) {}
    }
  }, []);

  // listen for slide changes
  React.useEffect(() => {
    function onMsg(e) {
      const d = e.data;
      if (d && typeof d.slideIndexChanged === 'number') {
        setSlideIdx(d.slideIndexChanged);
      }
    }
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, []);

  // apply classes when tweaks change
  React.useEffect(() => {
    applyDeckClasses(t.palette, t.density);
  }, [t.palette, t.density]);

  return (
    <>
      {t.showNotes && <NotesOverlay notes={notes} slideIdx={slideIdx} />}
      <TweaksPanel title="Tweaks">
        <TweakSection title="Paleta">
          <TweakRadio
            value={t.palette}
            onChange={v => setTweak('palette', v)}
            options={PALETTES.map(p => ({
              value: p.value,
              label: p.label,
            }))}
          />
        </TweakSection>

        <TweakSection title="Densidad de tipografía">
          <TweakRadio
            value={t.density}
            onChange={v => setTweak('density', v)}
            options={DENSITIES}
          />
        </TweakSection>

        <TweakSection title="Notas del orador">
          <TweakToggle
            value={t.showNotes}
            onChange={v => setTweak('showNotes', v)}
            label="Mostrar guion en pantalla"
          />
        </TweakSection>
      </TweaksPanel>
    </>
  );
}

const root = ReactDOM.createRoot(document.getElementById('tweaks-root'));
root.render(<TweaksApp />);
