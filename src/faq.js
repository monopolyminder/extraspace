// Without this enhancement the topic links jump to four ordinary sections.
function initFaq() {
  const topics = document.querySelector('.faq-topics');
  const tabs = Array.from(topics.querySelectorAll('a'));
  const panels = tabs.map(tab => document.getElementById(tab.hash.slice(1)));
  const language = document.querySelector('.lang-switch');

  function show(panel) {
    tabs.forEach((tab, index) => {
      const active = panels[index] === panel;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      panels[index].hidden = !active;
    });
  }

  // replaceState doesn't fire the hashchange listener in script.js.
  function remember(id) {
    const hash = '#' + id;
    if (location.hash === hash) return;
    history.replaceState(history.state, '', hash);
    language.hash = hash;
  }

  function select(index) {
    show(panels[index]);
    tabs[index].focus();
    remember(panels[index].id);
  }

  topics.setAttribute('role', 'tablist');
  tabs.forEach((tab, index) => {
    const panel = panels[index];
    tab.id = 'tab-' + panel.id;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panel.id);
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    panel.addEventListener('click', event => {
      const question = event.target.closest('.faq-q')?.parentElement;
      if (!question || event.defaultPrevented) return;
      // The native summary toggles after the click event.
      if (!question.open) remember(question.id);
      else if (location.hash === '#' + question.id) remember(panel.id);
    });
    tab.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      select(index);
    });
    tab.addEventListener('keydown', event => {
      const keys = {
        ArrowLeft: (index + tabs.length - 1) % tabs.length,
        ArrowRight: (index + 1) % tabs.length,
        Home: 0, End: tabs.length - 1, ' ': index,
      };
      if (event.altKey || event.ctrlKey || event.metaKey || !Object.hasOwn(keys, event.key)) return;
      event.preventDefault();
      select(keys[event.key]);
    });
  });
  const target = () => document.getElementById(location.hash.slice(1));
  show(target()?.closest('.faq-topic') || panels[0]);
  window.addEventListener('hashchange', () => {
    const element = target();
    const panel = element?.closest('.faq-topic');
    if (panel?.hidden) {
      show(panel);
      element.scrollIntoView();
    }
  });
}

function addMessageCopy(note) {
  const message = note.querySelector('p');
  const button = document.createElement('button');
  const status = document.createElement('span');
  button.type = 'button';
  button.className = 'cta-btn';
  button.textContent = spanish ? 'Copiar mensaje' : 'Copy message';
  status.setAttribute('role', 'status');
  button.addEventListener('click', async () => {
    status.textContent = '';
    try {
      await navigator.clipboard.writeText(message.textContent.trim());
      status.textContent = spanish ? 'Copiado.' : 'Copied.';
    } catch {
      window.getSelection().selectAllChildren(message);
      status.textContent = spanish
        ? 'Mensaje seleccionado. Use la opción Copiar de su dispositivo.'
        : 'Message selected. Use your device’s Copy command.';
    }
  });
  note.appendChild(button);
  note.appendChild(status);
}

initFaq();
document.querySelectorAll('.faq-note').forEach(addMessageCopy);
