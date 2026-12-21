/** Festes Projektpostfach. Kein Versand und keine Verarbeitung der Nachricht auf dem Server. */
const topics = new Map([
  ['projekt', ['Frage zum Projekt', 'Was möchtest du über unser Familienprojekt wissen?', 'ich habe eine Frage zu eurem Projekt.']],
  ['stein', ['Mein Stein oder Beitrag', 'Die öffentliche Platznummer genügt. Lass private Codes und Zahlungsdaten bitte weg.', 'ich habe eine Frage zu meinem Stein oder Beitrag.\n\nMeine Platznummer ist …']],
  ['presse', ['Presse und Kooperationen', 'Erzähl uns kurz von deiner Redaktion oder deiner Idee für eine gemeinsame Aktion.', 'ich möchte über euer Projekt berichten oder euch eine Zusammenarbeit vorschlagen.']],
  ['daten', ['Anzeigename und Datenschutz', 'Du möchtest deinen Namen ändern oder entfernen lassen? Die öffentliche Platznummer genügt.', 'es geht um meine Angaben im Mosaik.\n\nMeine Platznummer ist …']]
]);

export function compose(topic, confirmed='') {
  const [title, help, line] = topics.get(topic) ?? topics.get('projekt');
  const subject = title + ' | Ein Haus – viele Namen';
  const body = 'Hallo Bernhard, hallo Ela,\n\n' + line + '\n\n';
  const valid = typeof confirmed === 'string' && /^[a-z0-9]+(?:\.[a-z0-9]+)*@gmail\.com$/.test(confirmed);
  const href = valid ? 'mailto:' + confirmed + '?subject=' + encodeURIComponent(subject)
    + '&body=' + encodeURIComponent(body.replaceAll('\n', '\r\n')) : '';
  return {subject, help, body, href};
}

export function startContact(panel, clipboard){
  const el = key => panel.querySelector('[data-post="'+key+'"]');
  const topic=el('topic'), recipient=el('address'), mail=el('mail'), copy=el('copy');
  const status=el('status'), preview=el('preview'), reveal=el('reveal');
  const address=panel.dataset.projectMail;
  const draftAddress=panel.dataset.proposal;
  let letter;
  function refresh(){
    letter=compose(topic.value,address);
    status.textContent='';
    el('hint').textContent=letter.help;
    el('subject').textContent=letter.subject;
    el('body').textContent=letter.body;
    recipient.textContent=letter.href ? address : draftAddress || '';
    recipient.hidden=!recipient.textContent;
    for (const link of [recipient,mail]) {
      if(letter.href)link.href=letter.href;else link.removeAttribute('href');
    }
    mail.hidden=!letter.href;
    reveal.hidden=!!letter.href;
    copy.hidden=false;
    el('copytext').textContent=letter.href?'Adresse kopieren':'Text kopieren';
    el('state').textContent=letter.href?'Du prüfst und sendest die Nachricht in deiner E-Mail-App.':
      draftAddress?'Vorschau · Das Postfach ist noch nicht aktiv.':'Der Text lässt sich in dein E-Mail-Programm kopieren.';
    el('fallback').hidden=!!letter.href || !!draftAddress;
    preview.hidden=!!letter.href || reveal.getAttribute('aria-expanded')!=='true';
  }
  reveal.addEventListener('click',()=>{
    const open=preview.hidden;
    preview.hidden=!open;
    reveal.setAttribute('aria-expanded',String(open));
    if(open)preview.scrollIntoView?.({block:'nearest',behavior:'instant'});
    el('showtext').textContent=open?'Entwurf schließen':'Entwurf ansehen';
  });
  copy.addEventListener('click',async()=>{
    const current=letter;
    try{
      await clipboard.writeText(current.href?address:current.subject+'\n\n'+current.body);
      if(letter===current)status.textContent=current.href?'Adresse kopiert.':'Betreff und Text kopiert.';
    }catch{
      if(letter!==current)return;
      if(!current.href && preview.hidden)reveal.click();
      status.textContent=current.href?'Bitte markiere und kopiere die Adresse direkt.':'Bitte markiere und kopiere den Text im Entwurf.';
    }
  });
  topic.addEventListener('change',refresh);
  refresh();
  el('panel').hidden=false;
}
if(typeof document!=='undefined'){
  const target=document.getElementById('kontakt');
  if(target)startContact(target,navigator.clipboard);
}
