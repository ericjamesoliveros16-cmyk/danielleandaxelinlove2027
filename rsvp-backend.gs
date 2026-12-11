const FORM_ID = '1JBMawCyKetIykgGC0zG_X8D92BGgBYTxCLYVDJL4pH8';

function doPost(e) {
  const p = e.parameter;
  const token = p.requestToken || '';
  let saved = false;
  try {
    if (!/^[a-f0-9]{32}$/.test(token)) throw new Error('Invalid request token');
    const attending = p['entry.1281243133'];
    const count = p['entry.186958600'];
    const names = (p['entry.2096551359'] || '').trim();
    if (!names || (attending !== 'Accepts with joy' && attending !== 'Declines with regret') ||
        !/^[0-6]$/.test(count) || (attending === 'Accepts with joy' ? count === '0' : count !== '0')) {
      throw new Error('Invalid RSVP');
    }

    const form = FormApp.openById(FORM_ID);
    const items = {};
    form.getItems().forEach(function(item) { items[item.getTitle()] = item; });
    const response = form.createResponse();
    response.withItemResponse(items['Full names of everyone in your party'].asTextItem().createResponse(names));
    response.withItemResponse(items['Will you be attending?'].asMultipleChoiceItem().createResponse(attending));
    response.withItemResponse(items['Total guests attending, including you (choose 0 if declining)'].asMultipleChoiceItem().createResponse(count));
    if (p['entry.871477751']) response.withItemResponse(items['Email address (optional)'].asTextItem().createResponse(p['entry.871477751']));
    if (attending === 'Accepts with joy' && p['entry.2044986098']) response.withItemResponse(items['Names of additional guests (if any)'].asParagraphTextItem().createResponse(p['entry.2044986098']));
    if (attending === 'Accepts with joy' && p['entry.129853495']) response.withItemResponse(items['Dietary restrictions or allergies by guest (include each name)'].asParagraphTextItem().createResponse(p['entry.129853495']));
    response.submit();
    saved = true;
  } catch (error) {
    console.error('RSVP submission failed: ' + error.message);
  }
  const result = JSON.stringify({ type: 'wedding-rsvp-result', token: token, saved: saved }).replace(/</g, '\\u003c');
  return HtmlService.createHtmlOutput('<!doctype html><html><body><script>window.top.postMessage(' + result + ', "*");<\/script></body></html>')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
