document.addEventListener('DOMContentLoaded', function () {
  const WEB3FORMS_ACCESS_KEY = 'd47d9635-8397-4c35-8b31-fd61c02a2dbc';

  const serviziPerProfilo = {
    'Privato': [
      'Diagnostica PC e notebook',
      'Pulizia sistema, aggiornamenti e sicurezza',
      'Salvataggio dati e backup domestico',
      'Ottimizzazione Wi-Fi e dispositivi',
      'Altro - Specificare'
    ],
    'Studio Professionale': [
      'Presidio helpdesk L1/L2 e continuità postazioni',
      'Piani di backup locali e sicuri',
      'Configurazione piccole reti LAN Windows e apparati',
      'Condivisioni di rete e stampanti',
      'Assistenza rapida su urgenze operative',
      'Altro - Specificare'
    ],
    'Negozio': [
      'Realizzazione sito web statico o piccolo eShop',
      'Postazioni cassa e back-office',
      'Configurazione piccole reti LAN Windows e Wi-Fi',
      'Prevenzione guasti e ripristino rapido',
      'Supporto tecnico e configurazioni',
      'Altro - Specificare'
    ],
    'Micro Impresa': [
      'Realizzazione sito web statico o piccolo eShop',
      'Presidio helpdesk L1/L2 e gestione postazioni',
      'Configurazione piccole reti LAN Windows e apparati',
      'Sicurezza dati e continuità del lavoro',
      'Interventi on-site o da remoto mirati',
      'Altro - Specificare'
    ]
  };

  const placeholderPerProfilo = {
    'Privato': 'Es. Notebook lento o che si spegne sotto carico, controllo sicurezza, configurazione Wi-Fi o backup file personali...',
    'Studio Professionale': 'Es. Postazioni di lavoro da mettere in sicurezza, backup automatico documenti, stampante di rete o urgenza operativa...',
    'Negozio': 'Es. Verifica postazione cassa/PC, copertura Wi-Fi o rete locale, prevenzione fermi e configurazione dispositivi...',
    'Micro Impresa': 'Es. Organizzazione postazioni, account/email, backup e sicurezza dati, oppure richiesta intervento mirato in sede o da remoto...'
  };

  const radioProfili = document.querySelectorAll('input[name="profilo_cliente"]');
  const stepServizio = document.getElementById('stepServizio');
  const selectServizio = document.getElementById('selectServizio');
  const stepContatto = document.getElementById('stepContatto');
  const subjectInput = document.getElementById('wtEmailSubject');
  const richiestaDettagli = document.getElementById('richiestaDettagli');

  function toggleStepContattoFields(isDisabled) {
    if (!stepContatto) return;
    const fields = stepContatto.querySelectorAll('input, textarea, button');
    fields.forEach(function (el) {
      el.disabled = isDisabled;
    });
  }

  // Step 1 -> Step 2: scelta profilo -> popola i servizi pertinenti
  radioProfili.forEach(function (radio) {
    radio.addEventListener('change', function () {
      const profiloScelto = this.value;
      const elencoServizi = serviziPerProfilo[profiloScelto] || [];

      if (selectServizio) {
        selectServizio.innerHTML = '<option value="" selected disabled>-- Scegli un servizio o esigenza --</option>';
        elencoServizi.forEach(function (servizio) {
          const opt = document.createElement('option');
          opt.value = servizio;
          opt.textContent = servizio;
          selectServizio.appendChild(opt);
        });
        selectServizio.disabled = false;
      }

      if (richiestaDettagli && placeholderPerProfilo[profiloScelto]) {
        richiestaDettagli.placeholder = placeholderPerProfilo[profiloScelto];
      }

      stepServizio?.classList.remove('d-none');
      stepContatto?.classList.add('d-none');
      toggleStepContattoFields(true);
    });
  });

  // Step 2 -> Step 3: scelta servizio -> mostra campi di contatto e imposta oggetto
  selectServizio?.addEventListener('change', function () {
    const profiloAttivo = document.querySelector('input[name="profilo_cliente"]:checked')?.value || 'Contatto';
    const servizioScelto = this.value;

    if (servizioScelto) {
      stepContatto?.classList.remove('d-none');
      toggleStepContattoFields(false);
      if (subjectInput) {
        subjectInput.value = `WaveTronix [${profiloAttivo}] - ${servizioScelto}`;
      }
    }
  });

  // Helper condiviso per invio asincrono Web3Forms
  function gestisciInvioWeb3Forms({ form, successBox, submitBtn, onBeforeSend }) {
    if (!form || !successBox || !submitBtn) return;

    form.addEventListener('submit', async function (e) {
      e.preventDefault();

      if (typeof onBeforeSend === 'function') {
        onBeforeSend();
      }

      const testoOriginale = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = 'Invio in corso...';

      try {
        const formData = new FormData(form);
        if (!formData.get('access_key')) {
          formData.set('access_key', WEB3FORMS_ACCESS_KEY);
        }

        const endpoint = form.getAttribute('action') || 'https://api.web3forms.com/submit';
        const response = await fetch(endpoint, {
          method: 'POST',
          body: formData,
          headers: { 'Accept': 'application/json' }
        });

        const result = await response.json();

        if (response.ok && result.success) {
          form.classList.add('d-none');
          successBox.classList.remove('d-none');

          requestAnimationFrame(function () {
            successBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          });
        } else {
          alert(result.message || "Si è verificato un errore durante l'invio. Riprova tra qualche istante.");
          submitBtn.disabled = false;
          submitBtn.textContent = testoOriginale;
        }
      } catch (error) {
        alert('Errore di connessione. Verifica la rete e riprova.');
        submitBtn.disabled = false;
        submitBtn.textContent = testoOriginale;
      }
    });
  }

  // Form Richiesta Supporto / Contatto WaveTronix
  const formSupporto = document.getElementById('formSupportoWaveTronix');
  const supportoSuccessBox = document.getElementById('supportoSuccessBox');
  const btnInviaRichiesta = document.getElementById('btnInviaRichiesta');
  const btnNuovaRichiesta = document.getElementById('btnNuovaRichiesta');

  gestisciInvioWeb3Forms({
    form: formSupporto,
    successBox: supportoSuccessBox,
    submitBtn: btnInviaRichiesta,
    onBeforeSend: function () {
      const profiloAttivo = document.querySelector('input[name="profilo_cliente"]:checked')?.value || 'Contatto';
      const servizioScelto = selectServizio?.value || 'Richiesta generale';
      const nomeMittente = document.getElementById('clienteNome')?.value.trim() || '';
      if (subjectInput) {
        subjectInput.value = nomeMittente
          ? `WaveTronix [${profiloAttivo}] - ${servizioScelto} (${nomeMittente})`
          : `WaveTronix [${profiloAttivo}] - ${servizioScelto}`;
      }
    }
  });

  btnNuovaRichiesta?.addEventListener('click', function () {
    formSupporto?.reset();
    stepServizio?.classList.add('d-none');
    if (selectServizio) {
      selectServizio.innerHTML = '<option value="" selected disabled>-- Scegli prima un profilo --</option>';
      selectServizio.disabled = true;
    }
    stepContatto?.classList.add('d-none');
    toggleStepContattoFields(true);
    if (btnInviaRichiesta) {
      btnInviaRichiesta.disabled = false;
      btnInviaRichiesta.textContent = 'Invia richiesta';
    }
    supportoSuccessBox?.classList.add('d-none');
    formSupporto?.classList.remove('d-none');
  });
});