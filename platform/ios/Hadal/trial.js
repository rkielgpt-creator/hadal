// Simulator only. GameScreen invokes this when HADAL_TRIAL is set.
// Report readiness and the selected release, without reading any save data.
(async () => {
  for (let i = 0; i < 600 && !(typeof App !== 'undefined' && App.ready); i++)
    await new Promise(resolve => setTimeout(resolve, 200));
  const status = {
    ready: typeof App !== 'undefined' && !!App.ready,
    version: typeof Update !== 'undefined' ? Update.version : null,
    channel: typeof Update !== 'undefined' ? Update.kind : null,
  };
  await window.webkit.messageHandlers.hadal.postMessage({ op: 'trial', text: JSON.stringify(status) });
})();
