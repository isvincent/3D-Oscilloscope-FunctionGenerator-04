(() => {
  const root = document.documentElement;
  const header = document.querySelector('.lab-header');
  const caption = document.querySelector('.lab-caption');
  const panel = document.querySelector('.lab-panel');
  const panelButton = document.querySelector('[aria-controls="' + panel.id + '"]');
  const scene = document.getElementById('canvas-container');
  const narrow = window.matchMedia('(max-width: 900px)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const measure = () => {
    root.style.setProperty('--lab-header-height', header.offsetHeight + 'px');
    root.style.setProperty('--lab-caption-height', caption.offsetHeight + 'px');
  };
  const observer = new ResizeObserver(measure);
  observer.observe(header);
  observer.observe(caption);
  measure();

  function setPanel(open) {
    if (!open && panel.contains(document.activeElement)) panelButton.focus();
    panel.inert = !open;
    panelButton.setAttribute('aria-expanded', String(open));
    document.body.toggleAttribute('data-panel-open', open);
  }

  function resize3D(camera, renderer) {
    const width = Math.max(1, scene.clientWidth);
    const height = Math.max(1, scene.clientHeight);
    const ratio = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2400000 / (width * height)));
    camera.aspect = width / height;
    camera.zoom = Math.min(1, Math.max(0.58, Math.sqrt(camera.aspect / 1.25)));
    camera.updateProjectionMatrix();
    if (renderer.getPixelRatio() !== ratio) renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
  }

  function createRenderer(THREE, options) {
    try {
      return new THREE.WebGLRenderer(options);
    } catch (error) {
      document.getElementById('webgl-message').hidden = false;
      throw error;
    }
  }

  setPanel(!narrow.matches);
  window.LabLayout = { narrow, reducedMotion, setPanel, resize3D, createRenderer };
})();
